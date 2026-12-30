/* 2AS Güvenlik: menü, vitrin, gece turu, güvenlik testi, referanslar ve formlar */
{
  'use strict';
  const $ = (s, k = document) => k.querySelector(s), $$ = (s, k = document) => [...k.querySelectorAll(s)];
  const sinirla = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const dokunmatik = matchMedia('(pointer: coarse)').matches;
  // Hafif yol: telefonda kaydırma yalnızca adımı seçer, hareketi stil.css'teki geçişler yapar. Kaydırırken kare kare çizim yoktur.
  const hafif = matchMedia('(pointer: coarse), (max-width: 900px), (prefers-reduced-motion: reduce)').matches;
  const WA = 'https://wa.me/905332496306?text=';
  const yap = (ad, metin, sinif) => { const e = document.createElement(ad); if (metin) e.textContent = metin; if (sinif) e.className = sinif; return e; };
  const dugme = (metin, tikla, sinif) => { const b = yap('button', metin, sinif); b.type = 'button'; b.addEventListener('click', () => tikla(b)); return b; };

  /* ---------- Menü ---------- */
  const menu = $('#menu'), menuAc = $('.menu-ac'), hizmetAc = $('.ac-hizmet');
  const hizmetler = a => { hizmetAc.setAttribute('aria-expanded', a); hizmetAc.parentElement.classList.toggle('acik', a); };
  const menuDurum = a => {
    menu.classList.toggle('acik', a); document.documentElement.classList.toggle('menu-acik', a);
    menuAc.setAttribute('aria-expanded', a); menuAc.textContent = a ? 'Kapat' : 'Menü';
    if (!a) hizmetler(false);
  };
  menuAc.addEventListener('click', () => menuDurum(!menu.classList.contains('acik')));
  hizmetAc.addEventListener('click', () => hizmetler(hizmetAc.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('click', e => {
    if (e.target.closest('#menu a')) menuDurum(false);
    else if (!e.target.closest('.ust')) hizmetler(false);
  });
  menu.addEventListener('focusout', e => { if (e.relatedTarget && !menu.contains(e.relatedTarget) && !menu.classList.contains('acik')) hizmetler(false); });
  addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (menu.classList.contains('acik')) { menuDurum(false); menuAc.focus(); }
    else if (hizmetAc.getAttribute('aria-expanded') === 'true') { hizmetler(false); hizmetAc.focus(); }
  });
  matchMedia('(min-width:1241px)').addEventListener('change', () => menuDurum(false));

  /* ---------- iPhone üst menüsü ----------
     Safari 26'da adres çubuğu açılırken sabit öğeler yaklaşık 24 piksel yukarıda kalıyor (WebKit 297779).
     Kayma visualViewport.offsetTop ile görülür, menü o kadar aşağı alınır. Klavye açıkken ve yakınlaştırmada dokunulmaz. */
  const vv = window.visualViewport, ust = $('.ust');
  if (vv && dokunmatik) {
    let kay = 0, bekle = 0;
    const bak = () => {
      const y = vv.scale > 1.01 || document.activeElement?.matches('input,select,textarea') ? 0 : sinirla(Math.round(vv.offsetTop), 0, 60);
      if (y !== kay) { kay = y; ust.style.top = y + 'px'; ust.style.setProperty('--kay', y + 'px'); }
    };
    // Kaydırma sürerken ölçüm yapılmaz, durunca bakılır.
    const sonra = () => { clearTimeout(bekle); bekle = setTimeout(bak, 140); };
    vv.addEventListener('scroll', sonra); vv.addEventListener('resize', sonra); addEventListener('scroll', sonra, { passive: true });
  }

  /* ---------- Görseller ----------
     Telefonda sıradaki fotoğraflar ekrana gelmeden iner ve arka planda çözülür, kaydırma onları beklemez. */
  if (hafif) {
    const g = new IntersectionObserver(l => { for (const { isIntersecting: a, target: r } of l) if (a) { g.unobserve(r); r.loading = 'eager'; r.decode().catch(() => { }); } }, { rootMargin: '150% 0px' });
    for (const r of $$('main img[loading=lazy]')) g.observe(r);
  }
  for (const r of $$('.rehber')) r.addEventListener('scroll', () => r.nextElementSibling.style.setProperty('--k', 300 * r.scrollLeft / (r.scrollWidth - r.clientWidth || 1) + '%'), { passive: true });

  /* ---------- Telefon alt çubuğu ---------- */
  const hizli = $('.hizli'), sahne = $('#sahne');
  let esik = 0, hizliAcik = false;
  const hizliBak = () => { const a = scrollY > esik; if (a !== hizliAcik) hizli.classList.toggle('gorun', hizliAcik = a); };
  new ResizeObserver(() => { esik = sahne ? sahne.offsetHeight - innerHeight * .55 : innerHeight * .4; hizliBak(); }).observe(document.body);
  addEventListener('scroll', hizliBak, { passive: true });

  /* ---------- Ofis açık mı (Google İşletme Profili saatleri) ---------- */
  {
    const [gun, saat] = (() => {
      const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Istanbul', weekday: 'short', hour: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map(x => [x.type, x.value]));
      return [['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday), +p.hour];
    })();
    const acik = gun > 0 && saat >= 9 && saat < 18;
    const ne = acik ? 'Ofis şu an açık, 18.00’e kadar' : 'Ofis kapalı, ' + (gun > 0 && saat < 9 ? 'bugün' : gun === 6 ? 'pazartesi' : 'yarın') + ' 09.00’da açılır';
    for (const d of $$('[data-durum]')) { d.textContent = ne; d.classList.toggle('acik', acik); }
  }

  /* ---------- Hizmet vitrini ---------- */
  {
    const liste = $$('.vitrin li'), resim = $$('.vitrin .resim img');
    let su = 0;
    const sec = i => {
      if (i === su) return;
      liste.forEach((l, j) => l.classList.toggle('secili', i === j));
      resim.forEach((r, j) => { r.classList.toggle('onceki', j === su); r.classList.toggle('secili', i === j); });
      su = i;
    };
    liste.forEach((l, i) => ['mouseenter', 'focusin'].forEach(o => l.addEventListener(o, () => sec(i))));
  }

  /* ---------- Gece turu ----------
     Kaydırdıkça noktalar sırayla okutulur. Fareli bilgisayarda gece bahçesi cihazın değdiği noktadan açılır,
     hafif yolda yumuşak geçişle gelir ve kamera noktadan noktaya CSS geçişiyle kayar. */
  for (const tur of $$('.tur.kayan')) {
    const kare = $('.tur-kare', tur), film = $('.tur-film', tur), gece = $('.gece', tur), resim = $('img', gece), kat = $('.noktalar', tur), noktalar = $$('.nokta', tur), satir = $$('.cizelge li', tur);
    const yer = noktalar.map(n => parseFloat(n.style.left) / 100), son = noktalar.length - 1;
    tur.classList.toggle('hafif', hafif);
    let istek = 0, q = -1, zaman = 0, bas = 0, yol = 1, odak = [], ky = 0, cx = 0, cy = 0, uzak = 0, sonAdim = '', sonKx = NaN;
    const olc = () => {
      const G = film.clientWidth, Y = film.clientHeight, o = Math.max(G / 1800, Y / 1016), gen = 1800 * o, yuk = 1016 * o, o1 = Math.max(G / 1500, Y / 1122);
      bas = tur.offsetTop; yol = tur.offsetHeight - kare.clientHeight;
      film.style.setProperty('--gen', gen + 'px'); film.style.setProperty('--yuk', yuk + 'px');
      // Dar ekranda kamera, okutulan noktayı takip eder.
      odak = yer.map(x => sinirla(x * gen - G * (G < 901 ? .5 : .62), 0, gen - G)); ky = (yuk - Y) / 2;
      cx = (G - 1500 * o1) * .72 + 1085 * o1; cy = (Y - 1122 * o1) * .45 + 490 * o1; // cihazın noktaya değdiği yer
      uzak = Math.hypot(Math.max(cx, G - cx), Math.max(cy, Y - cy));
      q = -1; sonKx = NaN; uyan();
    };
    const ciz = z => {
      istek = 0;
      const h = sinirla((scrollY - bas) / yol), once = q;
      q = q < 0 || hafif || Math.abs(h - q) < .0005 ? h : q + (h - q) * (1 - Math.exp(-Math.min(64, z - zaman) / 60));
      zaman = z;
      if (q === once) return;
      const t = hafif ? +(q > .22) : sinirla((q - .16) / .2);
      if (!hafif) {
        gece.style.visibility = t > 0 ? 'visible' : 'hidden';
        gece.style.clipPath = t > 0 && t < 1 ? `circle(${t * uzak}px at ${cx}px ${cy}px)` : 'none';
      }
      const adim = sinirla((q - .38) / .54) * noktalar.length, su = Math.min(son, Math.floor(adim)), ara = sinirla((adim - su) * 2.2 - 1.2);
      const kx = odak[su] + (hafif ? 0 : (odak[Math.min(su + 1, son)] - odak[su]) * ara * ara * (3 - 2 * ara));
      if (kx !== sonKx) { sonKx = kx; resim.style.transform = kat.style.transform = `translate3d(${-kx}px,${-ky}px,0)`; }
      // Sınıflar ve yazılar yalnızca yeni bir noktaya gelince değişir.
      const okunan = q > .38 ? Math.floor(adim + .75) : 0, durum = `${okunan} ${q > .36 ? su : -1} ${t > .5}`;
      if (durum !== sonAdim) {
        sonAdim = durum; tur.dataset.adim = t > .5 ? 'gez' : 'oku';
        noktalar.forEach((n, i) => {
          const gecti = i < okunan, eksik = !satir[i].dataset.saat;
          n.className = 'nokta' + (gecti ? (eksik ? ' eksik' : ' okundu') : '') + (q > .36 && i === su ? ' simdi' : '');
          satir[i].className = gecti ? (eksik ? 'eksik' : 'okundu') : '';
          satir[i].lastElementChild.textContent = gecti ? satir[i].dataset.saat || 'okutulmadı' : 'bekliyor';
        });
      }
      if (q !== h) uyan();
    };
    const uyan = () => { istek ||= requestAnimationFrame(ciz); };
    addEventListener('scroll', () => { if (scrollY > bas - innerHeight && scrollY < bas + yol + innerHeight * 2) uyan(); }, { passive: true });
    const g = new ResizeObserver(olc); g.observe(film); g.observe(document.body);
  }

  /* ---------- Güvenlik testi ----------
     Cevaplar sayfada kalır. Her "evet" güneşli bahçeyi biraz daha açar. */
  const test = $('#test');
  if (test) {
    const kutu = $('.test-kutu', test), ic = $('.test-ic', test), film = $('.test-film', test), iyi = $('.iyi', test), SORU = JSON.parse(kutu.dataset.sorular);
    film.classList.toggle('hafif', hafif);
    let cevap = [];
    const isik = () => {
      const e = cevap.filter(x => x).length / SORU.length;
      if (hafif) { iyi.style.opacity = e; return; }
      const G = film.clientWidth, Y = film.clientHeight;
      // Işık, görseldeki 2AS tabelasından büyür (stil.css: object-position 34% 50%).
      const o = Math.max(G / 2000, Y / 1129), x = (G - 2000 * o) * .34 + 546 * o, y = (Y - 1129 * o) * .5 + 444 * o;
      iyi.style.clipPath = `circle(${e * Math.hypot(Math.max(x, G - x), Math.max(y, Y - y)) * 1.02}px at ${x}px ${y}px)`;
    };
    const goster = odak => {
      const i = cevap.length, sayac = yap('div', '', 'sayac');
      sayac.setAttribute('aria-hidden', 'true');
      SORU.forEach((_, j) => sayac.append(yap('i', '', j < i ? (cevap[j] ? 'evet' : 'hayir') : j === i ? 'simdi' : '')));
      isik();
      if (i < SORU.length) {
        const soru = yap('p', SORU[i][0], 'soru'), c = yap('div', '', 'cevap');
        soru.tabIndex = -1; soru.setAttribute('aria-label', `Soru ${i + 1} / ${SORU.length}. ${SORU[i][0]}`);
        c.append(dugme('Evet', () => sec(true), 'dugme'), dugme('Hayır', () => sec(false), 'dugme cizgili'));
        ic.replaceChildren(sayac, soru, c);
        ic.append(i ? dugme('Önceki soru', () => { cevap.pop(); goster(true); }, 'geri') : yap('p', 'Cevaplarınız bu sayfada kalır.', 'kucuk not'));
        if (odak) soru.focus({ preventScroll: true });
        return;
      }
      const acik = SORU.filter((_, j) => !cevap[j]), sonuc = yap('div', '', 'test-sonuc'), bas = yap('p', acik.length ? `${acik.length} açık nokta var` : 'Sekiz sorunun sekizi de tamam', 'soru');
      bas.tabIndex = -1; bas.style.minHeight = 0; sonuc.append(bas);
      if (acik.length) {
        const ul = yap('ul'); ul.tabIndex = 0;
        for (const [, ad, oneri] of acik) { const li = yap('li'); li.append(yap('b', ad), yap('span', oneri)); ul.append(li); }
        sonuc.append(ul);
      } else sonuc.append(yap('p', 'Bu düzeni koruyun. Kadro veya tur planını yenilemek isterseniz buradayız.'));
      const d = yap('div', '', 'dugmeler'), a = yap('a', acik.length ? 'Bu listeyi WhatsApp’tan sorun' : 'WhatsApp’tan yazın', 'dugme');
      a.href = WA + encodeURIComponent('Merhaba, web sitenizdeki güvenlik testini doldurdum.' + (acik.length ? '\n\nAçık kalan noktalar:\n' + acik.map(x => '- ' + x[1]).join('\n') + '\n\nBunlar için ne önerirsiniz?' : ''));
      a.target = '_blank'; a.rel = 'noopener';
      d.append(a, dugme('Baştan başla', () => { cevap = []; goster(true); }, 'dugme cizgili'));
      sonuc.append(d); ic.replaceChildren(sayac, sonuc); bas.focus({ preventScroll: true });
    };
    const sec = x => { cevap.push(x); goster(true); };
    goster(); new ResizeObserver(isik).observe(film);
  }

  /* ---------- Referans paneli ---------- */
  const panel = $('.panel');
  if (panel) {
    const REF = JSON.parse(panel.dataset.ref), ziller = $('.ziller'), bolgeler = $('.bolgeler'), ara = $('#ref-ara'), ad = $('#ekran-ad'), yer = $('#ekran-yer');
    const TUR = { site: 'Site', fabrika: 'Fabrika ve sanayi', isyeri: 'Plaza ve iş yeri' };
    let bolge = '';
    const duz = s => s.toLocaleLowerCase('tr');
    const listele = () => {
      const a = duz(ara.value.trim()), liste = (a ? Object.values(REF).flat() : bolge ? REF[bolge] : Object.values(REF).flat()).filter(([x, y]) => duz(x + ' ' + y).includes(a));
      ziller.replaceChildren(...liste.map(([x, y, t]) => {
        const li = yap('li');
        li.append(dugme(x, z => { $('.basili', ziller)?.classList.remove('basili'); z.classList.add('basili'); ad.textContent = x; yer.textContent = y + (TUR[t] ? ', ' + TUR[t].toLocaleLowerCase('tr') : ''); }));
        return li;
      }));
      if (!liste.length) ziller.append(yap('li', 'Bu adla bir referans yok. Semt adıyla da arayabilirsiniz.', 'bos'));
      for (const b of bolgeler.children) b.setAttribute('aria-pressed', !a && b.dataset.b === bolge);
      ad.textContent = a ? 'Arama sonucu' : bolge || '2AS Güvenlik'; yer.textContent = `${liste.length} referans${a || bolge ? '' : ', Ankara'}`;
    };
    for (const b of ['', ...Object.keys(REF)]) { const d = dugme(b || 'Tümü', () => { bolge = b; ara.value = ''; listele(); }); d.dataset.b = b; bolgeler.append(d); }
    ara.addEventListener('input', listele); listele();
  }

  /* ---------- Formlar ----------
     Hiçbir şey sunucuya gitmez: yazılanlar WhatsApp mesajına çevrilir, göndermek ziyaretçinin elindedir. */
  for (const form of $$('form[data-wa]')) form.addEventListener('submit', e => {
    if (e.defaultPrevented) return;
    e.preventDefault();
    const satirlar = $$('[data-ad]', form).filter(x => (x.type !== 'radio' || x.checked) && x.value.trim()).map(x => `${x.dataset.ad}: ${x.value.trim()}`);
    const mesaj = form.dataset.wa + '\n\n' + satirlar.join('\n'), hazir = $('.hazir', form), a = $('.wa', hazir);
    a.href = WA + encodeURIComponent(mesaj); $('.onizleme', hazir).textContent = mesaj;
    hazir.hidden = false; form.classList.add('gonderildi');
    window.fiupOlcum?.formBasarili(form.dataset.olay);
    window.open(a.href, '_blank', 'noopener');
    hazir.scrollIntoView({ block: 'nearest' });
  });

  /* ---------- Teklif adımları ---------- */
  const sih = $('.sihirbaz');
  if (sih) {
    const adimlar = $$('fieldset', sih), cubuk = $$('.adimlar li', sih), geri = $('.onceki', sih), ileri = $('.sonraki-adim', sih), gonder = $('.gonder', sih);
    const gunler = $$('[name=gun]', sih), bas = $('#bas'), son = $('#son'), nokta = $('#nokta'), sonuc = $('#plan-sonuc'), ozet = $('#plan-ozet'), hafta = $$('.hafta div', sih);
    let su = 0;
    const saatsiz = () => ['alarm-izleme', 'danismanlik', 'temizlik'].includes($('[name=tur]:checked', sih)?.dataset.id);
    const plan = () => {
      const g = gunler.map(x => x.checked), b = +bas.value, s = +son.value, sure = (s - b + 24) % 24 || 24, n = sinirla(Math.round(+nokta.value) || 1, 1, 20), gs = g.filter(x => x).length;
      hafta.forEach((h, i) => [...h.children].forEach((c, k) => c.classList.toggle('dolu', (g[i] && k >= b && k < b + sure) || (g[(i + 6) % 7] && k + 24 < b + sure))));
      gunler[0].setCustomValidity(gs ? '' : 'En az bir gün seçin.');
      if (!gs) { sonuc.textContent = 'En az bir gün seçin.'; ozet.value = ''; return; }
      const toplam = sure * gs * n, kisi = Math.max(Math.ceil(toplam / 45), n * Math.ceil(sure / 12));
      sonuc.replaceChildren(yap('strong', `Haftada ${toplam} saat, en az ${kisi} görevli`), 'Haftalık 45 saat çalışma sınırına göre. İzin ve rapor günlerinin yedeği ayrıca planlanır.');
      const ad = gs === 7 ? 'Her gün' : g.join() === 'true,true,true,true,true,false,false' ? 'Hafta içi' : g.join() === 'false,false,false,false,false,true,true' ? 'Hafta sonu' : gunler.filter(x => x.checked).map(x => x.value).join(', ');
      ozet.value = saatsiz() ? '' : `${ad}, ${sure === 24 ? '24 saat' : `${bas.selectedOptions[0].text}-${son.selectedOptions[0].text}`}, ${n} nöbet yeri (haftada ${toplam} saat, en az ${kisi} görevli)`;
    };
    const git = (i, odak = true) => {
      su = i;
      adimlar.forEach((a, j) => a.classList.toggle('simdi', i === j));
      cubuk.forEach((c, j) => { c.classList.toggle('oldu', j < i); j === i ? c.setAttribute('aria-current', 'step') : c.removeAttribute('aria-current'); });
      geri.hidden = !i; ileri.hidden = i === adimlar.length - 1; gonder.hidden = !ileri.hidden;
      if (odak) { $('legend', adimlar[i]).focus({ preventScroll: true }); if (sih.getBoundingClientRect().top < 0) sih.scrollIntoView(); }
    };
    const uygun = () => $$('input,select,textarea', adimlar[su]).every(x => x.reportValidity());
    const ilerle = () => { plan(); if (uygun()) git(su + (su === 0 && saatsiz() ? 2 : 1)); };
    ileri.addEventListener('click', ilerle);
    geri.addEventListener('click', () => git(su - (su === 2 && saatsiz() ? 2 : 1)));
    sih.addEventListener('submit', e => { if (su < adimlar.length - 1) { e.preventDefault(); ilerle(); } else if (!uygun()) e.preventDefault(); }, true);
    sih.addEventListener('input', plan);
    const hashten = () => { const r = $$('[name=tur]', sih).find(x => x.dataset.id === location.hash.slice(1)); if (r) r.checked = true; plan(); };
    addEventListener('hashchange', () => { hashten(); git(0); }); hashten(); git(0, false);
  }
}
