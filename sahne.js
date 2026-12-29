/* Ana sayfa açılış sahnesi: güven kulübeden yayılır.
   Üç kare tek bir WebGL tuvalinde birleşir: ışık tabeladan büyür, sonunda kamera tabelaya girer.
   Yolu kapatan araba ayrı bir görseldir (img/araba.webp): görevli gelince geri geri park yerine girer.
   Ekran kartı kullanılamıyorsa aynı akış clip-path ile çalışır. */
{
  'use strict';
  const $ = s => document.querySelector(s), sinirla = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const azHareket = matchMedia('(prefers-reduced-motion: reduce)'), dokunmatik = matchMedia('(pointer: coarse)').matches;
  const sahne = $('#sahne'), kare = $('.kare'), film = $('.film'), marka = $('.marka'), logo = $('.marka img'), ust = $('.ust'), tuval = $('.tuval'), araba = $('.araba');
  const kulube = $('.kat-kulube'), sonra = $('.kat-sonra'), resimler = [...document.querySelectorAll('.kat img')];
  kare.append(marka);

  let G = 0, Y = 0, merkez = [0, 0], enUzak = 0, buyut = 1, hedef = [0, 0], boy = [0, 0], kay = [0, 0], ustY = 0, yol = 1;
  let p = -1, istek = 0, sonZaman = 0, sonCizim = 0, D = {}, gl = null, S, o = 1;
  // r: görsel boyutu, t: tabeladaki logonun merkezi ve genişliği, k: stil.css'teki object-position,
  // a, b: arabanın ilk yeri ve park yeri (x, y, genişlik, yükseklik), kol: giriş bariyerinin orta çizgisi, ke: yarı kalınlığı. Hepsi görsel pikseli.
  const YATAY = { r: [2000, 1129], t: [546, 444.5, 163], k: [.2, .4], a: [1022, 698, 588, 235], b: [1746, 682, 688, 275], kol: [938, 809, 1477, 836], ke: 7 };
  const DIKEY = { r: [1080, 1913], t: [218, 1265, 138], k: [.35, .6], a: [505, 1482, 480, 192], b: [1040, 1502, 560, 224], kol: [488, 1575, 862, 1589], ke: 5.5 };

  function olc() {
    G = kare.clientWidth; Y = kare.clientHeight; ustY = sahne.offsetTop; yol = sahne.offsetHeight - Y;
    S = G / Y <= 4 / 5 ? DIKEY : YATAY;
    const [rw, rh] = S.r, [tx, ty, tw] = S.t, [px, py] = S.k;
    o = Math.max(G / rw, Y / rh);
    boy = [rw * o, rh * o]; kay = [(G - boy[0]) * px, (Y - boy[1]) * py];
    merkez = [kay[0] + tx * o, kay[1] + ty * o];
    enUzak = Math.hypot(Math.max(merkez[0], G - merkez[0]), Math.max(merkez[1], Y - merkez[1]));
    buyut = logo.offsetWidth / (tw * o);
    hedef = [logo.offsetLeft + logo.offsetWidth / 2, logo.offsetTop + logo.offsetHeight / 2];
    film.style.transformOrigin = `${merkez[0]}px ${merkez[1]}px`;
    gl?.boyut();
    p = -1; uyan();
  }
  function hesapla() {
    let t1 = sinirla((p - .05) / .23), sur = sinirla((p - .13) / .14), t2 = sinirla((p - .36) / .26), t3 = sinirla((p - .72) / .2);
    if (azHareket.matches) { t1 = sur = +(p > .2); t2 = +(p > .45); t3 = +(p > .75); }
    const e = t3 * t3 * (3 - 2 * t3), b = Math.pow(buyut, e), k = buyut === 1 ? 0 : (b - 1) / (buyut - 1), y = enUzak * .3;
    D = azHareket.matches ? { r1: t1 * (enUzak + y), r2: t2 * (enUzak + y), y, s: 1, x: 0, z: 0, hale: 0 }
      : { r1: t1 * (enUzak + y), r2: t2 * (enUzak + y), y, s: b * (1 + .06 * (1 - sinirla(p / .72))), x: (hedef[0] - merkez[0]) * k, z: (hedef[1] - merkez[1]) * k, hale: t2 > 0 && t2 < 1 ? .42 * (1 - t2) : 0 };
    D.t3 = t3;
    // Araba önce yavaş kalkar, park yerinde yavaşlar; ışık park yerine ulaşınca altındaki kare devralır.
    sur = sur * sur * (3 - 2 * sur);
    D.park = sinirla((sur - .9) / .1); D.ak = S.a.map((x, i) => x + (S.b[i] - x) * sur); D.araba = t1 < 1 || sur < 1;
    if (!gl) {
      araba.style.visibility = D.araba ? 'visible' : 'hidden'; araba.style.opacity = 1 - D.park * sinirla((t1 - .8) / .2);
      araba.style.transform = `translate(${kay[0] + D.ak[0] * o}px,${kay[1] + D.ak[1] * o}px) scale(${D.ak[2] * o / 800})`;
      film.style.transform = `translate(${D.x}px,${D.z}px) scale(${D.s})`;
      for (const [kat, r] of [[kulube, D.r1], [sonra, D.r2]]) {
        kat.style.visibility = r > 0 ? 'visible' : 'hidden';
        kat.style.clipPath = r > 0 && r < enUzak + y ? `circle(${r}px at ${merkez[0]}px ${merkez[1]}px)` : 'none';
      }
    }
    const m = sinirla((t3 - .72) / .26);
    marka.style.opacity = m; marka.style.visibility = m > 0 ? 'visible' : 'hidden';
    const a = String(t3 > .9 ? 4 : t3 > .12 ? 'gecis' : t2 > .55 ? 3 : t1 > .4 ? 2 : 1);
    if (sahne.dataset.asama !== a) sahne.dataset.asama = a;
    ust.classList.toggle('seffaf', t2 < .5);
  }
  function dongu(z) {
    istek = 0;
    const h = sinirla((scrollY - ustY) / yol), gorunur = scrollY < ustY + yol + Y, dt = Math.min(64, z - sonZaman);
    sonZaman = z;
    const once = p, fark = h - p;
    // Parmakla kaydırma zaten yumuşaktır, gecikme eklenmez. Fare tekerleğinin adımları süreye göre yumuşatılır.
    p = p < 0 || dokunmatik || azHareket.matches || !gorunur || Math.abs(fark) < .0005 ? h : p + fark * (1 - Math.exp(-dt / 60));
    if (p !== once) hesapla();
    // Kaydırma yokken bulut ve polen saniyede 30 kareyle sürer, sahne ekrandan çıkınca durur.
    if (gl && gorunur && D.t3 < 1 && (p !== once || z - sonCizim > 32)) { gl.ciz(z); sonCizim = z; }
    if (gorunur && (p !== h || (gl && D.t3 < 1 && !azHareket.matches && !document.hidden))) uyan();
    if (!window.sahneBitti && scrollY > ustY + yol + Y * .45) { window.sahneBitti = true; dispatchEvent(new Event('sahne-bitti')); }
  }
  function uyan() { istek ||= requestAnimationFrame(dongu); }

  /* ---------- WebGL ---------- */
  const POLEN = 26;
  function kur() {
    const c = tuval.getContext('webgl', { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance' });
    if (!c) throw 0;
    const derle = (tur, kod) => { const g = c.createShader(tur); c.shaderSource(g, kod); c.compileShader(g); if (!c.getShaderParameter(g, c.COMPILE_STATUS)) throw c.getShaderInfoLog(g); return g; };
    const izlence = (k, f) => { const g = c.createProgram(); c.attachShader(g, derle(c.VERTEX_SHADER, k)); c.attachShader(g, derle(c.FRAGMENT_SHADER, f)); c.bindAttribLocation(g, 0, 'a'); c.linkProgram(g); if (!c.getProgramParameter(g, c.LINK_STATUS)) throw 0; return g; };
    const ana = izlence('attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}', `precision highp float;
uniform sampler2D k0,k1,k2,ar;uniform vec2 ekran,boy,kay,m,z,R;uniform vec4 ak,kol;uniform float s,r1,r2,y,h,t,d,ke,park,var;
float leke(vec2 q,vec2 c,vec2 g){return 1.-smoothstep(0.,1.,length((q-c)/g));}
void main(){
  vec2 p=vec2(gl_FragCoord.x/d,ekran.y-gl_FragCoord.y/d),q=(p-z-m)/s+m,uv=(q-kay)/boy;
  float u=distance(q,m);
  vec3 c=texture2D(k0,uv).rgb;
  float a=0.;if(r1>0.){a=1.-smoothstep(r1-y,r1,u);c=mix(c,texture2D(k1,uv).rgb,a);}
  vec2 i=uv*R,v=(i-ak.xy)/ak.zw;
  if(var>0.&&v.x>0.&&v.x<1.&&v.y>0.&&v.y<1.){
    vec4 b=texture2D(ar,v)*(1.-a*park);
    float n=(i.x-kol.x)/(kol.z-kol.x);
    b*=1.-a*step(0.,n)*step(n,1.)*(1.-smoothstep(ke-1.,ke+1.,abs(i.y-mix(kol.y,kol.w,n))));
    c=c*(1.-b.a)+b.rgb;
  }
  vec2 e=q/ekran;
  float g=(1.-.8*a)*max(.24*leke(e,vec2(.3+.16*sin(t*.12),.4),vec2(.62,.72)),.2*leke(e,vec2(.8+.14*cos(t*.1),.62),vec2(.55,.7)));
  c=mix(c,vec3(.047,.063,.094),g);
  if(r2>0.){
    c=mix(c,texture2D(k2,uv).rgb,1.-smoothstep(r2-y,r2,u));
    float w=(u-r2*.82)/(r2*.16+1.);
    c=1.-(1.-c)*(1.-vec3(1.,.8,.47)*h*exp(-w*w));
  }
  gl_FragColor=vec4(c,1.);
}`);
    const toz = izlence(`attribute vec3 a;uniform vec2 ekran,m;uniform float t,d,r;varying float o;
void main(){float x=fract(a.x+t*(.006+.012*a.z)+.01*sin(t*.6+a.z*40.)),y=fract(a.y-t*(.003+.006*a.z));vec2 q=vec2(x,y)*ekran;
o=(.4+.3*sin(t*1.1+a.z*30.))*step(distance(q,m),r);gl_Position=vec4(x*2.-1.,1.-y*2.,0.,1.);gl_PointSize=(2.+4.*a.z)*d;}`,
      `precision mediump float;varying float o;void main(){float u=length(gl_PointCoord-.5);gl_FragColor=vec4(1.,.965,.85,1.)*o*(1.-smoothstep(.25,.5,u));}`);
    const yer = (g, l) => Object.fromEntries(l.map(x => [x, c.getUniformLocation(g, x)]));
    const U = yer(ana, ['k0', 'k1', 'k2', 'ar', 'ekran', 'boy', 'kay', 'm', 'z', 'R', 'ak', 'kol', 's', 'r1', 'r2', 'y', 'h', 't', 'd', 'ke', 'park', 'var']), V = yer(toz, ['ekran', 'm', 't', 'd', 'r']);
    const dortgen = c.createBuffer(); c.bindBuffer(c.ARRAY_BUFFER, dortgen); c.bufferData(c.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), c.STATIC_DRAW);
    const tane = c.createBuffer(); c.bindBuffer(c.ARRAY_BUFFER, tane); c.bufferData(c.ARRAY_BUFFER, Float32Array.from({ length: POLEN * 3 }, Math.random), c.STATIC_DRAW);
    c.enableVertexAttribArray(0); c.blendFunc(c.ONE, c.ONE_MINUS_SRC_ALPHA);
    c.useProgram(ana); c.uniform1i(U.k0, 0); c.uniform1i(U.k1, 1); c.uniform1i(U.k2, 2); c.uniform1i(U.ar, 3);
    const doku = [...resimler, araba].map((_, i) => {
      const x = c.createTexture(); c.activeTexture(c.TEXTURE0 + i); c.bindTexture(c.TEXTURE_2D, x);
      for (const [k, v] of [[c.TEXTURE_WRAP_S, c.CLAMP_TO_EDGE], [c.TEXTURE_WRAP_T, c.CLAMP_TO_EDGE], [c.TEXTURE_MIN_FILTER, c.LINEAR], [c.TEXTURE_MAG_FILTER, c.LINEAR]]) c.texParameteri(c.TEXTURE_2D, k, v);
      return x;
    });
    let d = 1, ust = 2;
    return {
      yukle(i) {
        const bicim = i < 3 ? c.RGB : c.RGBA;
        c.pixelStorei(c.UNPACK_PREMULTIPLY_ALPHA_WEBGL, i > 2);
        c.activeTexture(c.TEXTURE0 + i); c.bindTexture(c.TEXTURE_2D, doku[i]); c.texImage2D(c.TEXTURE_2D, 0, bicim, bicim, c.UNSIGNED_BYTE, i < 3 ? resimler[i] : araba); if (c.getError()) throw 0;
      },
      // Ekran kartı gerçekten hızlı mı? Bir kare 8 ms'yi aşıyorsa önce çözünürlük iner, yetmezse tuval bırakılır.
      dene() {
        const olcum = () => { const a = performance.now(); this.ciz(0); c.readPixels(0, 0, 1, 1, c.RGBA, c.UNSIGNED_BYTE, new Uint8Array(4)); return performance.now() - a; };
        const tam = D; D = { ...D, r1: enUzak * .8, r2: enUzak * .5, y: enUzak * .3, s: 1.05, x: 0, z: 0, hale: .3, t3: 0, araba: true };
        for (ust of [2, 1]) { this.boyut(); olcum(); if (Math.min(olcum(), olcum()) < 8) { D = tam; return; } }
        throw 0;
      },
      boyut() { d = Math.min(devicePixelRatio || 1, ust, G > 900 ? 1.5 : 2); tuval.width = G * d; tuval.height = Y * d; c.viewport(0, 0, tuval.width, tuval.height); },
      ciz(z) {
        const t = azHareket.matches ? 0 : z / 1000;
        c.useProgram(ana); c.bindBuffer(c.ARRAY_BUFFER, dortgen); c.vertexAttribPointer(0, 2, c.FLOAT, false, 0, 0);
        c.uniform2f(U.ekran, G, Y); c.uniform2f(U.boy, ...boy); c.uniform2f(U.kay, ...kay); c.uniform2f(U.m, ...merkez); c.uniform2f(U.z, D.x, D.z);
        c.uniform1f(U.s, D.s); c.uniform1f(U.r1, D.r1); c.uniform1f(U.r2, D.r2); c.uniform1f(U.y, D.y); c.uniform1f(U.h, D.hale); c.uniform1f(U.t, t); c.uniform1f(U.d, d);
        c.uniform2f(U.R, ...S.r); c.uniform4f(U.ak, ...D.ak); c.uniform4f(U.kol, ...S.kol); c.uniform1f(U.ke, S.ke); c.uniform1f(U.park, D.park); c.uniform1f(U.var, +D.araba);
        c.drawArrays(c.TRIANGLES, 0, 3);
        if (D.r2 > 0 && D.t3 < .3 && !azHareket.matches) {
          c.useProgram(toz); c.enable(c.BLEND); c.bindBuffer(c.ARRAY_BUFFER, tane); c.vertexAttribPointer(0, 3, c.FLOAT, false, 0, 0);
          c.uniform2f(V.ekran, G, Y); c.uniform2f(V.m, ...merkez); c.uniform1f(V.t, t); c.uniform1f(V.d, d); c.uniform1f(V.r, D.r2 * .8);
          c.drawArrays(c.POINTS, 0, POLEN); c.disable(c.BLEND);
        }
      }
    };
  }
  const nefes = () => new Promise(r => setTimeout(r));
  function birak() { gl = null; tuval.remove(); film.classList.remove('gl'); p = -1; uyan(); }
  async function basla() {
    try {
      const yeni = kur();
      const doldur = async () => { for (let i = 0; i < 3; i++) { await resimler[i].decode(); yeni.yukle(i); await nefes(); } };
      await doldur(); await araba.decode(); yeni.yukle(3);
      yeni.dene(); gl = yeni; film.classList.add('gl'); film.style.transform = ''; p = -1; uyan();
      // Telefon yan çevrilince diğer ölçüdeki kareler yüklenir.
      let bekle = 0;
      for (const r of resimler) r.addEventListener('load', () => { clearTimeout(bekle); bekle = setTimeout(() => doldur().then(() => { p = -1; uyan(); }, birak), 60); });
      tuval.addEventListener('webglcontextlost', birak);
    } catch (e) { birak(); }
  }

  addEventListener('scroll', uyan, { passive: true });
  document.addEventListener('visibilitychange', uyan);
  new ResizeObserver(olc).observe(kare);
  logo.complete || logo.addEventListener('load', olc);
  olc();
  basla();
}
