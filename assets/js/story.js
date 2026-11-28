/* Page produit : le téléphone suit le défilement et montre la vraie image de chaque outil.
 * Vidéos chargées à la demande, jamais si l'utilisateur a demandé moins d'animations. Sans dépendance. */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var saveData = navigator.connection && navigator.connection.saveData;
  var small = window.matchMedia('(max-width: 759px)').matches;
  var allowVideo = !reduce && !saveData && !small; // mobile : images fixes seulement

  function loadVideo(shot) {
    var v = shot.querySelector('video');
    if (!v || !allowVideo) return null;
    if (!v.dataset.loaded) {
      v.querySelectorAll('source[data-src]').forEach(function (s) { s.src = s.dataset.src; });
      v.dataset.loaded = '1';
      v.addEventListener('playing', function () { v.classList.add('ready'); });
      // Les vidéos commencent par ~1 s d'écran immobile : on démarre juste après
      v.addEventListener('loadedmetadata', function () { if (v.currentTime < 0.9) v.currentTime = 1; }, { once: true });
      v.load();
    }
    return v;
  }

  // Image manquante dans assets/app : repli sur la capture provisoire
  document.querySelectorAll('img[data-fallback]').forEach(function (img) {
    function swap() { if (img.getAttribute('src') !== img.dataset.fallback) img.src = img.dataset.fallback; }
    if (img.complete && img.naturalWidth === 0) swap(); else img.addEventListener('error', swap);
  });

  // Téléphones fixes (héros, carte produit) : vidéo lancée quand ils sont visibles
  document.querySelectorAll('.device:not(.dv-story) .shot.is-on').forEach(function (shot) {
    if (!shot.querySelector('video') || !allowVideo || !('IntersectionObserver' in window)) return;
    new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var v = loadVideo(shot);
        if (!v) return;
        if (e.isIntersecting) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } else v.pause();
      });
    }).observe(shot);
  });

  var dev = document.querySelector('.dv-story');
  if (!dev) return;
  var shots = {}, caps = {};
  dev.querySelectorAll('.shot').forEach(function (s) { shots[s.dataset.s] = s; });
  document.querySelectorAll('.caps .cap').forEach(function (c) { caps[c.dataset.s] = c; });
  var current = null, zoomTimer = null;

  function show(name) {
    if (name === current || !shots[name]) return;
    var prev = current ? shots[current] : null;
    current = name;
    clearTimeout(zoomTimer);
    Object.keys(shots).forEach(function (k) {
      var s = shots[k];
      s.classList.remove('zoom');
      if (k === name) { s.classList.remove('is-out'); s.classList.add('is-on'); }
      else if (s === prev) { s.classList.remove('is-on'); s.classList.add('is-out'); }
      else s.classList.remove('is-on', 'is-out');
      var v = s.querySelector('video');
      if (v && k !== name) v.pause();
    });
    Object.keys(caps).forEach(function (k) { caps[k].classList.remove('is-on'); });
    document.querySelectorAll('.callout').forEach(function (c) { c.classList.toggle('is-on', c.dataset.s === name); });
    document.querySelectorAll('.step').forEach(function (st) { st.classList.toggle('is-active', st.dataset.screen === name); });

    var shot = shots[name];
    var v = loadVideo(shot);
    if (v) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
    else if (!reduce) {
      // Image fixe : on s'approche du détail, puis la légende apparaît
      zoomTimer = setTimeout(function () {
        shot.classList.add('zoom');
        if (caps[name]) caps[name].classList.add('is-on');
      }, 700);
      return;
    }
    if (caps[name]) caps[name].classList.add('is-on');
  }

  if (!('IntersectionObserver' in window)) { show(Object.keys(shots)[0]); return; }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) show(e.target.dataset.screen); });
  }, { rootMargin: '-45% 0px -45% 0px' });
  document.querySelectorAll('.step').forEach(function (st) { io.observe(st); });
  current = Object.keys(shots)[0]; // déjà affiché dans le HTML
  var first = current; current = null; show(first);

  // Vidéos en pause quand le téléphone sort de l'écran
  new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      var v = current && shots[current].querySelector('video');
      if (!v || !v.dataset.loaded) return;
      if (e.isIntersecting) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } else v.pause();
    });
  }).observe(dev);
})();
