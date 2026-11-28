/* Vitrine de /tools/ : onglets qui changent l'écran (ou la vidéo) du téléphone et le texte à côté.
 * Passage automatique toutes les 8 s tant que personne n'a cliqué ; clavier : flèches, Début, Fin.
 * Vidéos chargées à la demande, jamais sur mobile, en économie de données ou en mouvement réduit. */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var small = window.matchMedia('(max-width: 759px)').matches;
  var saveData = navigator.connection && navigator.connection.saveData;
  var allowVideo = !reduce && !saveData && !small;

  var root = document.querySelector('.showcase');
  if (!root) return;
  var tabs = [].slice.call(root.querySelectorAll('[role="tab"]'));
  var panels = {}, shots = {};
  root.querySelectorAll('.sc-panel').forEach(function (p) { panels[p.dataset.s] = p; });
  root.querySelectorAll('.dv-sc .shot').forEach(function (s) { shots[s.dataset.s] = s; });
  var callout = root.querySelector('.callout');
  var current = tabs[0].dataset.s, timer = null, userTook = false, visible = false;

  function loadVideo(shot) {
    var v = shot.querySelector('video');
    if (!v || !allowVideo) return null;
    if (!v.dataset.loaded) {
      v.querySelectorAll('source[data-src]').forEach(function (s) { s.src = s.dataset.src; });
      v.dataset.loaded = '1';
      v.addEventListener('playing', function () { v.classList.add('ready'); });
      v.addEventListener('loadedmetadata', function () { if (v.currentTime < 0.9) v.currentTime = 1; }, { once: true });
      v.load();
    }
    return v;
  }

  function select(name, focus) {
    var prev = current;
    current = name;
    tabs.forEach(function (t) {
      var on = t.dataset.s === name;
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
      if (on && focus) t.focus();
    });
    Object.keys(panels).forEach(function (k) { panels[k].classList.toggle('is-on', k === name); });
    Object.keys(shots).forEach(function (k) {
      var s = shots[k];
      if (k === name) { s.classList.remove('is-out'); s.classList.add('is-on'); }
      else if (k === prev) { s.classList.remove('is-on'); s.classList.add('is-out'); }
      else s.classList.remove('is-on', 'is-out');
      var v = s.querySelector('video');
      if (v && k !== name) v.pause();
    });
    if (callout) callout.classList.toggle('is-on', name === 'outputs');
    var v = loadVideo(shots[name]);
    if (v && visible) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
  }

  function stopAuto() { userTook = true; clearInterval(timer); timer = null; root.classList.add('manual'); }
  function startAuto() {
    if (reduce || userTook || timer) return;
    timer = setInterval(function () {
      var i = tabs.findIndex(function (t) { return t.dataset.s === current; });
      select(tabs[(i + 1) % tabs.length].dataset.s, false);
    }, 8000);
  }

  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { stopAuto(); select(t.dataset.s, false); });
    t.addEventListener('keydown', function (e) {
      var j = null;
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') j = (i + 1) % tabs.length;
      else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') j = (i - 1 + tabs.length) % tabs.length;
      else if (e.key === 'Home') j = 0;
      else if (e.key === 'End') j = tabs.length - 1;
      if (j === null) return;
      e.preventDefault(); stopAuto(); select(tabs[j].dataset.s, true);
      tabs[j].scrollIntoView({ block: 'nearest', inline: 'nearest' });
    });
  });
  // Le passage automatique s'arrête aussi quand le lecteur survole ou entre au clavier dans la vitrine
  root.addEventListener('focusin', function (e) { if (e.target.matches('[role="tab"]')) { clearInterval(timer); timer = null; } });
  root.addEventListener('mouseenter', function () { clearInterval(timer); timer = null; });
  root.addEventListener('mouseleave', function () { if (visible) startAuto(); });

  // Seulement quand la vitrine est à l'écran
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        visible = e.isIntersecting;
        var v = shots[current].querySelector('video');
        if (visible) { startAuto(); if (v && v.dataset.loaded) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } else select(current, false); }
        else { clearInterval(timer); timer = null; if (v) v.pause(); }
      });
    }, { threshold: 0.35 }).observe(root);
  } else { visible = true; startAuto(); }
  select(current, false);
})();
