/* Ana sayfa açılış sahnesi: güven kulübeden yayılır.
   İki yol var:
   1. Hafif yol (telefon, tablet, az hareket isteyenler ve ekran kartı yavaş bilgisayarlar): kaydırma yalnızca aşamayı
      seçer, geçişleri stil.css'teki opacity ve transform geçişleri yapar. Kaydırırken kare kare çizim yoktur, bu yüzden
      Safari takılmaz. Tabeladaki net logo filmin içindedir, kamerayla birlikte büyür.
   2. Fareli bilgisayar: üç kare tek bir WebGL tuvalinde birleşir, ışık kaydırdıkça tabeladan büyür. */
{
  'use strict';
  const $ = s => document.querySelector(s), sinirla = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const hafif = matchMedia('(pointer: coarse), (max-width: 900px), (prefers-reduced-motion: reduce)').matches;
  const sahne = $('#sahne'), kare = $('.kare'), film = $('.film'), marka = $('.marka'), logo = $('.marka img'), ust = $('.ust'), tuval = $('.tuval'), perde = $('.perde');
  const resimler = [...document.querySelectorAll('.kat img')];
  kare.append(marka); film.insertBefore(perde, $('.net'));

  let G = 0, Y = 0, merkez = [0, 0], enUzak = 0, buyut = 1, hedef = [0, 0], boy = [0, 0], kay = [0, 0], ustY = 0, yol = 1, tabela = [], duz = [];
  let p = -1, istek = 0, sonZaman = 0, sonCizim = 0, asama = 1, D = {}, gl = null, S, o = 1;
  // r: görsel boyutu, q: logo.svg'nin dört köşesinin tabelada düştüğü yer (sol üst, sağ üst, sağ alt, sol alt; görsel pikseli).
  const YATAY = { r: [2000, 1129], q: [463.8, 423, 624.1, 409.1, 622.9, 467.4, 463.6, 479.2] };
  const DIKEY = { r: [1080, 1913], q: [142.4, 1076.9, 279.8, 1069.8, 276.4, 1117, 143.1, 1122.5] };

  function olc() {
    G = kare.clientWidth; Y = kare.clientHeight; ustY = sahne.offsetTop; yol = sahne.offsetHeight - Y;
    S = G / Y <= 4 / 5 ? DIKEY : YATAY;
    const [rw, rh] = S.r, q = S.q, tx = (q[0] + q[2] + q[4] + q[6]) / 4, ty = (q[1] + q[3] + q[5] + q[7]) / 4, tw = Math.hypot(q[2] + q[4] - q[0] - q[6], q[3] + q[5] - q[1] - q[7]) / 2;
    const [px, py] = getComputedStyle(resimler[0]).objectPosition.split(' ').map(x => parseFloat(x) / 100);
    o = Math.max(G / rw, Y / rh);
    boy = [rw * o, rh * o]; kay = [(G - boy[0]) * px, (Y - boy[1]) * py];
    merkez = [kay[0] + tx * o, kay[1] + ty * o];
    enUzak = Math.hypot(Math.max(merkez[0], G - merkez[0]), Math.max(merkez[1], Y - merkez[1]));
    buyut = logo.offsetWidth / (tw * o);
    hedef = [logo.offsetLeft + logo.offsetWidth / 2, logo.offsetTop + logo.offsetHeight / 2];
    tabela = q.map((v, i) => kay[i % 2] + v * o);
    const yx = tw * o / 2, yy = yx * logo.offsetHeight / logo.offsetWidth;
    duz = [-yx, -yy, yx, -yy, yx, yy, -yx, yy].map((v, i) => merkez[i % 2] + v);
    // Hafif yolun ölçüleri: --son kameranın tabelaya girdiği yer, --tabela ve --duz logonun ilk ve son duruşu (stil.css)
    const w = logo.offsetWidth, y = logo.offsetHeight, yaz = (ad, x) => film.style.setProperty(ad, x);
    yaz('--mx', merkez[0] + 'px'); yaz('--my', merkez[1] + 'px'); yaz('--lw', w + 'px'); yaz('--lh', y + 'px');
    yaz('--son', `translate(${hedef[0] - merkez[0]}px,${hedef[1] - merkez[1]}px) scale(${buyut})`);
    yaz('--tabela', oturt(tabela, w, y)); yaz('--duz', oturt(duz, w, y));
    gl?.boyut();
    p = -1; uyan();
  }
  // Logoyu (sol üst köşesi 0,0) verilen dört köşeye oturtan perspektif dönüşümü
  function oturt([a, b, c, d, e, f, g, h], w = logo.offsetWidth, y = logo.offsetHeight) {
    const m = c - e, n = d - f, r = g - e, s = h - f, u = a - c + e - g, v = b - d + f - h, det = m * s - r * n;
    const i = (u * s - r * v) / det, j = (m * v - u * n) / det;
    return `matrix3d(${[(c - a + i * c) / w, (d - b + i * d) / w, 0, i / w, (g - a + j * g) / y, (h - b + j * h) / y, 0, j / y, 0, 0, 1, 0, a, b, 0, 1].map(x => +x.toFixed(7))})`;
  }
  function gec(a) {
    const n = +a || 3;
    sahne.classList.toggle('ileri', n > asama); asama = n;
    sahne.dataset.asama = a;
  }
  function hesapla() {
    const t1 = sinirla((p - .05) / .25), t2 = sinirla((p - .36) / .26), t3 = sinirla((p - .7) / .23);
    const e = t3 * t3 * (3 - 2 * t3), b = Math.pow(buyut, e), k = buyut === 1 ? 0 : (b - 1) / (buyut - 1), y = enUzak * .3;
    D = { r1: t1 * (enUzak + y), r2: t2 * (enUzak + y), y, s: b * (1 + .06 * (1 - sinirla(p / .72))), x: (hedef[0] - merkez[0]) * k, z: (hedef[1] - merkez[1]) * k, hale: t2 > 0 && t2 < 1 ? .42 * (1 - t2) : 0, t3 };
    // Tabeladaki logonun üstüne aynı yerde, aynı açıyla net logo gelir ve kamerayla büyür; duvar koyu perdenin altında kaybolur.
    D.perde = sinirla((t3 - .3) / .4);
    logo.style.opacity = sinirla(t3 / .22);
    if (t3 === 1) logo.style.transform = 'none';
    else {
      const f = sinirla((e - .35) / .65), L = logo.offsetLeft, U = logo.offsetTop;
      logo.style.transform = oturt(tabela.map((v, i) => { const j = i % 2; return (v + (duz[i] - v) * f - merkez[j]) * D.s + merkez[j] + (j ? D.z - U : D.x - L); }));
    }
    perde.style.opacity = D.perde; perde.style.visibility = marka.style.visibility = t3 > 0 ? 'visible' : 'hidden';
    const a = String(t3 > .9 ? 4 : t3 > .12 ? 'gecis' : t2 > .55 ? 3 : t1 > .4 ? 2 : 1);
    if (sahne.dataset.asama !== a) gec(a);
    ust.classList.toggle('seffaf', t2 < .5);
  }
  function dongu(z) {
    istek = 0;
    const s = scrollY, h = sinirla((s - ustY) / yol), gorunur = s < ustY + yol + Y;
    if (!window.sahneBitti && s > ustY + yol + Y * .45) { window.sahneBitti = true; dispatchEvent(new Event('sahne-bitti')); }
    if (!gl) {
      const a = h < .2 ? 1 : h < .47 ? 2 : h < .74 ? 3 : 4;
      if (sahne.dataset.asama !== String(a)) { gec(a); ust.classList.toggle('seffaf', a < 3); }
      return;
    }
    const dt = Math.min(64, z - sonZaman), once = p, fark = h - p;
    sonZaman = z;
    // Fare tekerleğinin adımları süreye göre yumuşatılır.
    p = p < 0 || !gorunur || Math.abs(fark) < .0005 ? h : p + fark * (1 - Math.exp(-dt / 60));
    if (p !== once) hesapla();
    // Kaydırma yokken bulut ve polen saniyede 30 kareyle sürer, sahne ekrandan çıkınca durur.
    if (gorunur && D.perde < 1 && (p !== once || z - sonCizim > 32)) { gl.ciz(z); sonCizim = z; }
    if (gorunur && (p !== h || (D.perde < 1 && !document.hidden))) uyan();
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
uniform sampler2D k0,k1,k2;uniform vec2 ekran,boy,kay,m,z;uniform float s,r1,r2,y,h,t,d;
float leke(vec2 q,vec2 c,vec2 g){return 1.-smoothstep(0.,1.,length((q-c)/g));}
void main(){
  vec2 p=vec2(gl_FragCoord.x/d,ekran.y-gl_FragCoord.y/d),q=(p-z-m)/s+m,uv=(q-kay)/boy;
  float u=distance(q,m);
  vec3 c=texture2D(k0,uv).rgb;
  float a=0.;if(r1>0.){a=1.-smoothstep(r1-y,r1,u);c=mix(c,texture2D(k1,uv).rgb,a);}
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
    const U = yer(ana, ['k0', 'k1', 'k2', 'ekran', 'boy', 'kay', 'm', 'z', 's', 'r1', 'r2', 'y', 'h', 't', 'd']), V = yer(toz, ['ekran', 'm', 't', 'd', 'r']);
    const dortgen = c.createBuffer(); c.bindBuffer(c.ARRAY_BUFFER, dortgen); c.bufferData(c.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), c.STATIC_DRAW);
    const tane = c.createBuffer(); c.bindBuffer(c.ARRAY_BUFFER, tane); c.bufferData(c.ARRAY_BUFFER, Float32Array.from({ length: POLEN * 3 }, Math.random), c.STATIC_DRAW);
    c.enableVertexAttribArray(0); c.blendFunc(c.ONE, c.ONE_MINUS_SRC_ALPHA);
    c.useProgram(ana); c.uniform1i(U.k0, 0); c.uniform1i(U.k1, 1); c.uniform1i(U.k2, 2);
    const doku = resimler.map((_, i) => {
      const x = c.createTexture(); c.activeTexture(c.TEXTURE0 + i); c.bindTexture(c.TEXTURE_2D, x);
      for (const [k, v] of [[c.TEXTURE_WRAP_S, c.CLAMP_TO_EDGE], [c.TEXTURE_WRAP_T, c.CLAMP_TO_EDGE], [c.TEXTURE_MIN_FILTER, c.LINEAR], [c.TEXTURE_MAG_FILTER, c.LINEAR]]) c.texParameteri(c.TEXTURE_2D, k, v);
      return x;
    });
    let d = 1, ust = 2;
    return {
      yukle(i) { c.activeTexture(c.TEXTURE0 + i); c.bindTexture(c.TEXTURE_2D, doku[i]); c.texImage2D(c.TEXTURE_2D, 0, c.RGB, c.RGB, c.UNSIGNED_BYTE, resimler[i]); if (c.getError()) throw 0; },
      // Ekran kartı gerçekten hızlı mı? Bir kare 8 ms'yi aşıyorsa önce çözünürlük iner, yetmezse tuval bırakılır.
      dene() {
        const olcum = () => { const a = performance.now(); this.ciz(0); c.readPixels(0, 0, 1, 1, c.RGBA, c.UNSIGNED_BYTE, new Uint8Array(4)); return performance.now() - a; };
        const tam = D; D = { ...D, r1: enUzak * .8, r2: enUzak * .5, y: enUzak * .3, s: 1.05, x: 0, z: 0, hale: .3, t3: 0 };
        for (ust of [2, 1]) { this.boyut(); olcum(); if (Math.min(olcum(), olcum()) < 8) { D = tam; return; } }
        throw 0;
      },
      boyut() { d = Math.min(devicePixelRatio || 1, ust, G > 900 ? 1.5 : 2); tuval.width = G * d; tuval.height = Y * d; c.viewport(0, 0, tuval.width, tuval.height); },
      ciz(z) {
        const t = z / 1000;
        c.useProgram(ana); c.bindBuffer(c.ARRAY_BUFFER, dortgen); c.vertexAttribPointer(0, 2, c.FLOAT, false, 0, 0);
        c.uniform2f(U.ekran, G, Y); c.uniform2f(U.boy, ...boy); c.uniform2f(U.kay, ...kay); c.uniform2f(U.m, ...merkez); c.uniform2f(U.z, D.x, D.z);
        c.uniform1f(U.s, D.s); c.uniform1f(U.r1, D.r1); c.uniform1f(U.r2, D.r2); c.uniform1f(U.y, D.y); c.uniform1f(U.h, D.hale); c.uniform1f(U.t, t); c.uniform1f(U.d, d);
        c.drawArrays(c.TRIANGLES, 0, 3);
        if (D.r2 > 0 && D.t3 < .3) {
          c.useProgram(toz); c.enable(c.BLEND); c.bindBuffer(c.ARRAY_BUFFER, tane); c.vertexAttribPointer(0, 3, c.FLOAT, false, 0, 0);
          c.uniform2f(V.ekran, G, Y); c.uniform2f(V.m, ...merkez); c.uniform1f(V.t, t); c.uniform1f(V.d, d); c.uniform1f(V.r, D.r2 * .8);
          c.drawArrays(c.POINTS, 0, POLEN); c.disable(c.BLEND);
        }
      }
    };
  }
  const nefes = () => new Promise(r => setTimeout(r));
  function birak() {
    gl = null; tuval.remove(); sahne.classList.remove('gl'); film.insertBefore(perde, $('.net'));
    for (const e of [logo, perde, marka]) e.style.cssText = '';
    uyan();
  }
  async function basla() {
    try {
      const yeni = kur();
      const doldur = async () => { for (let i = 0; i < 3; i++) { await resimler[i].decode(); yeni.yukle(i); await nefes(); } };
      await doldur();
      yeni.dene(); gl = yeni; kare.insertBefore(perde, marka); sahne.classList.add('gl'); p = -1; uyan();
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
  if (hafif) {
    tuval.remove();
    // Kareler sırayla ve arka planda çözülür, geçiş ancak kare hazırsa görünür.
    (async () => { for (const r of resimler) { try { await r.decode(); } catch { } r.closest('.kat').classList.add('cozuldu'); } })();
  } else { for (const r of resimler) r.closest('.kat').classList.add('cozuldu'); basla(); }
}
