(function () {
  document.documentElement.classList.add('js');
  var cfg = window.SHANANA_CONFIG || {};

  // Menu mobile
  var toggle = document.querySelector('.nav-toggle');
  var header = document.querySelector('.site-header');
  if (toggle && header) {
    toggle.addEventListener('click', function () {
      var open = header.classList.toggle('nav-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  // Bouton d'achat : lien Polar centralisé + accords obligatoires
  var buttons = document.querySelectorAll('[data-checkout]');
  var boxes = document.querySelectorAll('[data-consent]');
  var msg = document.querySelector('[data-consent-msg]');
  function allChecked() {
    for (var i = 0; i < boxes.length; i++) if (!boxes[i].checked) return false;
    return true;
  }
  function refresh() {
    var ok = allChecked();
    buttons.forEach(function (b) {
      b.setAttribute('aria-disabled', ok ? 'false' : 'true');
      b.classList.toggle('is-disabled', !ok);
    });
    if (ok && msg) msg.hidden = true;
  }
  // Pas encore de lien de paiement : la vente n'est pas ouverte
  if (!cfg.checkoutUrl) {
    var en = document.documentElement.lang === 'en';
    buttons.forEach(function (b) {
      b.textContent = en ? 'Coming soon' : 'Bientôt disponible';
      b.removeAttribute('href');
      b.setAttribute('aria-disabled', 'true');
      b.classList.add('is-disabled');
    });
    buttons = [];
  }
  buttons.forEach(function (b) {
    if (cfg.checkoutUrl) b.href = cfg.checkoutUrl;
    b.addEventListener('click', function (e) {
      if (!allChecked()) {
        e.preventDefault();
        if (msg) msg.hidden = false;
        for (var i = 0; i < boxes.length; i++) if (!boxes[i].checked) { boxes[i].focus(); break; }
      }
    });
  });
  boxes.forEach(function (c) { c.addEventListener('change', refresh); });
  refresh();
})();
