/* Accueil : récit au défilement et écrans d'appli vivants. Sans dépendance. */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement;




  var dev = document.querySelector('.dv-story');
  if (!dev) return;
  var screens = {};
  dev.querySelectorAll('.scr').forEach(function (s) { screens[s.dataset.s] = s; });
  var current = null;
  var timers = [];
  function clearTimers() { timers.forEach(function (t) { clearInterval(t); cancelAnimationFrame(t); }); timers = []; }

  function show(name) {
    if (name === current || !screens[name]) return;
    current = name;
    clearTimers();
    Object.keys(screens).forEach(function (k) {
      var s = screens[k];
      if (k === name) {
        s.classList.remove('is-on'); void s.offsetWidth; // relance les animations CSS
        s.classList.add('is-on');
      } else s.classList.remove('is-on');
    });
    document.querySelectorAll('.step').forEach(function (st) { st.classList.toggle('is-active', st.dataset.screen === name); });
    if (!reduce && live[name]) live[name](screens[name]);
  }

  // Compteurs qui défilent jusqu'à leur valeur
  function countUp(el, to, ms) {
    var t0 = performance.now();
    function f(t) {
      var k = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - k, 3);
      el.textContent = Math.round(to * e);
      if (k < 1) timers.push(requestAnimationFrame(f));
    }
    timers.push(requestAnimationFrame(f));
  }

  var live = {
    fixtures: function (s) {
      s.querySelectorAll('[data-count]').forEach(function (el, i) {
        el.textContent = '0';
        setTimeout(function () { countUp(el, +el.dataset.count, 900); }, 250 + i * 120);
      });
    },
    console: function (s) {
      var fds = s.querySelectorAll('.fd');
      var t0 = performance.now(), last = 0;
      function f(t) {
        if (t - last > 50) {
          last = t;
          var x = (t - t0) / 1000;
          fds.forEach(function (fd, i) {
            var ramp = Math.min(1, x / (0.6 + i * 0.12));
            var v = Math.round(255 * ramp * (0.55 + 0.42 * Math.sin(x * 1.3 + i * 0.7)));
            v = Math.max(0, Math.min(255, v));
            fd.style.setProperty('--v', (v / 255).toFixed(3));
            fd.querySelector('.fd-v').textContent = ('00' + v).slice(-3);
          });
        }
        timers.push(requestAnimationFrame(f));
      }
      timers.push(requestAnimationFrame(f));
    },
    seq: function (s) {
      var data = s.dataset.seq.split('|').map(function (x) { return x.split(','); });
      var of = s.dataset.of, i = 2;
      var n = s.querySelector('.seq-n'), a = s.querySelector('.seq-a'), o = s.querySelector('.seq-of');
      var segs = s.querySelectorAll('.segs i'), card = s.querySelector('.seq-card');
      timers.push(setInterval(function () {
        i = (i + 1) % data.length;
        card.classList.remove('tick'); void card.offsetWidth; card.classList.add('tick');
        n.textContent = data[i][0]; a.textContent = data[i][1];
        o.textContent = of.replace('{i}', i + 1);
        segs.forEach(function (sg, k) { sg.classList.toggle('on', k === i); });
      }, 1500));
    }
  };

  if (!('IntersectionObserver' in window)) { show('fixtures'); return; }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) show(e.target.dataset.screen); });
  }, { rootMargin: '-45% 0px -45% 0px' });
  document.querySelectorAll('.step').forEach(function (st) { io.observe(st); });
  show('fixtures');

  // Pause des animations quand le téléphone est hors de l'écran (batterie)
  var vis = new IntersectionObserver(function (es) {
    es.forEach(function (e) { e.target.classList.toggle('paused', !e.isIntersecting); });
  });
  document.querySelectorAll('.device').forEach(function (d) { vis.observe(d); });
})();
