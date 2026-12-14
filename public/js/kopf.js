// Gemeinsame Kopfzeile für alle Seiten: Logo, Navigation (was nicht passt, wandert ins „Mehr“-Menü,
// auf dem Handy wird daraus „Menü“) und Konto-Menü (Avatar, Mitteilungen, Einstellungen, Abmelden).
// Wird als normales <script> direkt nach <nav id="kopf"> geladen, damit die Elemente
// (#push-btn, #einst-btn, #hallo) schon da sind, wenn app.js / lernen.js starten.
(function () {
  var nav = document.getElementById('kopf');
  if (!nav) return;
  var start = location.pathname === '/' || location.pathname === '/index.html';
  var h = function (anker) { return start ? anker : '/' + anker; };
  var LINKS = [
    ['Cloud', h('#cloud')], ['Lernen', '/lernen'], ['Räume', '/raeume'], ['Nachrichten', h('#nachrichten')],
    ['Hausaufgaben', h('#hausaufgaben')], ['Kalender', h('#kalender')], ['TUCaN', h('#tucan')], ['Events', h('#events')], ['News', h('#news')],
  ];
  var pfad = location.pathname.replace(/\.html$/, '');
  var aktiv = function (href) { return href === pfad || (href === '/lernen' && /^\/(gp2|mw3)\//.test(pfad)); };
  var ICON = {
    menue: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    pfeil: '<svg class="kopf-pfeil" viewBox="0 0 24 24" aria-hidden="true"><path d="m7 10 5 5 5-5"/></svg>',
    glocke: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15z"/><path d="M10 20a2 2 0 0 0 4 0"/></svg>',
    zahnrad: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
    tuer: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5M21 12H9"/></svg>',
  };
  var einst = start
    ? '<button type="button" class="kopf-eintrag" id="einst-btn" role="menuitem">' + ICON.zahnrad + '<span>Einstellungen</span></button>'
    : '<a class="kopf-eintrag" id="einst-btn" role="menuitem" href="/#einstellungen">' + ICON.zahnrad + '<span>Einstellungen</span></a>';

  nav.innerHTML =
    '<div class="wrap kopf">' +
      '<a class="brand" href="' + (start ? '#top' : '/') + '"><span class="element"><small>42</small>Mw</span><span class="brand-name">Mawi Hub</span></a>' +
      '<div class="nav-links" id="kopf-links">' + LINKS.map(function (l) {
        return '<a href="' + l[1] + '"' + (aktiv(l[1]) ? ' class="active" aria-current="page"' : '') + '>' + l[0] + '</a>';
      }).join('') + '</div>' +
      '<div class="kopf-gruppe" id="kopf-mehr" hidden>' +
        '<button type="button" class="kopf-knopf" id="kopf-mehr-btn" aria-haspopup="menu" aria-expanded="false" aria-controls="kopf-mehr-menue">' + ICON.menue + '<span id="kopf-mehr-text">Mehr</span>' + ICON.pfeil + '</button>' +
        '<div class="kopf-menue" id="kopf-mehr-menue" role="menu" hidden></div>' +
      '</div>' +
      '<div class="kopf-gruppe">' +
        '<button type="button" class="kopf-konto" id="kopf-konto-btn" aria-haspopup="menu" aria-expanded="false" aria-controls="kopf-konto-menue" aria-label="Konto">' +
          '<span class="kopf-avatar" id="kopf-avatar" aria-hidden="true"></span><span class="kopf-punkt" id="kopf-punkt" hidden></span>' + ICON.pfeil +
        '</button>' +
        '<div class="kopf-menue rechts" id="kopf-konto-menue" role="menu" hidden>' +
          '<div class="kopf-menue-kopf"><span class="kopf-avatar gross" id="kopf-avatar2" aria-hidden="true"></span><div><b id="kopf-name">Angemeldet</b><small>Lerngruppe MaWi</small></div></div>' +
          '<button type="button" class="kopf-eintrag" id="push-btn" role="menuitemcheckbox" aria-checked="false" hidden>' + ICON.glocke + '<span id="push-text">Mitteilungen</span><span class="kopf-schalter" aria-hidden="true"></span></button>' +
          einst +
          '<a class="kopf-eintrag gefahr" href="/api/logout" role="menuitem">' + ICON.tuer + '<span>Abmelden</span></a>' +
        '</div>' +
      '</div>' +
      '<span id="hallo" hidden></span>' +
    '</div>';

  var $ = function (id) { return document.getElementById(id); };
  var links = $('kopf-links');

  // Name und Initiale
  fetch('/api/me', { credentials: 'same-origin' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (me) {
    if (!me || !me.name) return;
    var name = me.name.charAt(0).toUpperCase() + me.name.slice(1);
    $('kopf-avatar').textContent = $('kopf-avatar2').textContent = name.charAt(0);
    $('kopf-name').textContent = name;
    $('kopf-konto-btn').setAttribute('aria-label', 'Konto von ' + name);
  }).catch(function () {});

  // Dropdowns: ein offenes Menü gleichzeitig, schließen bei Klick daneben, Esc oder Auswahl
  function menue(btnId, menueId) {
    var btn = $(btnId), m = $(menueId);
    var zu = function () { m.hidden = true; btn.setAttribute('aria-expanded', 'false'); };
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      var auf = m.hidden;
      document.querySelectorAll('.kopf-menue').forEach(function (x) { x.hidden = true; });
      document.querySelectorAll('[aria-controls^="kopf-"]').forEach(function (x) { x.setAttribute('aria-expanded', 'false'); });
      if (auf) {
        m.hidden = false; btn.setAttribute('aria-expanded', 'true');
        var erstes = m.querySelector('a, button:not([hidden])');
        if (erstes && e.detail === 0) erstes.focus(); // nur bei Tastatur
      }
    });
    m.addEventListener('click', function (e) { if (e.target.closest('a, #einst-btn')) zu(); });
    document.addEventListener('click', function (e) { if (!m.hidden && !m.contains(e.target)) zu(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !m.hidden) { zu(); btn.focus(); } });
  }
  menue('kopf-mehr-btn', 'kopf-mehr-menue');
  menue('kopf-konto-btn', 'kopf-konto-menue');

  // Was nicht in die Zeile passt, kommt ins „Mehr“-Menü (von hinten nach vorn)
  function anpassen() {
    var alle = Array.prototype.slice.call(links.children);
    alle.forEach(function (a) { a.hidden = false; });
    $('kopf-mehr').hidden = true;
    if (links.scrollWidth <= links.clientWidth + 1) { $('kopf-mehr-menue').innerHTML = ''; return; }
    $('kopf-mehr').hidden = false;
    for (var i = alle.length - 1; i >= 0 && links.scrollWidth > links.clientWidth + 1; i--) alle[i].hidden = true;
    // passen nur noch 1–2 Links, sieht das verloren aus → dann alles ins Menü (Handy)
    if (alle.filter(function (a) { return !a.hidden; }).length < 3) alle.forEach(function (a) { a.hidden = true; });
    var weg = alle.filter(function (a) { return a.hidden; });
    $('kopf-mehr-text').textContent = weg.length === alle.length ? 'Menü' : 'Mehr';
    $('kopf-mehr').classList.toggle('alles', weg.length === alle.length);
    $('kopf-mehr-menue').innerHTML = weg.map(function (a) {
      return '<a class="kopf-eintrag' + (a.classList.contains('active') ? ' active' : '') + '" role="menuitem" href="' + a.getAttribute('href') + '"><span>' + a.textContent + '</span></a>';
    }).join('');
  }
  var warten;
  window.addEventListener('resize', function () { cancelAnimationFrame(warten); warten = requestAnimationFrame(anpassen); });
  anpassen();
  // Handy: Leiste unten mit den wichtigsten Zielen (Daumen-Reichweite); oben bleibt das Menü für den Rest
  if (!document.body.classList.contains('simseite')) {
    var UNTEN = [
      ['Start', start ? '#top' : '/', '<path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/>'],
      ['Lernen', '/lernen', '<path d="M4 5h11a3 3 0 0 1 3 3v12H7a3 3 0 0 1-3-3z"/><path d="M8 9h6M8 13h6"/>'],
      ['Kalender', h('#kalender'), '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>'],
      ['Räume', '/raeume', '<path d="M12 21s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/>'],
      ['Cloud', h('#cloud'), '<path d="M7 18a4 4 0 0 1-.6-8 6 6 0 0 1 11.4 1.5A3.5 3.5 0 0 1 17.5 18z"/>'],
    ];
    var leiste = document.createElement('nav');
    leiste.className = 'unten-leiste';
    leiste.setAttribute('aria-label', 'Schnellzugriff');
    leiste.innerHTML = UNTEN.map(function (u) {
      return '<a href="' + u[1] + '" data-ziel="' + u[0] + '"><svg viewBox="0 0 24 24" aria-hidden="true">' + u[2] + '</svg><span>' + u[0] + '</span></a>';
    }).join('');
    document.body.appendChild(leiste);
    document.body.classList.add('mit-unten-leiste');
    var markieren = function () {
      var an = pfad === '/lernen' || /^\/(gp2|mw3|lernen)\//.test(pfad) ? 'Lernen' : pfad === '/raeume' ? 'Räume'
        : start ? ({ '#kalender': 'Kalender', '#cloud': 'Cloud' })[location.hash] || 'Start' : '';
      leiste.querySelectorAll('a').forEach(function (a) { a.classList.toggle('on', a.dataset.ziel === an); if (a.dataset.ziel === an) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    };
    markieren();
    window.addEventListener('hashchange', markieren);
  }

  // Service Worker auf jeder Seite (Offline-Speicher, Mitteilungen) – app.js meldet ihn ebenfalls an, das ist harmlos
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(function () {});
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(anpassen);
})();
