/* mysortify shared navigation: mobile menu, "find anything" search, mobile action bar,
   scroll progress and active-section highlight. One file, used by every public page. */
(function () {
  'use strict';
  if (window.__msNav) return; window.__msNav = 1;
  var d = document, de = d.documentElement, home = location.pathname === '/' || /\/index\.html$/.test(location.pathname) && location.pathname.split('/').length < 3;
  var nav = d.getElementById('nav') || d.querySelector('nav.nav');
  if (!nav) return;
  var nr = nav.querySelector('.nr');
  var RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
  function h(tag, cls, html) { var e = d.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function to(href) { return home && href.indexOf('/#') === 0 ? href.slice(1) : href; }
  function wa() { var a = d.querySelector('a[data-wa]'); return a && a.href && a.href.indexOf('#') !== a.href.length - 1 ? a.href : 'https://wa.me/'; }
  var qBtn = nr && nr.querySelector('a.btn'), quoteHref = to(qBtn ? qBtn.getAttribute('href') : '/#quote');

  /* ---------- styles ---------- */
  var css = '' +
  '.ms-ib{width:36px;height:36px;display:inline-grid;place-items:center;border-radius:999px;border:1px solid var(--line2);background:transparent;color:var(--tx);cursor:pointer;flex:none;transition:border-color .3s,background .3s}' +
  '.ms-ib:hover{border-color:rgba(var(--acc),.6);background:rgba(var(--acc),.08)}.ms-ib svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}' +
  '.ms-find{display:inline-flex;align-items:center;gap:8px;height:36px;padding:0 10px 0 12px;border-radius:999px;border:1px solid var(--line2);background:transparent;color:var(--mut);font:500 13px var(--sans);cursor:pointer;transition:border-color .3s,color .3s}' +
  '.ms-find:hover{border-color:rgba(var(--acc),.6);color:var(--tx)}.ms-find svg{width:15px;height:15px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round}' +
  '.ms-find kbd{font:500 11px var(--mono);padding:2px 6px;border-radius:6px;border:1px solid var(--line2);color:var(--mut)}' +
  '.ms-burger{display:none}@media(max-width:880px){.ms-burger{display:inline-grid}.ms-find{width:36px;padding:0;justify-content:center}.ms-find span,.ms-find kbd{display:none}}' +
  '@media(max-width:1100px){.nr .pill{display:none}}@media(max-width:400px){.nr{gap:6px!important}.nr a.btn.sm{display:none}}' +
  /* progress + active link */
  '.ms-prog{position:fixed;left:0;top:0;height:2px;width:100%;z-index:200;transform-origin:0 50%;transform:scaleX(0);background:linear-gradient(90deg,var(--lime),var(--teal));pointer-events:none}' +
  '.nav .links a{position:relative}.nav .links a.ms-on{color:var(--tx)}.nav .links a.ms-on::after{content:"";position:absolute;left:50%;bottom:-6px;width:4px;height:4px;margin-left:-2px;border-radius:50%;background:var(--lime);box-shadow:0 0 10px var(--lime)}' +
  /* mobile menu sheet */
  '.ms-sheet{position:fixed;inset:0;z-index:150;display:flex;flex-direction:column;padding:18px 20px calc(20px + env(safe-area-inset-bottom));background:color-mix(in srgb,var(--bg) 94%,transparent);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);overflow-y:auto;opacity:0;visibility:hidden;transition:opacity .35s var(--ease),visibility 0s .35s}' +
  '.ms-sheet.on{opacity:1;visibility:visible;transition:opacity .35s var(--ease)}' +
  '.ms-sh-top{display:flex;align-items:center;justify-content:space-between;margin-bottom:22px}.ms-sh-top b{font:700 17px var(--sans);color:var(--tx)}' +
  '.ms-big{display:flex;flex-direction:column;border-top:1px solid var(--line)}' +
  '.ms-big a{display:flex;align-items:baseline;gap:14px;padding:14px 2px;border-bottom:1px solid var(--line);color:var(--tx);text-decoration:none;font:600 26px/1.1 var(--sans);letter-spacing:-.02em;transform:translateY(14px);opacity:0;transition:transform .6s var(--ease),opacity .6s var(--ease),color .2s}' +
  '.ms-big a i{font:500 11px var(--mono);font-style:normal;color:var(--lime-tx);min-width:20px}.ms-big a:active{color:var(--lime-tx)}' +
  '.ms-sheet.on .ms-big a,.ms-sheet.on .ms-svc,.ms-sheet.on .ms-act{transform:none;opacity:1}' +
  '.ms-lbl{font:500 11px var(--mono);color:var(--mut);text-transform:lowercase;margin:24px 0 10px}' +
  '.ms-svc{display:grid;grid-template-columns:1fr 1fr;gap:8px;transform:translateY(14px);opacity:0;transition:transform .7s .12s var(--ease),opacity .7s .12s var(--ease)}' +
  '.ms-svc a{display:flex;flex-direction:column;gap:3px;padding:12px;border-radius:14px;border:1px solid var(--line2);background:var(--card);color:var(--tx);text-decoration:none;font:600 14px var(--sans)}' +
  '.ms-svc a span{font:500 11px var(--mono);color:var(--mut)}' +
  '.ms-act{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:auto;padding-top:22px;transform:translateY(14px);opacity:0;transition:transform .7s .2s var(--ease),opacity .7s .2s var(--ease)}' +
  '.ms-act a{display:flex;align-items:center;justify-content:center;height:48px;border-radius:999px;font:700 15px var(--sans);text-decoration:none;color:var(--tx);border:1px solid var(--line2)}.ms-act a.pri{background:var(--lime);border-color:var(--lime);color:#fff}' +
  /* mobile action bar */
  '.ms-bar{position:fixed;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:45;display:none;gap:8px;padding:6px;border-radius:999px;border:1px solid var(--line2);background:color-mix(in srgb,var(--bg2) 88%,transparent);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);box-shadow:0 18px 40px -16px rgba(0,0,0,.6);transform:translateY(140%);transition:transform .5s var(--ease)}' +
  '.ms-bar a{flex:1;display:flex;align-items:center;justify-content:center;gap:7px;height:44px;border-radius:999px;font:700 14px var(--sans);text-decoration:none;color:var(--tx)}.ms-bar a.pri{background:var(--lime);color:#fff}' +
  '.ms-bar svg{width:16px;height:16px;fill:currentColor}' +
  '@media(max-width:880px){.ms-bar{display:flex}html.ms-bar-on .ms-bar{transform:none}html.ms-bar-on #chatBtn{transform:translateY(-62px)}}' +
  '#chatBtn{transition:transform .5s var(--ease),border-color .3s,background .3s}' +
  /* find palette */
  '.ms-pal{position:fixed;inset:0;z-index:160;display:flex;justify-content:center;align-items:flex-start;padding:12vh 16px 16px;background:rgba(3,5,10,.55);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);opacity:0;visibility:hidden;transition:opacity .25s,visibility 0s .25s}' +
  '.ms-pal.on{opacity:1;visibility:visible;transition:opacity .25s}' +
  '.ms-box{width:min(640px,100%);max-height:72vh;display:flex;flex-direction:column;border-radius:20px;border:1px solid var(--line2);background:var(--bg2);box-shadow:0 40px 90px -30px rgba(0,0,0,.8),0 0 0 1px rgba(var(--acc),.12),0 0 60px -20px rgba(var(--acc),.45);overflow:hidden;transform:translateY(-10px) scale(.98);transition:transform .35s var(--ease)}' +
  '.ms-pal.on .ms-box{transform:none}' +
  '.ms-in{display:flex;align-items:center;gap:12px;padding:16px 18px;border-bottom:1px solid var(--line)}.ms-in svg{width:18px;height:18px;fill:none;stroke:var(--lime-tx);stroke-width:2;stroke-linecap:round;flex:none}' +
  '.ms-in input{flex:1;min-width:0;background:none;border:0;outline:0;color:var(--tx);font:500 17px var(--sans)}.ms-in input::placeholder{color:var(--mut2)}' +
  '.ms-in button{font:500 11px var(--mono);color:var(--mut);background:none;border:1px solid var(--line2);border-radius:6px;padding:3px 7px;cursor:pointer}' +
  '.ms-res{overflow-y:auto;padding:8px;overscroll-behavior:contain}' +
  '.ms-g{font:500 11px var(--mono);color:var(--mut2);padding:10px 10px 6px}' +
  '.ms-it{display:flex;align-items:center;gap:12px;width:100%;padding:11px 12px;border-radius:12px;border:0;background:none;text-align:left;color:var(--tx);cursor:pointer;font:500 15px var(--sans)}' +
  '.ms-it .ms-ic{width:30px;height:30px;flex:none;display:grid;place-items:center;border-radius:9px;background:rgba(var(--acc),.12);color:var(--lime-tx);font:600 12px var(--mono)}' +
  '.ms-it .ms-t{flex:1;min-width:0}.ms-it .ms-t small{display:block;color:var(--mut);font-size:12.5px;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
  '.ms-it .ms-p{font:500 12px var(--mono);color:var(--lime-tx);white-space:nowrap}' +
  '.ms-it.sel{background:rgba(var(--acc),.1);box-shadow:inset 0 0 0 1px rgba(var(--acc),.35)}' +
  '.ms-it mark{background:none;color:var(--lime-tx)}' +
  '.ms-empty{padding:26px 14px;color:var(--mut);font-size:14px;text-align:center}.ms-empty a{color:var(--lime-tx)}' +
  '.ms-foot{display:flex;gap:14px;padding:10px 16px;border-top:1px solid var(--line);font:500 11px var(--mono);color:var(--mut2)}@media(max-width:600px){.ms-foot{display:none}.ms-pal{padding-top:8vh}}' +
  /* hero finder */
  '.ms-hero-find{display:flex;align-items:center;gap:12px;width:min(460px,100%);margin-top:22px;padding:0 8px 0 16px;height:50px;border-radius:999px;border:1px solid var(--line2);background:var(--card);color:var(--mut);font:500 14.5px var(--sans);cursor:text;text-align:left;transition:border-color .3s,box-shadow .3s}' +
  '.ms-hero-find:hover{border-color:rgba(var(--acc),.55);box-shadow:0 0 0 4px rgba(var(--acc),.08)}.ms-hero-find svg{width:17px;height:17px;fill:none;stroke:var(--lime-tx);stroke-width:2;stroke-linecap:round;flex:none}' +
  '.ms-hero-find .ms-typ{flex:1;min-width:0;white-space:nowrap;overflow:hidden}.ms-hero-find .ms-typ b{color:var(--tx);font-weight:600}.ms-hero-find .ms-cur{display:inline-block;width:1.5px;height:1em;margin-left:1px;vertical-align:-2px;background:var(--lime);animation:msb 1s steps(1) infinite}' +
  '.ms-hero-find kbd{font:500 11px var(--mono);padding:5px 9px;border-radius:999px;background:rgba(var(--acc),.14);color:var(--lime-tx);border:0}@keyframes msb{50%{opacity:0}}' +
  '@media(prefers-reduced-motion:reduce){.ms-sheet,.ms-big a,.ms-svc,.ms-act,.ms-bar,.ms-box,#chatBtn{transition:none!important}.ms-hero-find .ms-cur{animation:none}}';
  d.head.appendChild(h('style', null, css));

  var ICON_S = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>';

  /* ---------- data: services + sections ---------- */
  var SV = [
    ['Resume / CV writing', '₹349', '/cv-writing/', 'cv resume biodata job fresher ats career interview naukri apply'],
    ['LinkedIn profile', '₹449', '/linkedin-profile/', 'linkedin profile headline about recruiter career job'],
    ['CV and LinkedIn', '₹699', '/cv-writing/', 'cv linkedin combo both bundle career'],
    ['Register to Excel', '₹299', '/excel-data-cleaning/', 'register handwritten book photo typing data entry excel scan notebook'],
    ['Excel data cleaning', '₹349', '/excel-data-cleaning/', 'clean duplicate messy sheet spreadsheet csv excel data format'],
    ['Business tracker sheet', '₹799', '/excel-dashboard/', 'tracker stock inventory sales payments dues sheet'],
    ['Monthly business summary', '₹599/mo', '/excel-dashboard/', 'monthly summary report every month accounts'],
    ['Excel dashboard', '₹799', '/excel-dashboard/', 'dashboard chart report excel graph sales analysis'],
    ['Power BI report', '₹1,499', '/excel-dashboard/', 'power bi powerbi report dashboard analytics'],
    ['One-page website', '₹2,999', '/website-design/', 'website site web page landing online shop clinic portfolio'],
    ['Business website', '₹5,999', '/website-design/', 'website business multi page site domain online'],
    ['Workflow automation', '₹1,499', '/#pricing', 'automation automate workflow google sheets form email whatsapp']
  ];
  var SEC = [
    ['Get a free quote', 'Send your file, get a fixed price', quoteHref, 'quote order request start send file upload price estimate'],
    ['Chat on WhatsApp', 'Usually replies the same day', 'wa:', 'whatsapp chat message contact call phone talk'],
    ['Pricing calculator', 'Pick services, see your estimate', '/#pricing', 'price pricing cost how much rate fee estimate calculator rupees'],
    ['How it works', 'One contact, price first', '/#how', 'how process steps work contact'],
    ['Data clean-up demo', 'Watch a messy sheet sort itself', '/#sort', 'demo example sample before after'],
    ['All services', 'Career, data, dashboards, web', '/#services', 'services list everything what do you do'],
    ['FAQ', 'Prices, timing, payment, privacy', '/#faq', 'faq questions help'],
    ['Pay a confirmed quote', 'Already agreed a price? Pay it here', 'pay:', 'pay payment upi advance gpay phonepe paytm card']
  ];
  var FAQ = [], LEGAL = [];
  function collect() {
    FAQ = [].map.call(d.querySelectorAll('.qa'), function (q, i) {
      var b = q.querySelector('button'), a = q.querySelector('.ans');
      return { t: (b ? b.textContent : '').trim(), s: (a ? a.textContent : '').trim(), el: q };
    }).filter(function (x) { return x.t; });
    LEGAL = [].filter.call(d.querySelectorAll('footer a, footer button'), function (a) { return /terms|refund|privacy|cancel/i.test(a.textContent); });
  }

  /* ---------- nav buttons ---------- */
  var findBtn = h('button', 'ms-find', ICON_S + '<span>Find</span><kbd>' + (isMac ? '⌘K' : 'Ctrl K') + '</kbd>');
  findBtn.type = 'button'; findBtn.setAttribute('aria-label', 'Find a service, price or answer');
  var burger = h('button', 'ms-ib ms-burger', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h16M4 16h16"/></svg>');
  burger.type = 'button'; burger.setAttribute('aria-label', 'Open menu'); burger.setAttribute('aria-expanded', 'false');
  if (nr) { nr.insertBefore(findBtn, nr.firstChild); nr.appendChild(burger); }

  /* ---------- mobile menu ---------- */
  var links = [].slice.call(nav.querySelectorAll('.links a'));
  var sheet = h('div', 'ms-sheet');
  sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-modal', 'true'); sheet.setAttribute('aria-label', 'Menu'); sheet.id = 'ms-menu';
  sheet.innerHTML = '<div class="ms-sh-top"><b>mysortify</b><button type="button" class="ms-ib" data-x aria-label="Close menu"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>' +
    '<button type="button" class="ms-hero-find" data-find style="margin:0 0 18px;width:100%">' + ICON_S + '<span class="ms-typ">Search services, prices, answers</span></button>' +
    '<div class="ms-big">' + links.map(function (a, i) { return '<a href="' + to(a.getAttribute('href')) + '" style="transition-delay:' + (40 + i * 40) + 'ms"><i>0' + (i + 1) + '</i>' + a.textContent + '</a>'; }).join('') + '</div>' +
    '<div class="ms-lbl">services · starting prices</div><div class="ms-svc">' +
    [['CV writing', '₹349', '/cv-writing/'], ['LinkedIn profile', '₹449', '/linkedin-profile/'], ['Data cleaning', '₹299', '/excel-data-cleaning/'], ['Excel dashboards', '₹799', '/excel-dashboard/'], ['Websites', '₹2,999', '/website-design/'], ['All prices', 'calculator', '/#pricing']]
      .map(function (s) { return '<a href="' + to(s[2]) + '">' + s[0] + '<span>' + (/^₹/.test(s[1]) ? 'from ' : '') + s[1] + '</span></a>'; }).join('') + '</div>' +
    '<div class="ms-act"><a href="#" data-wa-go>WhatsApp</a><a href="' + quoteHref + '" class="pri">Get a quote</a></div>';
  d.body.appendChild(sheet);
  var lastFocus;
  function menu(open) {
    sheet.classList.toggle('on', open); burger.setAttribute('aria-expanded', String(open));
    de.style.overflow = open ? 'hidden' : '';
    if (open) { lastFocus = d.activeElement; setTimeout(function () { sheet.querySelector('[data-x]').focus(); }, 50); }
    else if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  burger.addEventListener('click', function () { menu(true); });
  sheet.addEventListener('click', function (e) {
    var t = e.target.closest('a,[data-x],[data-find]'); if (!t) return;
    if (t.hasAttribute('data-find')) { menu(false); return pal(true); }
    if (t.hasAttribute('data-wa-go')) { e.preventDefault(); window.open(wa(), '_blank', 'noopener'); }
    menu(false);
  });

  /* ---------- mobile action bar ---------- */
  var bar = h('div', 'ms-bar');
  bar.innerHTML = '<a href="#" data-wa-go aria-label="Chat on WhatsApp"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.5-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.8s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .5l-.4.6-.4.4c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.1 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1c.2-.3.4-.2.6-.1l1.9.9c.3.1.5.2.5.3.1.2.1.7-.1 1.3z"/></svg>WhatsApp</a><a href="' + quoteHref + '" class="pri">Get a free quote</a>';
  d.body.appendChild(bar);
  bar.querySelector('[data-wa-go]').addEventListener('click', function (e) { e.preventDefault(); window.open(wa(), '_blank', 'noopener'); });
  var hideAt = [d.getElementById('quote'), d.querySelector('footer')].filter(Boolean), hidden = {};
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { hidden[hideAt.indexOf(e.target)] = e.isIntersecting; }); tick(); }, { threshold: 0.05 });
    hideAt.forEach(function (el) { io.observe(el); });
  }

  /* ---------- progress + active link ---------- */
  var prog = h('div', 'ms-prog'); d.body.appendChild(prog);
  var spy = home ? links.map(function (a) { var id = (a.getAttribute('href') || '').split('#')[1]; return [a, id && d.getElementById(id)]; }).filter(function (x) { return x[1]; }) : [];
  var ticking = false;
  function tick() {
    var y = window.scrollY, H = de.scrollHeight - innerHeight;
    prog.style.transform = 'scaleX(' + (H > 0 ? Math.min(1, y / H) : 0) + ')';
    var anyHide = Object.keys(hidden).some(function (k) { return hidden[k]; });
    de.classList.toggle('ms-bar-on', y > innerHeight * 0.7 && !anyHide);
    var cur = null;
    spy.forEach(function (s) { if (s[1].getBoundingClientRect().top < innerHeight * 0.4) cur = s[0]; });
    spy.forEach(function (s) { s[0].classList.toggle('ms-on', s[0] === cur); });
    ticking = false;
  }
  addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(tick); } }, { passive: true });
  addEventListener('resize', tick); tick();

  /* ---------- find palette ---------- */
  var palEl = h('div', 'ms-pal');
  palEl.setAttribute('role', 'dialog'); palEl.setAttribute('aria-modal', 'true'); palEl.setAttribute('aria-label', 'Find');
  palEl.innerHTML = '<div class="ms-box"><div class="ms-in">' + ICON_S + '<input type="text" placeholder="What do you need? Try “cv for fresher”" aria-label="Search" autocomplete="off" spellcheck="false" role="combobox" aria-expanded="true" aria-controls="ms-res"><button type="button" data-x>esc</button></div><div class="ms-res" id="ms-res" role="listbox"></div><div class="ms-foot"><span>↑↓ move</span><span>↵ open</span><span>esc close</span></div></div>';
  d.body.appendChild(palEl);
  var inp = palEl.querySelector('input'), res = palEl.querySelector('.ms-res'), items = [], sel = 0, palFocus;
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function hl(t, words) { var s = esc(t); words.forEach(function (w) { if (w.length > 1) s = s.replace(new RegExp('(' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig'), '<mark>$1</mark>'); }); return s; }
  var FILL = /^(how|much|cost|costs|price|the|for|a|an|my|i|need|want|do|does|you|is|it|to|of|in|and|me|what|can|get|make|with)$/;
  function score(words, title, extra) {
    var T = title.toLowerCase(), X = (extra || '').toLowerCase(), sc = 0, real = 0, need = 0;
    for (var i = 0; i < words.length; i++) {
      var w = words[i], hit = 0, filler = FILL.test(w);
      if (!filler) need++;
      if (T.indexOf(w) === 0) hit = 6; else if (new RegExp('\\b' + w).test(T)) hit = 5; else if (T.indexOf(w) > -1) hit = 3;
      else if (new RegExp('\\b' + w).test(X)) hit = 2; else if (w.length > 3 && X.indexOf(w) > -1) hit = 1;
      if (!hit && filler) continue;
      if (!hit) return 0; sc += hit; if (!filler) real++;
    }
    return need && !real ? 0 : sc;
  }
  function build(q) {
    var words = q.toLowerCase().replace(/[^\w₹\s-]/g, ' ').split(/\s+/).filter(Boolean), out = [];
    var priceQ = /price|cost|much|rate|fee|charge/.test(q.toLowerCase());
    function add(g, list) { list.sort(function (a, b) { return b.sc - a.sc; }); if (list.length) out.push({ g: g, list: list }); }
    if (!words.length) {
      add('popular', SV.filter(function (_, i) { return [0, 4, 7, 9].indexOf(i) > -1; }).map(function (s) { return { t: s[0], sub: 'see details and examples', p: 'from ' + s[1], go: s[2], ic: '₹', sc: 1 }; }));
      add('quick links', SEC.slice(0, 3).map(function (s) { return { t: s[0], sub: s[1], go: s[2], ic: '→', sc: 1 }; }));
    } else {
      add('services', SV.map(function (s) { return { t: s[0], sub: priceQ ? 'starting price · fixed quote before work' : 'see details and examples', p: 'from ' + s[1], go: s[2], ic: '₹', sc: score(words, s[0], s[3] + ' price cost') }; }).filter(function (x) { return x.sc; }).slice(0, 5));
      add('answers', FAQ.map(function (f) { return { t: f.t, sub: f.s, go: 'faq:', el: f.el, ic: '?', sc: score(words, f.t, f.s) }; }).filter(function (x) { return x.sc; }).slice(0, 4));
      add('pages', SEC.concat(LEGAL.map(function (l) { return [l.textContent.trim(), 'policy', 'el:', 'policy legal rules', l]; })).map(function (s) { return { t: s[0], sub: s[1], go: s[2], el: s[4], ic: '→', sc: score(words, s[0], s[3] + ' ' + s[1]) }; }).filter(function (x) { return x.sc; }).slice(0, 4));
    }
    items = []; var html = '';
    out.forEach(function (grp) {
      html += '<div class="ms-g">' + grp.g + '</div>';
      grp.list.forEach(function (it) { var i = items.push(it) - 1; html += '<button type="button" class="ms-it" role="option" id="ms-o' + i + '" data-i="' + i + '"><span class="ms-ic">' + it.ic + '</span><span class="ms-t">' + hl(it.t, words) + (it.sub ? '<small>' + esc(it.sub) + '</small>' : '') + '</span>' + (it.p ? '<span class="ms-p">' + it.p + '</span>' : '') + '</button>'; });
    });
    res.innerHTML = html || '<div class="ms-empty">Nothing matched “' + esc(q) + '”.<br>Ask us directly — <a href="#" data-wa-go>chat on WhatsApp</a>, we usually reply the same day.</div>';
    sel = 0; mark();
  }
  function mark() { [].forEach.call(res.querySelectorAll('.ms-it'), function (b, i) { b.classList.toggle('sel', i === sel); b.setAttribute('aria-selected', String(i === sel)); if (i === sel) { inp.setAttribute('aria-activedescendant', b.id); b.scrollIntoView({ block: 'nearest' }); } }); }
  function go(it) {
    pal(false);
    if (!it) return;
    if (it.go === 'wa:') return window.open(wa(), '_blank', 'noopener');
    if (it.go === 'pay:') { var p = d.querySelector('[data-paynow]'); if (p) return p.click(); location.href = '/#quote'; return; }
    if (it.go === 'el:') { it.el.click(); return it.el.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'center' }); }
    if (it.go === 'faq:') {
      var b = it.el.querySelector('button'); if (b && b.getAttribute('aria-expanded') !== 'true') b.click();
      return it.el.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'center' });
    }
    var href = to(it.go);
    if (href.charAt(0) === '#') { var el = d.getElementById(href.slice(1)); if (el) { el.scrollIntoView({ behavior: RM ? 'auto' : 'smooth' }); history.replaceState(null, '', href); return; } }
    location.href = href;
  }
  function pal(open) {
    if (open === palEl.classList.contains('on')) return;
    palEl.classList.toggle('on', open); de.style.overflow = open ? 'hidden' : '';
    if (open) { palFocus = d.activeElement; collect(); inp.value = ''; build(''); inp.focus(); }
    else { inp.blur(); if (palFocus && palFocus !== d.body && palFocus.focus) palFocus.focus({ preventScroll: true }); }
  }
  window.msFind = function () { pal(true); };
  findBtn.addEventListener('click', function () { pal(true); });
  inp.addEventListener('input', function () { build(inp.value.trim()); });
  inp.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown') { e.preventDefault(); if (items.length) { sel = (sel + 1) % items.length; mark(); } }
    else if (e.key === 'ArrowUp') { e.preventDefault(); if (items.length) { sel = (sel - 1 + items.length) % items.length; mark(); } }
    else if (e.key === 'Enter') { e.preventDefault(); go(items[sel]); }
  });
  res.addEventListener('click', function (e) {
    var w = e.target.closest('[data-wa-go]'); if (w) { e.preventDefault(); pal(false); return window.open(wa(), '_blank', 'noopener'); }
    var b = e.target.closest('.ms-it'); if (b) go(items[+b.getAttribute('data-i')]);
  });
  res.addEventListener('mousemove', function (e) { var b = e.target.closest('.ms-it'); if (b && +b.getAttribute('data-i') !== sel) { sel = +b.getAttribute('data-i'); mark(); } });
  palEl.addEventListener('click', function (e) { if (e.target === palEl || e.target.closest('[data-x]')) pal(false); });
  d.addEventListener('keydown', function (e) {
    var k = e.key.toLowerCase(), typing = /input|textarea|select/i.test((e.target.tagName || '')) || e.target.isContentEditable;
    if ((k === 'k' && (e.metaKey || e.ctrlKey)) || (k === '/' && !typing)) { e.preventDefault(); pal(!palEl.classList.contains('on')); }
    else if (k === 'escape') { if (palEl.classList.contains('on')) pal(false); else if (sheet.classList.contains('on')) menu(false); }
    else if (k === 'tab' && (palEl.classList.contains('on') || sheet.classList.contains('on'))) {
      var box = palEl.classList.contains('on') ? palEl : sheet, f = box.querySelectorAll('button,a[href],input');
      if (!f.length) return; var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && d.activeElement === first) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && d.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* ---------- hero finder (pages that ask for it with [data-ms-finder]) ---------- */
  [].forEach.call(d.querySelectorAll('[data-ms-finder]'), function (slot) {
    var b = h('button', 'ms-hero-find', ICON_S + '<span class="ms-typ">What do you need? <b></b><span class="ms-cur"></span></span><kbd>' + (isMac ? '⌘K' : 'search') + '</kbd>');
    b.type = 'button'; b.setAttribute('aria-label', 'Find a service, price or answer'); slot.appendChild(b);
    b.addEventListener('click', function () { pal(true); });
    var tips = ['a CV for my first job', 'clean my sales sheet', 'a stock dashboard', 'a website for my clinic', 'register book to Excel'], out = b.querySelector('b');
    if (RM) { out.textContent = tips[0]; return; }
    var ti = 0, ci = 0, del = false;
    (function type() {
      var t = tips[ti]; ci += del ? -1 : 1; out.textContent = t.slice(0, ci);
      var wait = del ? 28 : 55;
      if (!del && ci === t.length) { del = true; wait = 1700; } else if (del && ci === 0) { del = false; ti = (ti + 1) % tips.length; wait = 350; }
      setTimeout(type, wait);
    })();
  });
})();
