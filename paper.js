/* mysortify hero: one sheet of paper that crumples and opens, lit by one lamp. Plain WebGL2, no library. */
(function () {
  var cv = document.getElementById('paper'), hero = document.getElementById('hero'); if (!cv || !hero) return;
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var tabs = [].slice.call(hero.querySelectorAll('[data-sheet]')), spec = hero.querySelector('.spec'), ppb = hero.querySelector('.pp-btn');
  var INFO = [['Resume / CV writing', 'from ₹349', 'Ready in 1 day'], ['Excel data cleaning', 'from ₹349', 'Ready in 1 day'], ['Excel dashboard', 'from ₹799', 'Ready in 2 days'], ['One-page website', 'from ₹2,999', 'Ready in 3 days'], ['LinkedIn profile', 'from ₹449', 'Ready in 2 days']], ONE = hero.hasAttribute('data-paper');

  /* ---- the four printed pages ---- */
  var small = Math.min(innerWidth, innerHeight) < 600, SS = small ? 1.25 : 1.5, W = 1024, H = 1448, INK = '#15181d', BLUE = '#2450d8', SOFT = '#8d939d', PAPER = '#eceae4';
  function page(draw) { var c = document.createElement('canvas'); c.width = W * SS; c.height = H * SS; var x = c.getContext('2d'); x.scale(SS, SS); x.fillStyle = PAPER; x.fillRect(0, 0, W, H); draw(x); return c; }
  function T(x, s, px, y, size, wt, col, al) { x.font = (wt || 500) + ' ' + size + 'px "Plus Jakarta Sans",sans-serif'; x.fillStyle = col || INK; x.textAlign = al || 'left'; x.fillText(s, px, y); }
  function R(x, a, b, w, h, c) { x.fillStyle = c; x.fillRect(a, b, w, h); }
  var pages = [
    function (x) { // CV
      T(x, 'Priya', 88, 190, 124, 800); T(x, 'Sharma', 88, 306, 124, 800);
      T(x, 'Data analyst', 936, 190, 32, 600, BLUE, 'right'); T(x, 'Bengaluru', 936, 234, 32, 500, SOFT, 'right');
      R(x, 88, 372, 848, 5, INK);
      function row(y, l, a, b, n) { T(x, l, 88, y, 30, 700, BLUE); T(x, a, 340, y, 38, 700); T(x, b, 340, y + 46, 29, 500, SOFT); for (var i = 0; i < n; i++) R(x, 340, y + 84 + i * 36, [596, 560, 420][i], 10, '#c3c3bf'); }
      row(450, 'Now', 'Analyst, Retail Co.', 'Weekly report, 6 hours to 20 minutes', 3);
      row(700, '2022', 'Intern, FinServe', 'Cleaned 40,000 customer records', 2);
      R(x, 88, 900, 848, 2, '#b9b8b3'); row(968, 'Study', 'B.Sc. Statistics', 'First class', 0);
      R(x, 88, 1080, 848, 2, '#b9b8b3'); T(x, 'Tools', 88, 1150, 30, 700, BLUE);
      ['SQL', 'Power BI', 'Excel', 'Python'].forEach(function (s, i) { T(x, s, 340 + (i % 2) * 300, 1150 + (i >> 1) * 62, 38, 700); });
    },
    function (x) { // clean table
      T(x, 'Customers', 88, 176, 92, 800); T(x, 'Duplicates out, dates fixed, figures checked', 88, 234, 31, 500, SOFT);
      R(x, 88, 290, 848, 72, INK); T(x, 'Name', 112, 338, 30, 700, PAPER); T(x, 'Date', 480, 338, 30, 700, PAPER); T(x, 'Amount', 912, 338, 30, 700, PAPER, 'right');
      [['Anil Thomas', '02 Mar 2026', '₹2,450'], ['Devika Rao', '05 Mar 2026', '₹860'], ['Farhan Ali', '09 Mar 2026', '₹1,275'], ['Kavya Nair', '12 Mar 2026', '₹3,100'], ['Meena S', '03 Apr 2026', '₹860'], ['Nikhil Jain', '07 Apr 2026', '₹1,940'], ['Ravi Kumar', '12 Apr 2026', '₹1,200'], ['Sana Khan', '18 Apr 2026', '₹2,080'], ['Tara Bose', '21 Apr 2026', '₹740'], ['Vivek Pai', '29 Apr 2026', '₹1,615']].forEach(function (r, i) {
        var y = 362 + i * 84; if (i % 2) R(x, 88, y, 848, 84, '#dfddd6'); T(x, r[0], 112, y + 54, 33, 700); T(x, r[1], 480, y + 54, 33, 500, '#4c515a'); T(x, r[2], 912, y + 54, 33, 700, INK, 'right'); });
      R(x, 88, 1206, 848, 5, INK); T(x, 'Total', 112, 1282, 38, 800); T(x, '₹16,120', 912, 1282, 50, 800, BLUE, 'right');
    },
    function (x) { // dashboard
      T(x, 'Sales this week', 88, 160, 46, 700); T(x, '₹4.8L', 80, 352, 200, 800); T(x, '12% more than last week', 88, 418, 34, 600, BLUE);
      var v = [.42, .55, .48, .66, .6, .82, 1], d = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
      v.forEach(function (n, i) { var bx = 88 + i * 124; R(x, bx, 940 - n * 410, 104, n * 410, i === 6 ? BLUE : INK); T(x, d[i], bx + 52, 990, 28, 600, SOFT, 'center'); });
      R(x, 88, 1056, 848, 3, INK);
      [['Bills', '1,284'], ['Margin', '32%'], ['Dues', '₹61K']].forEach(function (r, i) { T(x, r[0], 88 + i * 300, 1118, 32, 600, SOFT); T(x, r[1], 86 + i * 300, 1204, 80, 800); });
    },
    function (x) { // website
      R(x, 0, 0, W, 860, BLUE); T(x, 'Sharma Dental', 88, 124, 38, 800, PAPER); T(x, 'Book', 936, 124, 34, 700, PAPER, 'right');
      T(x, 'Gentle', 80, 400, 176, 800, PAPER); T(x, 'care,', 80, 560, 176, 800, PAPER); T(x, 'close by.', 80, 720, 176, 800, PAPER);
      T(x, 'Open all week', 88, 984, 58, 800); T(x, '9 am to 8 pm, Koramangala', 88, 1040, 34, 500, SOFT);
      R(x, 88, 1110, 400, 104, INK); T(x, 'Book a visit', 288, 1176, 38, 700, PAPER, 'center');
      R(x, 88, 1290, 848, 3, INK); T(x, 'Check-ups', 88, 1360, 36, 700); T(x, 'Braces', 440, 1360, 36, 700); T(x, 'Children', 936, 1360, 36, 700, INK, 'right');
    },
    function (x) { // LinkedIn profile
      R(x, 0, 0, W, 330, BLUE); x.fillStyle = PAPER; x.beginPath(); x.arc(228, 340, 148, 0, 6.3); x.fill(); x.fillStyle = INK; x.beginPath(); x.arc(228, 340, 130, 0, 6.3); x.fill(); T(x, 'PS', 228, 376, 104, 800, PAPER, 'center');
      T(x, 'Priya Sharma', 88, 606, 96, 800);
      T(x, 'Data analyst who turns messy', 88, 682, 42, 600); T(x, 'sales data into clear decisions', 88, 738, 42, 600);
      T(x, 'SQL, Power BI, Excel', 88, 802, 32, 600, BLUE);
      R(x, 88, 852, 848, 5, INK); T(x, 'About', 88, 922, 38, 800);
      [848, 800, 824, 560].forEach(function (w, i) { R(x, 88, 956 + i * 36, w, 10, '#c3c3bf'); });
      R(x, 88, 1118, 848, 2, '#b9b8b3'); T(x, 'Experience', 88, 1186, 38, 800);
      T(x, 'Analyst, Retail Co.', 88, 1254, 36, 700); T(x, '2023 to now', 936, 1254, 32, 500, SOFT, 'right'); T(x, 'Intern, FinServe', 88, 1326, 36, 700); T(x, '2022', 936, 1326, 32, 500, SOFT, 'right');
    }];

  var cur = ONE ? +hero.getAttribute('data-paper') : 0, playing = !RM, held = false;
  function mark(i) { tabs.forEach(function (b, j) { b.setAttribute('aria-pressed', j === i ? 'true' : 'false'); }); }
  function label(i) { mark(i); if (spec) for (var k = 0; k < 3; k++) spec.children[k].textContent = INFO[i][k]; }
  label(cur);

  var gl = cv.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true });
  function flat() { // no WebGL: show the finished page, plainly
    var im = document.createElement('div'); im.className = 'paper-flat'; cv.replaceWith(im);
    function put(i) { im.innerHTML = ''; im.appendChild(page(pages[i])); label(i); } document.fonts.ready.then(function () { put(cur); });
    tabs.forEach(function (b, i) { b.addEventListener('click', function () { put(i); }); }); if (ppb) ppb.hidden = true; hero.classList.add('is-open'); }
  if (!gl) return flat();

  /* ---- the sheet: real folds, applied one after another ---- */
  var seed = 11; function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  var NF = 13, NC = 16, F = [], G = [], K = [];
  for (var i = 0; i < NF; i++) { var a = i * 2.399 + rnd() * .7, z = i < 3 ? (rnd() - .5) * .5 : (i % 2 ? 1 : -1) * (.5 + rnd() * 1.3), m = Math.hypot(1, z), n = [Math.cos(a) / m, Math.sin(a) / m, z / m];
    F.push(n[0], n[1], n[2], i < 3 ? .36 + rnd() * .1 : .27 + rnd() * .1);
    var s = rnd() < .5 ? -1 : 1, t = [-n[2] * n[0] * s, -n[2] * n[1] * s, (1 - n[2] * n[2]) * s], tm = Math.hypot(t[0], t[1], t[2]) || 1; G.push(t[0] / tm, t[1] / tm, t[2] / tm, .5 + rnd() * .36); }
  // the ball's 30 facets (direction, distance): fixed numbers, so it is the same ball on every device
  var N = [0.256,0,0.9667,0.3739,-0.38,0.2135,0.9,0.341,0.4458,-0.3268,0.8333,0.3771,0.2904,0.5726,0.7667,0.3889,-0.578,-0.4195,0.7,0.3298,0.7079,0.3127,0.6333,0.3446,-0.309,0.7638,0.5667,0.3713,0.2136,-0.8393,0.5,0.3159,0.2847,0.8551,0.4333,0.3563,-0.8666,0.3384,0.3667,0.3855,0.4198,-0.8566,0.3,0.326,-0.0337,0.9718,0.2333,0.3186,-0.4663,-0.8688,0.1667,0.3752,0.9574,0.271,0.1,0.385,-0.704,0.7095,0.0333,0.3784,0.4419,-0.8964,-0.0333,0.3818,0.0971,0.9902,-0.1,0.3792,-0.7618,-0.626,-0.1667,0.3692,0.939,0.2526,-0.2333,0.3851,-0.6425,0.7051,-0.3,0.3882,-0.1571,-0.917,-0.3667,0.3492,0.8779,0.2039,-0.4333,0.3524,-0.8443,-0.1929,-0.5,0.3281,0.7583,-0.3222,-0.5667,0.389,-0.1519,0.7588,-0.6333,0.3194,-0.3427,-0.6265,-0.7,0.375,0.6303,-0.122,-0.7667,0.3257,-0.4961,0.2438,-0.8333,0.3887,-0.0158,-0.4356,-0.9,0.3213,0.065,0.2476,-0.9667,0.3409], Q = [], AF = new Float32Array(26);
  function ss(a, b, x) { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }
  function turn(k) { for (var i = 0; i < NF; i++) { var th = 3.14159 * ss(i / 13 * .62, i / 13 * .62 + .38, k) * G[i * 4 + 3]; AF[i * 2] = 1 - Math.cos(th); AF[i * 2 + 1] = Math.sin(th); } }
  for (i = 0; i < NC; i++) { a = rnd() * 6.283; K.push(Math.cos(a), Math.sin(a), (rnd() - .5) * 1.1, (rnd() - .5) * 2); }

  for (i = 0; i < 9; i++) { var qx = K[i * 4 + 1], qy = -K[i * 4], qz = K[i * 4 + 3] * 1.2, ql = Math.hypot(qx, qy, qz); Q.push(qx / ql, qy / ql, qz / ql, .5 + .5 * Math.abs(K[i * 4 + 3])); }
  var POS = 'uniform vec4 F[13];uniform vec4 G[13];uniform vec4 K[16];uniform vec4 N[30];uniform vec4 Q[9];uniform vec2 A[13];uniform float k;uniform float crease;uniform mat3 rot;uniform vec3 off;' +
    'vec3 sheet(vec2 q){vec3 p=vec3((q.x-.5),(q.y-.5)*1.414,0.);vec2 b=p.xy;float e=smoothstep(.12,.95,k);if(e<1.){float z=0.;for(int i=0;i<16;i++){float d=dot(b,K[i].xy)-K[i].z*.62;z+=(sqrt(d*d+.00006)-.25)*K[i].w;}' +
    'p.z+=z*(.026*crease+.4*smoothstep(0.,.8,k));p.z+=.05*(1.-k)*(b.x*b.x*1.6-b.y*b.y*.5);' +
    'if(k>0.)for(int i=0;i<13;i++){float d=dot(p,F[i].xyz)-F[i].w;d=.5*(d+sqrt(d*d+.00012));p+=d*(G[i].xyz*A[i].y-F[i].xyz*A[i].x);}' +
    '}if(e>0.){float l=length(b)+1e-4;vec2 eb=abs(b)/vec2(.5,.707);float an=3.3*pow(pow(eb.x,3.)+pow(eb.y,3.)+1e-6,.3333);vec3 dr=vec3(b/l*sin(an),cos(an));float rr=9.;for(int i=0;i<30;i++){float dd=dot(dr,N[i].xyz);if(dd>.2)rr=min(rr,N[i].w/dd);}float g=0.;for(int i=0;i<9;i++){g=max(g,(1.-abs(dot(dr,Q[i].xyz)-K[i].z*.9)*7.)*Q[i].w);}p=mix(p,dr*(rr*1.04-.062*g),e);}' +
    'return p;}';
  var L = [-.5, .72, .82], lm = Math.hypot(L[0], L[1], L[2]); L = L.map(function (v) { return v / lm; });
  var LX = [L[2], 0, -L[0]], q1 = Math.hypot(LX[0], LX[2]); LX = [LX[0] / q1, 0, LX[2] / q1];
  var LY = [L[1] * LX[2] - L[2] * LX[1], L[2] * LX[0] - L[0] * LX[2], L[0] * LX[1] - L[1] * LX[0]];
  var v3 = function (v) { return 'vec3(' + v.map(function (n) { return n.toFixed(6); }).join(',') + ')'; };
  var HEAD = '#version 300 es\nprecision highp float;precision highp int;const vec3 L=' + v3(L) + ',LX=' + v3(LX) + ',LY=' + v3(LY) + ';vec3 toL(vec3 w){return vec3(dot(w,LX),dot(w,LY),dot(w,L))/1.5;}';
  var PROJ = 'uniform float asp;vec4 proj(vec3 w){float d=4.6-w.z;return vec4(w.x*3.54/asp,w.y*3.54,(d-4.6)*.5*d/2.4,d);}';
  function sh(ty, src) { var s = gl.createShader(ty); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; }
  function prog(v, f) { var p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, HEAD + v)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, HEAD + f)); gl.bindAttribLocation(p, 0, 'uv'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); var u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (var i = 0; i < n; i++) { var nm = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[nm] = gl.getUniformLocation(p, nm); } return { p: p, u: u }; }
  var SHAD = 'uniform highp sampler2DShadow sm;float r1(vec2 p){return fract(sin(dot(p,vec2(12.99,78.23)))*43758.5);}' +
    'float shade(vec3 w,float rad,float bias){vec3 s=toL(w)*.5+.5;vec2 fc=gl_FragCoord.xy;float a=fract(52.98*fract(dot(fc,vec2(.0671,.00584))))*6.283,o=0.;for(int i=0;i<16;i++){float r=sqrt((float(i)+.5)/16.)*rad;a+=2.39996;o+=1.-texture(sm,vec3(s.xy+vec2(cos(a),sin(a))*r,min(1.-s.z-bias,1.)));}return o/16.;}';
  var pd, pm, pw;
  try {
    pd = prog(POS + 'in vec2 uv;void main(){vec3 w=rot*sheet(uv)+off;vec3 s=toL(w);gl_Position=vec4(s.xy,-s.z,1.);}', 'out vec4 o;void main(){o=vec4(1.);}');
    pm = prog(POS + PROJ + 'in vec2 uv;uniform float fine;out vec3 w;out vec2 t;out float rad;out vec3 nn;void main(){vec3 p=sheet(uv);rad=length(p);float h=.003;nn=vec3(0.,0.,1.);if(fine<.5||k<=0.)nn=rot*cross(sheet(uv+vec2(h,0.))-sheet(uv-vec2(h,0.)),sheet(uv+vec2(0.,h))-sheet(uv-vec2(0.,h)));w=rot*p+off;t=uv;gl_Position=proj(w);}',
      POS + SHAD + 'uniform float fine;uniform sampler2D tex;uniform sampler2D was;uniform float fade;uniform float lamp;in vec3 w;in vec2 t;in float rad;in vec3 nn;out vec4 o;void main(){vec3 n=nn+vec3(0.,0.,1e-7);vec2 fw=clamp(fwidth(t)*.6,.0007,.004);if(fine>.5&&k>0.){fw*=1.6;vec3 a=sheet(t-fw*.5);n=rot*cross(sheet(t+vec2(.5,-.5)*fw)-a,sheet(t+vec2(-.5,.5)*fw)-a)/(fw.x*fw.y);}n=normalize(n);vec3 v=normalize(vec3(0.,0.,4.6)-w);if(dot(n,v)<0.)n=-n;' +
      'float nl=dot(n,L);float s=1.-shade(w,.006+.004*k,.014);float dif=max(nl,0.)*s;float back=max(-nl,0.)*.16;vec3 al=gl_FrontFacing?mix(texture(was,vec2(t.x,1.-t.y),-.6).rgb,texture(tex,vec2(t.x,1.-t.y),-.6).rgb,fade):vec3(.90,.89,.865);al=pow(al,vec3(2.2));' +
      'float ao=mix(1.,smoothstep(.02,.36,rad)*.85+.15,smoothstep(.3,1.,k));float grain=(r1(floor(t*vec2(700.,990.)))-.5)*.022;' +
      'vec3 c=al*(vec3(1.,.975,.94)*dif*1.12+vec3(1.,.93,.84)*back+vec3(.075,.085,.105)*(.6+.4*n.y)*ao*1.5);c*=1.+grain;' +
      'float sp=pow(max(dot(normalize(L+v),n),0.),24.)*.05*s;c+=sp;o=vec4(pow(c*lamp,vec3(1./2.2)),1.);}');
    pw = prog(PROJ + 'in vec2 uv;out vec3 w;out vec2 e;void main(){e=uv*2.-1.;w=vec3(e*vec2(1.5*asp,1.5),-.62);gl_Position=proj(w);gl_Position.z=.99*gl_Position.w;}',
      SHAD + 'in vec3 w;in vec2 e;uniform float lamp;out vec4 o;void main(){vec3 q=toL(w)*.5+.5;float z=min(1.-q.z,1.),d=0.;for(int i=0;i<5;i++)d+=texture(sm,vec3(q.xy+(i==4?vec2(0.):vec2(float(i%2),float(i/2))*.08-.04),z));if(d>4.99)discard;float s=shade(w,.05,.0);float f=smoothstep(1.,.62,abs(e.x))*smoothstep(1.,.62,abs(e.y));o=vec4(0.,0.,0.,s*.78*f*lamp);}');
  } catch (e) { if (window.console) console.warn(e.message); return flat(); }

  var NX = small ? 180 : 250, NY = Math.round(NX * 1.414), vb = [], ib = [];
  for (var y = 0; y <= NY; y++) for (var x = 0; x <= NX; x++) vb.push(x / NX, y / NY);
  for (y = 0; y < NY; y++) for (x = 0; x < NX; x++) { var o = y * (NX + 1) + x; ib.push(o, o + 1, o + NX + 1, o + 1, o + NX + 2, o + NX + 1); }
  function vao(v, ix) { var a = gl.createVertexArray(); gl.bindVertexArray(a); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); if (ix) { gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(ix), gl.STATIC_DRAW); } return a; }
  var va = vao(vb, ib), sv = [], si = [], SX = 90, SY = 127;
  for (y = 0; y <= SY; y++) for (x = 0; x <= SX; x++) sv.push(x / SX, y / SY);
  for (y = 0; y < SY; y++) for (x = 0; x < SX; x++) { o = y * (SX + 1) + x; si.push(o, o + 1, o + SX + 1, o + 1, o + SX + 2, o + SX + 1); }
  var vs = vao(sv, si), vq = vao([0, 0, 1, 0, 0, 1, 1, 1]), SM = small ? 1024 : 1536;
  var dt = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, dt); gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, SM, SM, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
  [[gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(function (p) { gl.texParameteri(gl.TEXTURE_2D, p[0], p[1]); });
  var fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, dt, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  var tex = [], an = gl.getExtension('EXT_texture_filter_anisotropic');
  function print(i) { if (tex[i]) return; var t = tex[i] = gl.createTexture(); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, page(pages[i])); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); if (an) gl.texParameteri(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 8); }
  function rest() { if (ONE) return; for (var i = 0; i < 4; i++) if (!tex[i]) { print(i); idle(rest); return; } }
  function idle(f) { (window.requestIdleCallback || function (g) { setTimeout(g, 200); })(f, { timeout: 1500 }); }

  var fine = 1, cap = small ? 3 : 2, low = small ? 1.75 : 1.25, slow = 0, cw = 0, ch = 0;
  function measure() { cw = cv.clientWidth; ch = cv.clientHeight; size(); }
  function size() { var r = Math.min(cap, devicePixelRatio || 1), w = Math.round(cw * r), h = Math.round(ch * r); if (w && h && (cv.width !== w || cv.height !== h)) { cv.width = w; cv.height = h; } }
  function rotm(a, b, c) { var ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), cc = Math.cos(c), sc = Math.sin(c); // z * y * x, column major
    return [cc * cb, sc * cb, -sb, cc * sb * sa - sc * ca, sc * sb * sa + cc * ca, cb * sa, cc * sb * ca + sc * sa, sc * sb * ca - cc * sa, cb * ca]; }
  var old = cur, mx = 0, my = 0, tx = 0, ty = 0;
  function draw(t, k, roll, fade) {
    if (roll === undefined) roll = t; if (fade === undefined) fade = 1;
    mx += (tx - mx) * .06; my += (ty - my) * .06;
    var sp = k * k, R_ = rotm(.10 + Math.sin(t * .9) * .025 + my * .22 + sp * (.5 + roll * .35), -.20 + Math.sin(t * .6) * .07 + mx * .32 + sp * (.4 + roll * .5), -.075 + Math.sin(t * .5) * .012 + sp * .4), off = [0, Math.sin(t * .8) * .018 - .02, sp * .1];
    function set(p) { gl.useProgram(p.p); var u = p.u; if (u.F) { gl.uniform4fv(u.F, F); gl.uniform4fv(u.G, G); gl.uniform4fv(u.K, K); gl.uniform4fv(u.N, N); gl.uniform4fv(u.Q, Q); gl.uniform2fv(u.A, AF); gl.uniform1f(u.crease, 1); gl.uniformMatrix3fv(u.rot, false, R_); gl.uniform3fv(u.off, off); } if (u.k) gl.uniform1f(u.k, k); if (u.asp) gl.uniform1f(u.asp, cv.width / cv.height); if (u.lamp) gl.uniform1f(u.lamp, 1); if (u.sm) gl.uniform1i(u.sm, 0); if (u.tex) gl.uniform1i(u.tex, 1); if (u.was) gl.uniform1i(u.was, 2); if (u.fade) gl.uniform1f(u.fade, fade); if (u.fine) gl.uniform1f(u.fine, fine); }
    turn(k); gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, SM, SM); gl.clear(gl.DEPTH_BUFFER_BIT); set(pd); gl.bindVertexArray(vs); gl.drawElements(gl.TRIANGLES, si.length, gl.UNSIGNED_INT, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.bindTexture(gl.TEXTURE_2D, dt); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tex[cur]); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, tex[old] || tex[cur]);
    set(pw); gl.depthMask(false); gl.bindVertexArray(vq); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.depthMask(true);
    set(pm); gl.bindVertexArray(va); gl.drawElements(gl.TRIANGLES, ib.length, gl.UNSIGNED_INT, 0);
  }

  /* ---- time: ball, open, hold, crumple into the next page ----
     order runs CV, data, dashboard, website and then back again */
  var SHUT = 1.3, BALL = .7, OPEN = 1.85, HOLD = ONE ? 7 : 3.4, KEEP = 9, phase = 0, p0 = 0, roll = 1, want = -1, dir = 1, T0 = 0, last = 0, avg = 1 / 60, on = false, raf = 0, open = null;
  function ease(x) { return x * x * x * (x * (x * 6 - 15) + 10); }
  function lit(v) { if (v !== open) { open = v; hero.classList.toggle('is-open', v); } }
  function next() { old = cur; if (want >= 0) { if (want !== cur) dir = want > cur ? 1 : -1; cur = want; want = -1; } else if (!ONE) { if (cur + dir > 3 || cur + dir < 0) dir = -dir; cur += dir; } print(cur); label(cur); size(); }
  function state(dt) { p0 += dt; var k = 0;
    if (phase === 0) { k = 1; if (p0 >= BALL) { phase = 1; p0 -= BALL; } }
    if (phase === 1) { var u = Math.min(1, p0 / OPEN); k = 1 - ease(1 - Math.pow(1 - u, 1.5)); if (u >= 1) { phase = 2; p0 = 0; } }
    else if (phase === 2) { if (want >= 0 || (playing && p0 >= (held ? KEEP : HOLD))) { phase = 3; p0 = 0; roll = .6; held = false; } }
    else if (phase === 3) { var s = Math.min(1, p0 / SHUT); k = ease(s); if (s >= 1) { next(); phase = 0; p0 = 0; } }
    lit(phase === 2 || (phase === 1 && p0 > OPEN * .3)); return k; }
  function loop(ms) { if (!on) return; var dt = Math.min(.05, Math.max(0, (ms - last) / 1000)); last = ms;
    avg += (dt - avg) * .2; T0 += avg; // even steps, so one late frame is not a visible jump
    slow = avg > .036 ? slow + 1 : Math.max(0, slow - 1); if (slow > 40 && fine) { fine = 0; slow = 0; } else if (slow > 40 && cap > low) { cap = Math.max(low, Math.min(cap, devicePixelRatio || 1) * .78); slow = 0; } // lighter picture on weak phones, applied while the paper is closed
    roll += avg; var k = state(avg); draw(T0, k, roll, phase === 0 ? ease(Math.min(1, p0 / BALL)) : 1); raf = requestAnimationFrame(loop); }
  function run(v) { if (v && !on) { on = true; last = performance.now(); avg = 1 / 60; raf = requestAnimationFrame(loop); } else if (!v) { on = false; cancelAnimationFrame(raf); } }
  function still() { measure(); print(cur); hero.classList.add('is-open'); draw(1.2, 0); }
  window.__paper = { draw: function (t, k, c) { run(false); print(c); old = cur = c; label(c); measure(); hero.classList.toggle('is-open', k < .5); draw(t, k); } };

  tabs.forEach(function (b, i) { b.addEventListener('click', function () { if (RM) { cur = i; label(i); still(); return; }
    held = true; if (phase === 2) p0 = 0; if (i === cur && phase !== 3) { want = -1; label(i); return; } want = i; mark(i); }); });
  if (ppb) { if (RM) ppb.hidden = true; ppb.addEventListener('click', function () { playing = !playing; held = false; ppb.setAttribute('aria-label', playing ? 'Pause animation' : 'Play animation'); ppb.classList.toggle('off', !playing); }); }
  if (matchMedia('(hover:hover)').matches) hero.addEventListener('pointermove', function (e) { tx = e.clientX / innerWidth - .5; ty = e.clientY / innerHeight - .5; }, { passive: true });
  cv.addEventListener('webglcontextlost', function (e) { run(false); flat(); });
  document.fonts.load('800 100px "Plus Jakarta Sans"').catch(function () {}).then(function () { print(cur); measure();
    if (window.ResizeObserver) new ResizeObserver(function () { measure(); if (RM) still(); }).observe(cv); else addEventListener('resize', measure);
    if (RM) { still(); cv.classList.add('ready'); return; }
    draw(0, 1); cv.classList.add('ready'); idle(rest);
    new IntersectionObserver(function (e) { run(e[e.length - 1].isIntersecting); }).observe(cv); });
})();
