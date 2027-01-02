/* Before the game: something to look at while it loads, and a way out if it can't start, instead of a blank
   screen. Written for old phones: nothing newer than ES5. The child's progress (localStorage) is never touched. */
(function () {
  var root = document.getElementById('root');
  var lang = 'es';
  try { lang = localStorage.getItem('idioma') || 'es'; } catch (e) { /* no storage */ }
  var T = {
    es: ['Cargando…', 'Está tardando en abrir', 'Tu avance está guardado en este aparato. Revisa el internet y toca el botón.', 'Abrir otra vez'],
    en: ['Loading…', 'This is taking a while', 'Your progress is saved on this device. Check the internet and tap the button.', 'Open again'],
    he: ['טוענים…', 'הפתיחה מתעכבת', 'ההתקדמות שלכם שמורה במכשיר הזה. בדקו את האינטרנט ולחצו על הכפתור.', 'לפתוח שוב']
  };
  if ((document.documentElement.getAttribute('data-langs') || 'es en he').split(' ').indexOf(lang) < 0) lang = 'en';
  var t = T[lang] || T.es;
  var box = null;
  var help = false;
  /** What went wrong, small, for a screenshot. */
  var why = '';

  function paint(title, note, button) {
    box = document.createElement('div');
    box.setAttribute('role', 'status');
    box.dir = lang === 'he' ? 'rtl' : 'ltr';
    box.style.cssText = 'position:fixed;top:0;right:0;bottom:0;left:0;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;text-align:center;background:#7a5cff;color:#fff;font:700 22px system-ui,sans-serif';
    var h = document.createElement('p');
    h.textContent = title;
    box.appendChild(h);
    if (note) {
      var p = document.createElement('p');
      p.style.cssText = 'max-width:22em;font-size:17px;font-weight:400;line-height:1.4';
      p.textContent = note;
      box.appendChild(p);
      var b = document.createElement('button');
      b.type = 'button';
      b.style.cssText = 'margin-top:12px;padding:14px 26px;border:0;border-radius:18px;background:#ffd34d;color:#3a2a7a;font:700 20px system-ui,sans-serif';
      b.textContent = button;
      b.onclick = again;
      box.appendChild(b);
      if (why) {
        var d = document.createElement('small');
        d.dir = 'ltr';
        d.style.cssText = 'margin-top:20px;max-width:30em;font:400 12px system-ui,sans-serif;opacity:.8;word-break:break-word';
        d.textContent = why;
        box.appendChild(d);
      }
    }
    root.innerHTML = '';
    root.appendChild(box);
  }
  /** The game draws over the box as it starts; if it breaks, it leaves nothing. */
  function running() { return !!root.firstChild && root.firstChild !== box; }

  /** Opens the newest version: lets go of the saved copy of the game, which may be old or cut short. */
  function again() {
    var go = function () { location.reload(); };
    if (navigator.onLine === false || !('serviceWorker' in navigator) || !window.caches) return go();
    setTimeout(go, 4000);
    navigator.serviceWorker.getRegistrations().then(function (all) {
      return Promise.all(all.filter(function (r) { return location.href.indexOf(r.scope) === 0; }).map(function (r) {
        return r.unregister().then(function () {
          return caches.keys().then(function (names) {
            return Promise.all(names.filter(function (n) { return n.indexOf('precache') > 0 && n.slice(-r.scope.length) === r.scope; }).map(function (n) { return caches.delete(n); }));
          });
        });
      }));
    }).then(go, go);
  }
  function show() {
    if (help || running()) return;
    help = true;
    paint(t[1], t[2], t[3]);
  }
  function failed(what) {
    why = why || String(what || '').slice(0, 200);
    setTimeout(function () {
      if (help || running()) return;
      // The first time it tries by itself.
      try {
        if (navigator.onLine !== false && !sessionStorage.getItem('arranque')) {
          sessionStorage.setItem('arranque', '1');
          return again();
        }
      } catch (e) { /* no storage */ }
      show();
    }, 300);
  }

  paint(t[0]);
  window.addEventListener('error', function (e) {
    var tag = e.target && e.target.tagName;
    if (!tag || tag === 'SCRIPT') failed(e.message || (e.target && e.target.src));
  }, true);
  window.addEventListener('unhandledrejection', function (e) { failed(e.reason && (e.reason.message || e.reason)); });
  setTimeout(show, 20000);
  setTimeout(function () { try { if (running()) sessionStorage.removeItem('arranque'); } catch (e) { /* no storage */ } }, 30000);
})();
