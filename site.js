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
  var w = el.querySelector('.w'), home = document.querySelector('.dhero .hname'), ended = false, gone = false, tm;
  function finish() { if (ended) return; ended = true; de.classList.remove('is-intro', 'ms-go'); el.remove(); }
  function fade() { if (el.animate) el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 350, fill: 'forwards' }).onfinish = finish; else finish(); }
  function place() { var r = home.getBoundingClientRect(); w.style.left = r.left + 'px'; w.style.top = r.top + 'px'; return r; }
  // same word, same size: start small in the middle of the screen
  function start(r) { var k = innerWidth < 640 ? .62 : .5; return 'translate(' + (innerWidth / 2 - r.left - r.width * k / 2) + 'px,' + (innerHeight / 2 - r.top - r.height * k / 2) + 'px) scale(' + k + ')'; }
  function go(quick) {
    if (gone || ended) return; gone = true; clearTimeout(tm);
    var r = place(), D = quick ? 520 : 1150; if (r.bottom < 0) return fade();
    w.style.opacity = 1; w.getAnimations().forEach(function (a) { a.cancel(); });
    w.animate([{ transform: start(r) }, { transform: 'none' }], { duration: D, easing: 'cubic-bezier(.72,0,.16,1)', fill: 'both' }).onfinish = finish;
    el.animate([{ backgroundColor: '#070708' }, { backgroundColor: 'rgba(7,7,8,0)' }], { duration: D * .5, delay: D * .48, easing: 'ease-out', fill: 'both' });
  }
  if (!home || !w.animate) return finish();
  de.classList.add('ms-go');
  var ready = document.fonts && document.fonts.load ? document.fonts.load('700 100px "Plus Jakarta Sans"') : Promise.resolve();
  Promise.race([ready, new Promise(function (r) { setTimeout(r, 700); })]).then(function () {
    if (gone || ended) return; var t = start(place());
    w.animate([{ opacity: 0, transform: t, filter: 'blur(10px)' }, { opacity: 1, transform: t, filter: 'blur(0)' }], { duration: 650, easing: 'ease-out', fill: 'both' });
    tm = setTimeout(function () { go(); }, 1150);
  });
  el.addEventListener('click', function () { go(true); }); addEventListener('keydown', function k() { removeEventListener('keydown', k); go(true); });
})();

(function () {
  var d = document;
  // christmas snow, first screen only; stops when it is off screen
  var sn = d.querySelector('.xsnow');
  if (sn && d.documentElement.classList.contains('xmas') && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
    var sx = sn.getContext('2d'), W, H, fl = [], on = false, last = 0;
    var size = function () { var r = Math.min(2, devicePixelRatio || 1); W = sn.clientWidth; H = sn.clientHeight; sn.width = W * r; sn.height = H * r; sx.setTransform(r, 0, 0, r, 0, 0);
      var n = W < 640 ? 42 : 95; while (fl.length < n) fl.push({ x: Math.random(), y: Math.random(), r: .7 + Math.random() * 1.9, s: .5 + Math.random(), p: Math.random() * 6.3 }); fl.length = n; };
    var step = function (t) { if (!on) return; var dt = Math.min(50, t - last) / 1000; last = t; sx.clearRect(0, 0, W, H); sx.fillStyle = '#c9d5e3';
      fl.forEach(function (f) { f.y += dt * f.s * 26 / H; if (f.y > 1.01) { f.y = -.01; f.x = Math.random(); }
        sx.globalAlpha = (.24 + f.r * .18) * Math.min(1, (1 - f.y) * 4); sx.beginPath(); sx.arc(f.x * W + Math.sin(t / 1900 + f.p) * 14, f.y * H, f.r, 0, 6.3); sx.fill(); });
      requestAnimationFrame(step); };
    size(); addEventListener('resize', size);
    new IntersectionObserver(function (e) { var v = e[0].isIntersecting; if (v && !on) { on = true; last = performance.now(); requestAnimationFrame(step); } else if (!v) on = false; }).observe(sn);
  }
})();
