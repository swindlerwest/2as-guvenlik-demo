/* 2AS Güvenlik: açılış sahnesi, zil paneli ve teklif mesajı */
{
  'use strict';
  const $ = (s, k = document) => k.querySelector(s);
  const sinirla = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const azHareket = matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- Açılış sahnesi ----------
     Güven kulübeden yayılır: her yeni kare, tabelanın bulunduğu noktadan büyüyen bir daireyle açılır. */
  const sahne = $('#sahne'), kare = $('.kare'), film = $('.film');
  const kulube = $('.kat-kulube'), sonra = $('.kat-sonra'), hizli = $('.hizli');
  let genis = 0, yuksek = 0, merkez = [0, 0], enUzak = 0, bekliyor = false;

  function olc() {
    genis = kare.clientWidth; yuksek = kare.clientHeight;
    const dikey = genis / yuksek <= 4 / 5;
    const [rw, rh] = dikey ? [1080, 1913] : [2000, 1129];
    const [tx, ty] = dikey ? [246, 1160] : [530, 600]; // görseldeki tabela
    const [px, py] = dikey ? [.35, .6] : [.5, .38];    // stil.css'teki object-position ile aynı
    const o = Math.max(genis / rw, yuksek / rh);
    merkez = [(genis - rw * o) * px + tx * o, (yuksek - rh * o) * py + ty * o];
    enUzak = Math.hypot(Math.max(merkez[0], genis - merkez[0]), Math.max(merkez[1], yuksek - merkez[1]));
    ciz();
  }
  function ac(kat, t) {
    kat.style.visibility = t > 0 ? 'visible' : 'hidden';
    let m = 'none';
    if (t > 0 && t < 1) {
      const yumusak = enUzak * .3, r = t * (enUzak + yumusak);
      m = `radial-gradient(circle at ${merkez[0]}px ${merkez[1]}px,#000 ${Math.max(0, r - yumusak)}px,transparent ${r}px)`;
    }
    kat.style.webkitMaskImage = kat.style.maskImage = m;
  }
  function ciz() {
    bekliyor = false;
    const yol = sahne.offsetHeight - yuksek, p = sinirla((scrollY - sahne.offsetTop) / yol);
    let t1 = sinirla((p - .1) / .28), t2 = sinirla((p - .5) / .34);
    if (azHareket.matches) { t1 = p > .25 ? 1 : 0; t2 = p > .6 ? 1 : 0; }
    else film.style.transform = `scale(${1.05 - .05 * p})`;
    film.style.transformOrigin = `${merkez[0]}px ${merkez[1]}px`;
    ac(kulube, t1); ac(sonra, t2);
    sahne.dataset.asama = t2 > .62 ? 3 : t1 > .4 ? 2 : 1;
    const gecti = scrollY > sahne.offsetTop + yol + yuksek * .45;
    hizli.classList.toggle('gorun', gecti);
    if (gecti && !window.sahneBitti) { window.sahneBitti = true; dispatchEvent(new Event('sahne-bitti')); }
  }
  addEventListener('scroll', () => { if (!bekliyor) { bekliyor = true; requestAnimationFrame(ciz); } }, { passive: true });
  new ResizeObserver(olc).observe(kare);
  olc();

  /* ---------- Menü ---------- */
  const menu = $('#menu'), menuAc = $('.menu-ac');
  const menuDurum = a => { menu.classList.toggle('acik', a); menuAc.setAttribute('aria-expanded', a); menuAc.textContent = a ? 'Kapat' : 'Menü'; };
  menuAc.addEventListener('click', () => menuDurum(menuAc.getAttribute('aria-expanded') !== 'true'));
  menu.addEventListener('click', e => { if (e.target.closest('a')) menuDurum(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('acik')) { menuDurum(false); menuAc.focus(); } });

  /* ---------- Referanslar ----------
     Kaynak: 2asguvenlik.com, 29.12.2026. Tekrar eden iki kayıt birleştirildi. */
  const REFERANS = {
    'Sincan': [['Vega Otonomi', 'Sincan'], ['Şehriyaren', 'Törekent'], ['Enes Paşa Konutları', 'Törekent'], ['Üçgen Evleri Sitesi', 'Törekent'], ['Atlantis Bahçem Konutları', 'Törekent'], ['Çınarkent Sitesi', 'Yenikent']],
    'Sincan OSB': [['Alprof Alüminyum Fabrikası', 'Sincan OSB'], ['Köksal Mobilya', 'Sincan OSB'], ['Ermaksan Dişli', 'Sincan OSB'], ['Deep Tech Savunma', 'Sincan OSB']],
    'Eryaman ve Etimesgut': [['Fırat Life', 'Eryaman'], ['Bordo Life', 'Eryaman'], ['Doğa Kent', 'Eryaman'], ['Ay Yıldız Sitesi', 'Eryaman'], ['Kaşmir Yonca Sitesi', 'Eryaman'], ['Botanik Life', 'Bağlıca']],
    'Batıkent': [['Atlantis City Konutları', 'Batıkent'], ['Akkent 2 Sitesi', 'Batıkent'], ['ALC Plaza', 'Batıkent'], ['Zirve Life 1 Sitesi', 'Batıkent']],
    'Yaşamkent': [['Cristal Tower', 'Yaşamkent'], ['Barış Sitesi', 'Yaşamkent'], ['Ametist Life', 'Yaşamkent'], ['Yeni Atabilge Sitesi', 'Yaşamkent'], ['Kozz Ankara Sitesi', 'Yaşamkent']],
    'Beytepe ve İncek': [['Acar Beytepe Evleri', 'Beytepe'], ['Gökdemir Villaları', 'Beytepe'], ['Enpark Sitesi', 'Beytepe'], ['İncek Nuans Villaları', 'İncek']],
    'Kahramankazan': [['Yayla Kazan Merkez Fabrika', 'Saray, Kahramankazan'], ['Aksan Sanayi Sitesi', 'Saray, Kahramankazan']],
    'Diğer': [['Aksoy Vip Konutları', 'Pursaklar'], ['Sevgi Anaokulu', 'Etlik'], ['Yıldız Sanayi Sitesi', 'Yenimahalle'], ['Ümit Kent Sitesi', 'Çankaya'], ['Trend Life İş ve Yaşam Merkezi', 'Ankara'], ['Arnova Göksu Sitesi', 'Ankara'], ['İstanbul Expres', 'Ankara']]
  };
  const ziller = $('.ziller'), bolgeler = $('.bolgeler'), ekranAd = $('#ekran-ad'), ekranYer = $('#ekran-yer');
  const toplam = Object.values(REFERANS).flat().length;
  const ekran = (a, b) => { ekranAd.textContent = a; ekranYer.textContent = b; };
  function dugme(metin, tikla) {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = metin; b.addEventListener('click', () => tikla(b));
    return b;
  }
  function bolgeSec(ad, b) {
    for (const x of bolgeler.children) x.setAttribute('aria-pressed', x === b);
    const liste = ad ? REFERANS[ad] : Object.values(REFERANS).flat();
    ziller.replaceChildren(...liste.map(([isim, yer]) => {
      const li = document.createElement('li');
      li.append(dugme(isim, z => { $('.basili', ziller)?.classList.remove('basili'); z.classList.add('basili'); ekran(isim, yer); }));
      return li;
    }));
    ekran(ad || '2AS Güvenlik', `${liste.length} referans${ad ? '' : ', Ankara'}`);
  }
  const tumu = dugme(`Tümü`, b => bolgeSec('', b));
  bolgeler.append(tumu, ...Object.keys(REFERANS).map(ad => dugme(ad, b => bolgeSec(ad, b))));
  bolgeSec('', tumu);
  console.assert(toplam === 38, 'Referans sayısı metindeki 38 ile uyuşmuyor');

  /* ---------- Teklif ---------- */
  const form = $('#teklif-formu'), hazir = $('#hazir'), wa = $('#wa');
  document.addEventListener('click', e => {
    const a = e.target.closest('a[data-tur]');
    if (a) { form.tur.value = a.dataset.tur; form.tur.dispatchEvent(new Event('change', { bubbles: true })); }
  });
  form.addEventListener('submit', e => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(form)), not = d.not.trim();
    const mesaj = `Merhaba, web sitenizden yazıyorum. Teklif almak istiyorum.\n\nKorunacak yer: ${d.tur}\nİlçe veya semt: ${d.yer.trim()}\nSaatler: ${d.saat}\nAdım: ${d.ad.trim()}${not ? `\nNot: ${not}` : ''}`;
    wa.href = 'https://wa.me/905332496306?text=' + encodeURIComponent(mesaj);
    $('.onizleme').textContent = mesaj;
    hazir.hidden = false;
    $('#teklif').classList.add('acik');
    window.fiupOlcum?.formBasarili('teklif formu');
    window.open(wa.href, '_blank', 'noopener');
    hazir.scrollIntoView({ block: 'nearest' });
  });
}
