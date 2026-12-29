/* 2AS Güvenlik: menü, vitrin, gece turu, güvenlik testi, referanslar ve formlar */
{
  'use strict';
  const $ = (s, k = document) => k.querySelector(s), $$ = (s, k = document) => [...k.querySelectorAll(s)];
  const sinirla = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const azHareket = matchMedia('(prefers-reduced-motion: reduce)');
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

  /* ---------- Telefon alt çubuğu ---------- */
  const hizli = $('.hizli'), sahne = $('#sahne');
  const hizliBak = () => hizli.classList.toggle('gorun', scrollY > (sahne ? sahne.offsetHeight - innerHeight * .55 : innerHeight * .4));
  addEventListener('scroll', hizliBak, { passive: true }); hizliBak();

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
     Okutma karesi, cihazın değdiği noktadan gece bahçesine açılır. Kaydırdıkça noktalar sırayla okutulur. */
  for (const tur of $$('.tur.kayan')) {
    const kare = $('.tur-kare', tur), film = $('.tur-film', tur), gece = $('.gece', tur), noktalar = $$('.nokta', tur), satir = $$('.cizelge li', tur);
    const yer = noktalar.map(n => [n.dataset.x / 100, n.dataset.y / 100]);
    let istek = 0, q = -1;
    const ciz = () => {
      istek = 0;
      const G = film.clientWidth, Y = film.clientHeight, h = sinirla((scrollY - tur.offsetTop) / (tur.offsetHeight - kare.clientHeight));
      q = q < 0 || azHareket.matches || Math.abs(h - q) < .0005 ? h : q + (h - q) * .2;
      let t = sinirla((q - .2) / .2); if (azHareket.matches) t = +(q > .3);
      const o1 = Math.max(G / 1500, Y / 1122), cx = (G - 1500 * o1) * .72 + 1085 * o1, cy = (Y - 1122 * o1) * .45 + 490 * o1;
      const uzak = Math.hypot(Math.max(cx, G - cx), Math.max(cy, Y - cy)), r = t * uzak * 1.35;
      gece.style.visibility = t > 0 ? 'visible' : 'hidden';
      gece.style.webkitMaskImage = gece.style.maskImage = t > 0 && t < 1 ? `radial-gradient(circle at ${cx}px ${cy}px,#000 ${r * .74}px,transparent ${r}px)` : 'none';
      const adim = sinirla((q - .42) / .5) * noktalar.length, su = Math.min(noktalar.length - 1, Math.floor(adim)), ara = sinirla((adim - su) * 2.2 - 1.2);
      // Dar ekranda kamera, okutulan noktayı takip eder.
      const o = Math.max(G / 1800, Y / 1016), tasmaX = 1800 * o - G, tasmaY = 1016 * o - Y, dar = G < 901;
      const odak = i => sinirla(yer[i][0] * 1800 * o - G * (dar ? .5 : .62), 0, tasmaX);
      const kx = tasmaX > 0 ? odak(su) + (odak(Math.min(su + 1, noktalar.length - 1)) - odak(su)) * ara * ara * (3 - 2 * ara) : 0;
      gece.style.objectPosition = `${tasmaX > 0 ? kx / tasmaX * 100 : 50}% 50%`;
      noktalar.forEach((n, i) => {
        n.style.left = yer[i][0] * 1800 * o - kx + 'px'; n.style.top = yer[i][1] * 1016 * o - tasmaY / 2 + 'px';
        const gecti = q > .42 && adim >= i + .25, eksik = !satir[i].dataset.saat;
        n.classList.toggle('okundu', gecti && !eksik); n.classList.toggle('eksik', gecti && eksik); n.classList.toggle('simdi', q > .4 && i === su);
        satir[i].className = gecti ? (eksik ? 'eksik' : 'okundu') : '';
        const m = gecti ? satir[i].dataset.saat || 'okutulmadı' : 'bekliyor', s = satir[i].lastElementChild;
        if (s.textContent !== m) s.textContent = m;
      });
      tur.dataset.adim = t > .5 ? 'gez' : 'oku';
      if (q !== h) uyan();
    };
    const uyan = () => { istek ||= requestAnimationFrame(ciz); };
    addEventListener('scroll', () => { const k = tur.getBoundingClientRect(); if (k.top < innerHeight && k.bottom > 0) uyan(); }, { passive: true });
    new ResizeObserver(uyan).observe(film); uyan();
  }

  /* ---------- Güvenlik testi ----------
     Cevaplar sayfada kalır. Her "evet" güneşli bahçeyi biraz daha açar. */
  const test = $('#test');
  if (test) {
    const kutu = $('.test-kutu', test), ic = $('.test-ic', test), film = $('.test-film', test), iyi = $('.iyi', test), SORU = JSON.parse(kutu.dataset.sorular);
    let cevap = [];
    const isik = () => {
      const G = film.clientWidth, Y = film.clientHeight, e = cevap.filter(x => x).length / SORU.length;
      iyi.style.setProperty('--r', e * Math.hypot(G * .735, Y * .53) / .72 * (e === 1 ? 1.02 : .86) + 'px');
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
