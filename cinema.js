/* mysortify — cinematic behaviour: film texture, scene numbers, focus pulls,
   scene HUD with timecode, hero camera drift and end credits. */
(function () {
  'use strict';
  var d = document, de = d.documentElement;
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  de.classList.add('cine-on');

  // film grain + vignette
  ['cine-film', 'cine-vig'].forEach(function (c) { var e = d.createElement('div'); e.className = c; e.setAttribute('aria-hidden', 'true'); d.body.appendChild(e); });

  // scenes: every section with a chapter eyebrow
  var scenes = [], n = 0;
  [].forEach.call(d.querySelectorAll('main section'), function (sec) {
    var eb = sec.querySelector('.eyebrow'); if (!eb || sec.closest('.hero')) return;
    var raw = eb.textContent.replace(/\s+/g, ' ').trim();
    var numbered = /^\d/.test(raw);
    var name = raw.replace(/^\d+\s*·\s*/, '').replace(/·.*$/, '').trim();
    n++;
    eb.setAttribute('data-sc', numbered ? '' : 'Sc.' + (n < 10 ? '0' : '') + n);
    scenes.push({ el: sec, name: name || raw, no: n });
  });
  var total = n;

  // reveal hooks: eyebrows, headings (focus pull), credits
  var watch = [].slice.call(d.querySelectorAll('.eyebrow[data-sc], .credits'));
  [].forEach.call(d.querySelectorAll('main section h2'), function (h) { if (!h.closest('.lin')) { h.classList.add('fp'); watch.push(h); } });
  if ('IntersectionObserver' in window && !RM) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('cine-in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -12% 0px', threshold: 0.15 });
    watch.forEach(function (el) { io.observe(el); });
  } else watch.forEach(function (el) { el.classList.add('cine-in'); });

  // scene HUD
  var hud = d.createElement('div'); hud.className = 'cine-hud'; hud.setAttribute('aria-hidden', 'true');
  hud.innerHTML = '<span class="rec">rec</span><span><i class="no"></i> / ' + (total < 10 ? '0' : '') + total + '</span><b class="nm"></b><span class="tc"></span>';
  d.body.appendChild(hud);
  var noEl = hud.querySelector('.no'), nmEl = hud.querySelector('.nm'), tcEl = hud.querySelector('.tc');
  var RUN = 3 * 60; // the page "runs" three minutes, top to bottom
  function pad(x) { return (x < 10 ? '0' : '') + x; }

  var titleEl = d.querySelector('.hero.cine .h-title'), hero = d.querySelector('.hero.cine');
  var drift = titleEl && !RM && matchMedia('(pointer:fine)').matches;
  var busy = false, lastName = '';
  function frame() {
    busy = false;
    var y = scrollY, H = de.scrollHeight - innerHeight, p = H > 0 ? Math.min(1, Math.max(0, y / H)) : 0;
    var t = p * RUN, fr = Math.floor((t % 1) * 24);
    tcEl.textContent = '00:' + pad(Math.floor(t / 60)) + ':' + pad(Math.floor(t % 60)) + ':' + pad(fr);
    var cur = null;
    for (var i = 0; i < scenes.length; i++) if (scenes[i].el.getBoundingClientRect().top < innerHeight * 0.5) cur = scenes[i];
    var name = cur ? cur.name : 'opening titles';
    if (name !== lastName) { lastName = name; nmEl.textContent = name; noEl.textContent = 'Sc.' + pad(cur ? cur.no : 0); }
    de.classList.toggle('cine-hud-on', y > innerHeight * 0.6);
    if (drift && hero) {
      var hp = Math.min(1, y / (hero.offsetHeight || 1));
      titleEl.style.transform = 'translate3d(0,' + (hp * 90).toFixed(1) + 'px,0) scale(' + (1 - hp * 0.05).toFixed(4) + ')';
      titleEl.style.opacity = (1 - hp * 0.75).toFixed(3);
    }
  }
  addEventListener('scroll', function () { if (!busy) { busy = true; requestAnimationFrame(frame); } }, { passive: true });
  addEventListener('resize', frame);
  frame();
})();
