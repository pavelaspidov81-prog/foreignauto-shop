/* Foreign Auto 5280: privacy choices and consent gate.

   Nothing that tracks visitors may load before the visitor says yes.
   _build.py writes window.FA_CONSENT = {ga: 'G-XXXXXXXXXX'} into each page when
   GA_ID is set; with no ID the site has nothing to consent to, so no banner shows
   and the "Privacy choices" link only explains that.

   - Google Analytics is not requested at all until the visitor clicks Accept
     (Google's "basic" Consent Mode: no cookieless pings before consent).
   - Advertising storage, ad user data and ad personalization stay denied always.
   - A Global Privacy Control signal (navigator.globalPrivacyControl) counts as
     Reject and cannot be overridden by the banner.
   - The choice is kept in localStorage 'fa-consent' for 12 months, then asked again.
*/
(function () {
  var cfg = window.FA_CONSENT || {};
  var GA = cfg.ga || '';
  var KEY = 'fa-consent', VERSION = 1, MAX_AGE = 365 * 864e5;
  var ru = (document.documentElement.lang || 'en').indexOf('ru') === 0;
  var gpc = navigator.globalPrivacyControl === true;
  var base = ru ? '../' : '';

  var T = ru ? {
    title: 'Файлы cookie и аналитика',
    text: 'С вашего согласия мы включим Google Analytics, чтобы видеть, сколько людей заходит на сайт и какие страницы полезны. Рекламы и продажи данных нет. Без согласия сайт работает так же.',
    accept: 'Разрешить', reject: 'Отклонить', save: 'Сохранить',
    more: 'Подробнее о cookie', close: 'Закрыть',
    none: 'Сейчас сайт не использует аналитику, рекламные пиксели и запись сессий. Хранится только выбор языка в вашем браузере.',
    gpc: 'Ваш браузер передаёт сигнал Global Privacy Control. Мы его соблюдаем: аналитика отключена.',
    on: 'Аналитика включена.', off: 'Аналитика отключена.',
    lbl: 'Аналитика (Google Analytics)'
  } : {
    title: 'Cookies and analytics',
    text: 'With your OK we turn on Google Analytics to see how many people visit and which pages help. No ads, and we never sell your data. The site works the same if you say no.',
    accept: 'Accept', reject: 'Reject', save: 'Save',
    more: 'Cookie Policy', close: 'Close',
    none: 'Right now this site uses no analytics, ad pixels or session recording. The only thing stored in your browser is your language choice.',
    gpc: 'Your browser sends a Global Privacy Control signal. We honor it, so analytics stays off.',
    on: 'Analytics is on.', off: 'Analytics is off.',
    lbl: 'Analytics (Google Analytics)'
  };

  function read() {
    try {
      var c = JSON.parse(localStorage.getItem(KEY));
      if (c && c.v === VERSION && Date.now() - c.ts < MAX_AGE) return c;
    } catch (e) {}
    return null;
  }
  function write(analytics) {
    try { localStorage.setItem(KEY, JSON.stringify({ v: VERSION, analytics: !!analytics, ts: Date.now() })); } catch (e) {}
  }
  function allowed() {
    if (!GA || gpc) return false;
    var c = read();
    return !!(c && c.analytics);
  }

  var loaded = false;
  function loadGA() {
    if (loaded || !GA) return;
    loaded = true;
    window.dataLayer = window.dataLayer || [];
    function gtag() { dataLayer.push(arguments); }
    window.gtag = gtag;
    gtag('consent', 'default', {
      analytics_storage: 'granted', ad_storage: 'denied',
      ad_user_data: 'denied', ad_personalization: 'denied'
    });
    gtag('js', new Date());
    gtag('config', GA, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      cookie_expires: 13 * 30 * 86400
    });
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(GA);
    document.head.appendChild(s);
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href]'); if (!a) return;
      var h = a.getAttribute('href');
      if (h.indexOf('tel:') === 0) gtag('event', 'phone_call', { link_url: h });
      else if (h.indexOf('sms:') === 0) gtag('event', 'text_message', { link_url: h });
      else if (h.indexOf('instagram.com') > -1) gtag('event', 'instagram_click');
      else if (h.indexOf('google.com/maps') > -1) gtag('event', 'get_directions');
    });
    document.addEventListener('submit', function (e) {
      if (e.target.id === 'book') gtag('event', 'generate_lead', { form: 'book' });
    });
  }

  // Removes Google Analytics cookies after a visitor withdraws consent.
  function clearGA() {
    var host = location.hostname, doms = ['', host, '.' + host];
    var parts = host.split('.');
    if (parts.length > 2) doms.push('.' + parts.slice(-2).join('.'));
    document.cookie.split(';').forEach(function (c) {
      var n = c.split('=')[0].trim();
      if (n === '_ga' || n.indexOf('_ga_') === 0 || n === '_gid' || n === '_gat') {
        doms.forEach(function (d) {
          document.cookie = n + '=; Max-Age=0; path=/' + (d ? '; domain=' + d : '');
        });
      }
    });
  }

  var css = '.fa-cc{position:fixed;z-index:60;left:16px;right:16px;bottom:16px;max-width:560px;margin:0 auto;background:var(--panel,#fff);color:var(--ink,#1E2833);border:1px solid var(--line,#DFE5EC);border-radius:20px;box-shadow:0 18px 50px rgba(0,0,0,.22);padding:20px 22px;font:400 .95rem/1.5 var(--body,system-ui,sans-serif)}'
    + '.fa-cc h2{font-size:1.1rem;margin:0 0 6px}.fa-cc p{margin:0 0 12px;color:var(--muted,#5F6B78)}'
    + '.fa-cc .fa-row{display:flex;flex-wrap:wrap;gap:10px;align-items:center}'
    + '.fa-cc button{flex:1 1 140px;min-height:46px;border-radius:999px;font:600 .95rem/1 inherit;cursor:pointer;border:2px solid var(--blue,#3F6FA8);background:var(--blue,#3F6FA8);color:var(--blue-ink,#fff)}'
    + '.fa-cc button:focus-visible{outline:3px solid var(--ink,#1E2833);outline-offset:2px}'
    + '.fa-cc .fa-x{flex:0 0 auto;min-height:0;border:0;background:none;color:var(--muted,#5F6B78);padding:4px 8px;position:absolute;top:10px;right:10px;font-size:1.3rem}'
    + '.fa-cc a{color:var(--blue,#3F6FA8)}.fa-cc label{display:flex;gap:10px;align-items:center;margin:4px 0 14px;font-weight:600}'
    + '.fa-cc input{width:20px;height:20px}.fa-cc .fa-more{display:block;margin-top:10px;font-size:.88rem}'
    + '@media (max-width:520px){.fa-cc{bottom:84px;left:10px;right:10px;padding:18px}}';

  var box = null;
  function el(html) {
    if (!document.getElementById('fa-cc-css')) {
      var st = document.createElement('style'); st.id = 'fa-cc-css'; st.textContent = css;
      document.head.appendChild(st);
    }
    if (box) box.remove();
    box = document.createElement('div');
    box.className = 'fa-cc';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-live', 'polite');
    box.setAttribute('aria-labelledby', 'fa-cc-t');
    box.innerHTML = html;
    document.body.appendChild(box);
    return box;
  }
  function close() { if (box) { box.remove(); box = null; } }
  var more = '<a class="fa-more" href="' + base + 'cookies.html">' + T.more + '</a>';

  function choose(yes) {
    var was = allowed();
    write(yes);
    close();
    if (yes) loadGA();
    else if (was || loaded) { clearGA(); location.reload(); }
  }

  // First visit with analytics configured: equal-weight Accept and Reject.
  function banner() {
    var b = el('<h2 id="fa-cc-t">' + T.title + '</h2><p>' + T.text + '</p>'
      + '<div class="fa-row"><button type="button" data-a="0">' + T.reject + '</button>'
      + '<button type="button" data-a="1">' + T.accept + '</button></div>' + more);
    b.addEventListener('click', function (e) {
      var a = e.target.getAttribute('data-a');
      if (a !== null) choose(a === '1');
    });
  }

  // "Privacy choices" link in the footer: lets a visitor change or withdraw consent at any time.
  function settings() {
    var body;
    if (!GA) body = '<p>' + T.none + '</p>';
    else if (gpc) body = '<p>' + T.gpc + '</p>';
    else body = '<p>' + T.text + '</p><label><input type="checkbox" id="fa-cc-an"' + (allowed() ? ' checked' : '') + '> ' + T.lbl + '</label>'
      + '<div class="fa-row"><button type="button" data-a="0">' + T.reject + '</button><button type="button" data-a="s">' + T.save + '</button></div>';
    var b = el('<button type="button" class="fa-x" aria-label="' + T.close + '" data-a="x">×</button><h2 id="fa-cc-t">' + T.title + '</h2>' + body + more);
    b.addEventListener('click', function (e) {
      var a = e.target.getAttribute('data-a');
      if (a === 'x') close();
      else if (a === '0') choose(false);
      else if (a === 's') choose(document.getElementById('fa-cc-an').checked);
    });
    var f = b.querySelector('button[data-a="s"],button[data-a="0"],.fa-x'); if (f) f.focus();
  }

  window.faPrivacyChoices = settings;
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-privacy-choices]');
    if (a) { e.preventDefault(); settings(); }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && box) close(); });

  if (allowed()) loadGA();
  else if (GA && !gpc && !read()) {
    if (document.body) banner(); else document.addEventListener('DOMContentLoaded', banner);
  }
  if (location.hash === '#privacy-choices') settings();
})();
