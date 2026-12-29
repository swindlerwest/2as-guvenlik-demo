/* Ana sayfa açılış sahnesi: güven kulübeden yayılır.
   Her yeni kare tabeladan büyüyen bir daireyle açılır, sonunda kamera tabelaya girer. */
{
  'use strict';
  const $ = s => document.querySelector(s), sinirla = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const yumusat = t => t * t * (3 - 2 * t), azHareket = matchMedia('(prefers-reduced-motion: reduce)');
  const sahne = $('#sahne'), kare = $('.kare'), film = $('.film'), marka = $('.marka'), logo = $('.marka img'), ust = $('.ust');
  const kulube = $('.kat-kulube'), sonra = $('.kat-sonra'), hale = $('.hale'), polen = $('.polen'), firca = polen.getContext('2d');
  kare.append(marka);

  let G = 0, Y = 0, merkez = [0, 0], enUzak = 0, buyut = 1, hedef = [0, 0], p = -1, istek = 0, tane = [], isik = 0;

  function olc() {
    G = kare.clientWidth; Y = kare.clientHeight;
    const dikey = G / Y <= 4 / 5;
    // Görsel boyutu, tabeladaki logonun merkezi ve genişliği, stil.css'teki object-position
    const [rw, rh, tx, ty, tw, px, py] = dikey ? [1080, 1913, 247, 1154, 89, .35, .6] : [2000, 1129, 528.5, 598.5, 125, .5, .38];
    const o = Math.max(G / rw, Y / rh);
    merkez = [(G - rw * o) * px + tx * o, (Y - rh * o) * py + ty * o];
    enUzak = Math.hypot(Math.max(merkez[0], G - merkez[0]), Math.max(merkez[1], Y - merkez[1]));
    buyut = logo.offsetWidth / (tw * o);
    hedef = [logo.offsetLeft + logo.offsetWidth / 2, logo.offsetTop + logo.offsetHeight / 2];
    film.style.transformOrigin = `${merkez[0]}px ${merkez[1]}px`;
    const d = Math.min(devicePixelRatio || 1, 2);
    polen.width = G * d; polen.height = Y * d; firca.setTransform(d, 0, 0, d, 0, 0);
    tane = Array.from({ length: Math.round(sinirla(G / 26, 18, 54)) }, () => ({ x: Math.random() * G, y: Math.random() * Y, r: .8 + Math.random() * 2, h: .12 + Math.random() * .4, f: Math.random() * 7 }));
    p = -1; uyan();
  }
  function ac(kat, t) {
    const yumusak = enUzak * .3, r = t * (enUzak + yumusak);
    kat.style.visibility = t > 0 ? 'visible' : 'hidden';
    kat.style.webkitMaskImage = kat.style.maskImage = t > 0 && t < 1 ? `radial-gradient(circle at ${merkez[0]}px ${merkez[1]}px,#000 ${Math.max(0, r - yumusak)}px,transparent ${r}px)` : 'none';
    return r;
  }
  function ciz() {
    let t1 = sinirla((p - .08) / .18), t2 = sinirla((p - .36) / .24), t3 = sinirla((p - .72) / .18);
    if (azHareket.matches) { t1 = +(p > .2); t2 = +(p > .45); t3 = +(p > .75); }
    ac(kulube, t1);
    const r = ac(sonra, t2);
    hale.style.background = t2 > 0 && t2 < 1 ? `radial-gradient(circle at ${merkez[0]}px ${merkez[1]}px,transparent ${r * .55}px,rgba(255,205,120,${.42 * (1 - t2)}) ${r * .82}px,transparent ${r}px)` : 'none';
    isik = t3 > .3 ? 0 : t2 * r;
    const e = yumusat(t3), s = Math.pow(buyut, e) * (1 + .06 * (1 - sinirla(p / .72))), k = buyut === 1 ? 0 : (Math.pow(buyut, e) - 1) / (buyut - 1);
    film.style.transform = azHareket.matches ? 'none' : `translate(${(hedef[0] - merkez[0]) * k}px,${(hedef[1] - merkez[1]) * k}px) scale(${s})`;
    const m = sinirla((t3 - .72) / .26);
    marka.style.opacity = m; marka.style.visibility = m > 0 ? 'visible' : 'hidden';
    sahne.dataset.asama = t3 > .9 ? 4 : t3 > .12 ? 'gecis' : t2 > .55 ? 3 : t1 > .4 ? 2 : 1;
    ust.classList.toggle('seffaf', t2 < .5 && scrollY < sahne.offsetTop + sahne.offsetHeight - Y);
  }
  function polenCiz(z) {
    firca.clearRect(0, 0, G, Y);
    if (!isik) return;
    for (const a of tane) {
      a.x += a.h + Math.sin(z / 1700 + a.f) * .25; a.y -= a.h * .32;
      if (a.x > G + 4) a.x = -4;
      if (a.y < -4) a.y = Y + 4;
      if (Math.hypot(a.x - merkez[0], a.y - merkez[1]) > isik * .8) continue;
      firca.globalAlpha = .35 + .3 * Math.sin(z / 900 + a.f);
      firca.fillStyle = '#fff6d8'; firca.beginPath(); firca.arc(a.x, a.y, a.r, 0, 7); firca.fill();
    }
  }
  function dongu(z) {
    istek = 0;
    const h = sinirla((scrollY - sahne.offsetTop) / (sahne.offsetHeight - Y)), gorunur = scrollY < sahne.offsetTop + sahne.offsetHeight;
    const fark = h - p, once = p;
    p = p < 0 || azHareket.matches || Math.abs(fark) < .0004 || !gorunur ? h : p + fark * .16;
    if (p !== once) ciz();
    if (!azHareket.matches) polenCiz(z);
    if (gorunur && (p !== h || (isik && !azHareket.matches && !document.hidden))) uyan();
    if (!window.sahneBitti && scrollY > sahne.offsetTop + sahne.offsetHeight - Y * .55) { window.sahneBitti = true; dispatchEvent(new Event('sahne-bitti')); }
  }
  function uyan() { istek ||= requestAnimationFrame(dongu); }
  addEventListener('scroll', uyan, { passive: true });
  document.addEventListener('visibilitychange', uyan);
  new ResizeObserver(olc).observe(kare);
  logo.complete || logo.addEventListener('load', olc);
}
