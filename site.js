/* mysortify — shared page script: header, menu, contact links, legal */
(function () {
  var d = document, $$ = function (s) { return [].slice.call(d.querySelectorAll(s)); };
  var NUM = ['91', '62389', '23054'].join(''), BOX = ['nirmalkrishnan9846', 'gmail.com'].join('@');
  window.MS_WA = 'https://wa.me/' + NUM;
  $$('[data-wa]').forEach(function (a) { a.href = window.MS_WA + '?text=' + encodeURIComponent('Hi mysortify, I need help with '); });
  $$('[data-mail]').forEach(function (a) { a.href = 'mailto:' + BOX + '?subject=' + encodeURIComponent('mysortify request'); });
  $$('[data-year]').forEach(function (e) { e.textContent = new Date().getFullYear(); });

  var top = d.getElementById('top');
  function sc() { if (top) top.classList.toggle('sc', window.scrollY > 8); }
  addEventListener('scroll', sc, { passive: true }); sc();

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
