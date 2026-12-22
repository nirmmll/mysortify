/* mysortify — shared page script: header, menu, contact links, legal */
(function () {
  var d = document, $$ = function (s) { return [].slice.call(d.querySelectorAll(s)); };
  var NUM = ['91', '62389', '23054'].join(''), BOX = ['nirmalkrishnan9846', 'gmail.com'].join('@');
  window.MS_WA = 'https://wa.me/' + NUM;
  $$('[data-wa]').forEach(function (a) { a.href = window.MS_WA + '?text=' + encodeURIComponent('Hi mysortify, I need help with '); });
  $$('[data-mail]').forEach(function (a) { a.href = 'mailto:' + BOX + '?subject=' + encodeURIComponent('mysortify request'); });
  $$('[data-year]').forEach(function (e) { e.textContent = new Date().getFullYear(); });

  var top = d.getElementById('top');
  var hero = d.getElementById('hero');
  function sc() { if (!top) return; top.classList.toggle('sc', window.scrollY > 8); if (hero) top.classList.toggle('dk', window.scrollY < hero.offsetTop + hero.offsetHeight - top.offsetHeight - 140); }
  addEventListener('scroll', sc, { passive: true }); addEventListener('resize', sc); sc();

  var btn = d.querySelector('.menu-btn'), mn = d.getElementById('mnav');
  function setMenu(open) { if (!mn) return; mn.classList.toggle('open', open); btn.setAttribute('aria-expanded', open ? 'true' : 'false'); }
  if (btn && mn) {
    btn.addEventListener('click', function () { setMenu(!mn.classList.contains('open')); });
    mn.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    addEventListener('resize', function () { if (innerWidth > 900) setMenu(false); });
  }

  // links to a legal section open it
  function openLegal(id) { var el = d.getElementById(id); if (el) { el.open = true; el.scrollIntoView({ block: 'center' }); } }
  $$('[data-legal]').forEach(function (b) { b.addEventListener('click', function () { openLegal(b.getAttribute('data-legal')); }); });
  if (/^#(terms|refunds|privacy)$/.test(location.hash)) openLegal(location.hash.slice(1));

  // "Pay a confirmed quote" on pages without the pay window goes to the home page
  if (!d.getElementById('payM')) $$('[data-paylink]').forEach(function (a) { a.href = '/#pay'; });
})();

/* sample-work carousel: swipe, drag or use the arrows; a gentle nudge shows it scrolls */
(function () {
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  [].forEach.call(document.querySelectorAll('[data-carousel]'), function (root) {
    var tr = root.querySelector('.cr-track'), cards = [].slice.call(tr.children), dots = root.querySelector('.cr-dots');
    if (!cards.length) return;
    var RESUME = 4000, resumeAt = 0, dragging = false;
    function stepW() { var a = cards[0].getBoundingClientRect(), b = cards[1] ? cards[1].getBoundingClientRect() : a; return (b.left - a.left) || a.width; }
    function maxL() { return tr.scrollWidth - tr.clientWidth; }
    function idx() { return Math.min(cards.length - 1, Math.round(tr.scrollLeft / stepW())); }
    function go(i) { var m = maxL(); var x = Math.max(0, Math.min(m, i * stepW())); tr.scrollTo({ left: x, behavior: RM ? 'auto' : 'smooth' }); }
    function next(manual) { if (manual) hold(); if (tr.scrollLeft >= maxL() - 4) go(0); else go(idx() + 1); }
    function prev() { hold(); if (tr.scrollLeft <= 4) go(cards.length - 1); else go(idx() - 1); }
    function hold() { resumeAt = Date.now() + RESUME; }
    // dots
    cards.forEach(function (c, i) { var b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', 'Sample ' + (i + 1)); b.addEventListener('click', function () { hold(); go(i); }); dots.appendChild(b); });
    var dbs = [].slice.call(dots.children);
    function mark() { var i = tr.scrollLeft >= maxL() - 4 ? Math.max(idx(), dbs.length - 1 - Math.round((maxL() - tr.scrollLeft) / stepW())) : idx();
      // when the last cards are all on screen, light the last dot
      if (tr.scrollLeft >= maxL() - 4) i = dbs.length - 1;
      dbs.forEach(function (b, j) { b.classList.toggle('on', j === i); b.setAttribute('aria-current', j === i ? 'true' : 'false'); }); }
    tr.addEventListener('scroll', function () { requestAnimationFrame(mark); }, { passive: true }); mark();
    var pv = root.querySelector('[data-prev]'), nx = root.querySelector('[data-next]');
    if (pv) pv.addEventListener('click', prev); if (nx) nx.addEventListener('click', function () { next(true); });
    // pause while the visitor is touching, hovering or using the keyboard
    ['pointerdown', 'touchstart', 'wheel', 'keydown', 'focusin'].forEach(function (e) { tr.addEventListener(e, hold, { passive: true }); });
    ['pointerup', 'touchend', 'pointercancel'].forEach(function (e) { tr.addEventListener(e, hold, { passive: true }); });
    tr.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') { e.preventDefault(); next(true); } if (e.key === 'ArrowLeft') { e.preventDefault(); prev(); } });
    // drag with a mouse (touch screens swipe natively)
    var sx = 0, sl = 0, moved = false;
    tr.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse' || e.button !== 0) return; dragging = true; moved = false; sx = e.clientX; sl = tr.scrollLeft; });
    addEventListener('pointermove', function (e) { if (!dragging) return; var dx = e.clientX - sx; if (Math.abs(dx) > 5) { moved = true; tr.classList.add('drag'); } if (moved) tr.scrollLeft = sl - dx; });
    addEventListener('pointerup', function () { if (!dragging) return; dragging = false; if (moved) { tr.classList.remove('drag'); go(idx()); hold(); } });
    tr.addEventListener('click', function (e) { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
    // no auto-sliding: a small left nudge shows it swipes, and stops once the visitor moves it
    function unpeek() { tr.classList.remove('peek'); }
    ['pointerdown', 'touchstart', 'wheel', 'keydown', 'scroll'].forEach(function (e) { tr.addEventListener(e, unpeek, { passive: true }); });
    [pv, nx].forEach(function (b) { if (b) b.addEventListener('click', unpeek); });
    dbs.forEach(function (b) { b.addEventListener('click', unpeek); });
  });
})();

/* opening: the letters of "mysortify" rise from the centre outwards, then the screen splits open (once per visit) */
(function () {
  var de = document.documentElement, el = document.querySelector('div.intro');
  if (!de.classList.contains('is-intro') || !el) { if (el) el.remove(); de.classList.remove('is-intro'); return; }
  try { sessionStorage.setItem('ms-i', '1'); } catch (e) {}
  var timers = [], ended = false;
  requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.add('s1'); }); });
  function at(ms, fn) { timers.push(setTimeout(fn, ms)); }
  function finish() { if (ended) return; ended = true; de.classList.remove('is-intro'); el.remove(); }
  function open(delay) { el.classList.add('s2', 's3'); at(delay, function () { el.classList.add('s4'); at(1050, finish); }); }
  at(820, function () { el.classList.add('s2'); });
  at(1250, function () { el.classList.add('s3'); });
  at(1500, function () { el.classList.add('s4'); at(1050, finish); });
  function skip() { if (el.classList.contains('s4')) return; timers.forEach(clearTimeout); timers = []; el.classList.add('s1'); open(120); }
  el.addEventListener('click', skip); addEventListener('keydown', function k(e) { removeEventListener('keydown', k); skip(); });
})();
