// What people look at and click, sent to Google Analytics as named events.
// Every event carries "item" (what it was) and "place" (which part of which page). Nothing personal is collected.
(function () {
  function ev(name, item, place, extra) {
    if (!window.gtag) return;
    var p = { item: (item || '').replace(/\s+/g, ' ').trim().slice(0, 100), place: place || '' };
    for (var k in extra || {}) p[k] = extra[k];
    gtag('event', name, p);
  }
  var page = (location.pathname.replace(/\/index\.html$/, '/').replace(/\.html$/, '').replace(/^\//, '') || 'home');
  function txt(el, sel) { var x = el && el.querySelector(sel); return x ? x.textContent : ''; }

  // clicks: one listener for the whole page
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a, button');
    if (!a) return;
    if (a.closest('.nav nav, .sitebar nav')) return ev('nav_click', a.textContent, page);
    if (a.closest('.nav .me, .sitebar .me')) return ev('nav_click', 'Home (site name)', page);
    if (a.classList.contains('mk-btn')) return ev('carousel_arrow', a.dataset.d === '1' ? 'next' : 'previous', page);
    if (a.classList.contains('mk-slide')) return ev(a.classList.contains('on') ? 'carousel_open' : 'carousel_pick', txt(a, 'h2'), page);
    if (a.classList.contains('mk-card')) return ev('callout_click', txt(a, 'b'), page, { slot: [].indexOf.call(a.parentNode.children, a) + 1 });
    if (a.classList.contains('gx-c')) return ev('grid_open', txt(a, '.gx-t b'), page);
    if (a.closest('.gx-jump')) return ev('grid_jump', a.textContent, page);
    if (a.closest('.brandrow, .cwall')) return ev('logo_click', a.title || a.textContent, page);
    if (a.closest('.feat, .t')) return ev('work_tile_click', txt(a, 'h3') || a.textContent, page);
    if (a.closest('.xnav')) return ev('experiment_open', a.textContent, page);
    if (a.closest('.shots')) return ev('screens_arrow', a.dataset.d === '1' ? 'next' : 'previous', page);
    if (a.classList.contains('btn') || a.classList.contains('cta')) return ev('button_click', a.textContent, page);
    if (a.closest('.why-dp')) return ev('why_click', a.textContent, page);
    if (a.closest('footer')) return ev('footer_click', a.textContent, page);
    if (a.tagName === 'A' && /^mailto:/.test(a.getAttribute('href') || '')) return ev('email_click', 'email', page);
  }, true);

  // the grid: a card someone stops on for most of a second
  var hov = 0;
  document.addEventListener('mouseover', function (e) {
    var c = e.target.closest && e.target.closest('a.gx-c');
    clearTimeout(hov);
    if (c) hov = setTimeout(function () { ev('grid_preview', txt(c, '.gx-t b'), page); }, 800);
  });

  // which sections of a page come into view, once each
  if ('IntersectionObserver' in window) {
    var seen = {};
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (x) {
        if (!x.isIntersecting) return;
        var t = x.target.getAttribute('data-track-name') || x.target.textContent;
        if (seen[t]) return;
        seen[t] = 1;
        ev('section_view', t, page);
        io.unobserve(x.target);
      });
    }, { threshold: 0.6 });
    addEventListener('load', function () {
      [].forEach.call(document.querySelectorAll('main h2, .brandrow, .why-dp h2'), function (h) {
        if (h.classList.contains('brandrow')) h.setAttribute('data-track-name', 'Logo row');
        io.observe(h);
      });
    });
  }

  // how far down people read, and how long they stay
  var marks = [25, 50, 75], hit = {};
  addEventListener('scroll', function () {
    var h = document.documentElement, pct = (h.scrollTop + innerHeight) / h.scrollHeight * 100;
    marks.forEach(function (m) { if (pct >= m && !hit[m]) { hit[m] = 1; ev('read_depth', m + '%', page, { percent: m }); } });
  }, { passive: true });
  [30, 120].forEach(function (s) { setTimeout(function () { if (!document.hidden) ev('time_on_page', s + ' seconds', page, { seconds: s }); }, s * 1000); });

  // the carousel: which case study was on screen when someone acted, and how many they watched
  var R = document.querySelector('.mk-rot'), watched = 0;
  if (R && 'MutationObserver' in window) {
    new MutationObserver(function () { watched++; if (watched === 5 || watched === 15) ev('carousel_watched', watched + ' slides', page, { slides: watched }); })
      .observe(R, { attributes: true, attributeFilter: ['data-n'] });
  }
})();

