"""Sayfaları üretir. Çalıştırma: python3 _uretim/uret.py
Metinler icerik.py içinde, görünüm stil.css, davranış site.js ve sahne.js içinde."""
import functools, hashlib, json, os, re, sys
sys.path.insert(0, os.path.dirname(__file__))
from icerik import UNVAN, SICIL, HIZMET, REFERANS, REF_TUR, TEST, SSS
KOK = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
# Telefon 0538 232 22 49 (Furkan, 02.01.2027). WhatsApp numarası ayrı; değişirse site.js içindeki WA satırı da değişir.
TEL, WA_YAZI = '<a href="tel:+905382322249">0538 232 22 49</a>', '0312 276 66 61'
WA = 'https://wa.me/9' + WA_YAZI.replace(' ', '')
HAT = f'{TEL}<br>Telefon ve WhatsApp' if WA_YAZI in TEL else f'Telefon: {TEL}<br>WhatsApp: <a href="{WA}" target="_blank" rel="noopener">{WA_YAZI}</a>'
assert f"'{WA}?text='" in open(os.path.join(KOK, 'site.js'), encoding='utf-8').read()
# email_off: Cloudflare adresi gizlemesin, JavaScript kapalıyken de okunsun.
EPOSTA = '<!--email_off--><a href="mailto:2as.guvenlik@2asguvenlik.com">2as.guvenlik@2asguvenlik.com</a><!--/email_off-->'
# Ölçüm numarası yoksa sorulacak izin de yoktur; numara girilince bağlantı gelir.
OLCUM = re.search(r"(ga4|clarity|metaPixel|googleAds): '[^']+'", open(os.path.join(KOK, 'ayar.js'), encoding='utf-8').read())
CEREZ_AYAR = '<a href="#" data-cerez-ayarlari>Çerez ayarları</a>' if OLCUM else ''
TOPLAM = sum(len(v) for v in REFERANS.values())
assert TOPLAM == 38
duz = lambda s: re.sub(r'<[^>]+>', '', s)
def img(ad, alt='', gen='1800', yuk='1016', konum='', ek='loading="lazy"', tam=False):
    # Ekranda sonradan görünen görsellerin telefonda küçük kopyası (-k) iner.
    kucuk = f' srcset="img/{ad}-k.webp 1080w, img/{ad}.webp {gen}w" sizes="(max-width:900px) 62vw, 100vw"' if 'lazy' in ek and not tam else ''
    return f'<img src="img/{ad}.webp"{kucuk}{" decoding=\"async\"" if "lazy" in ek else ""} width="{gen}" height="{yuk}" alt="{alt}" {ek}' + (f' style="object-position:{konum}"' if konum else '') + '>'

def ust(aktif, seffaf):
    hiz = ''.join(f'<a href="{h["id"]}.html"><b>{h["kisa"]}</b><span>{h["ozet"]}</span></a>' for h in HIZMET)
    m = ''.join(f'<li><a href="{a}.html"{" aria-current=page" if a == aktif else ""}>{t}</a></li>' for a, t in
        [('tur-kontrolu', 'Tur kontrolü'), ('egitim', 'Eğitim'), ('referanslar', 'Referanslar'), ('kurumsal', 'Kurumsal'), ('iletisim', 'İletişim')])
    return f'''<a class="atla" href="#icerik">İçeriğe geç</a>
<header class="ust{' seffaf' if seffaf else ''}" data-bolum="Üst menü">
  <a class="logo" href="index.html"><img src="img/logo.svg" width="2408" height="712" alt="2AS Güvenlik, ana sayfa"></a>
  <nav id="menu" aria-label="Ana menü"><ul>
    <li><button class="ac-hizmet" type="button" aria-expanded="false" aria-controls="hizmet-menu">Hizmetler</button><div class="alt-menu" id="hizmet-menu">{hiz}</div></li>{m}
  </ul></nav>
  <a class="tel" href="tel:+905382322249">0538 232 22 49</a>
  <a class="dugme" href="teklif.html">Teklif alın</a>
  <button class="menu-ac" type="button" aria-expanded="false" aria-controls="menu">Menü</button>
</header>'''

ALT = f'''<footer class="alt-bilgi" data-bolum="Alt bilgi">
  <div class="sutun">
    <div><img src="img/logo.svg" width="2408" height="712" alt="2AS Güvenlik" loading="lazy">
      <p>Atatürk Mah. Korkmaz Sk. No: 32/2<br>06936 Sincan, Ankara</p>
      <p>{TEL}<br>{EPOSTA}</p>
      <p class="durum" data-durum>Pazartesi-Cumartesi 09.00-18.00</p></div>
    <div><h2>Hizmetler</h2><ul>{''.join(f'<li><a href="{h["id"]}.html">{h["kisa"]}</a></li>' for h in HIZMET)}</ul></div>
    <div><h2>2AS</h2><ul><li><a href="tur-kontrolu.html">Tur kontrolü</a></li><li><a href="egitim.html">Eğitim</a></li><li><a href="egitim.html#haklar">Haklarınız</a></li><li><a href="referanslar.html">Referanslar</a></li><li><a href="kurumsal.html">Kurumsal</a></li><li><a href="kariyer.html">Kariyer</a></li></ul></div>
    <div><h2>İletişim</h2><ul><li><a href="teklif.html">Teklif alın</a></li><li><a href="iletisim.html">İletişim ve adres</a></li><li><a href="{WA}" target="_blank" rel="noopener">WhatsApp</a></li></ul></div>
  </div>
  <div class="son">
    <a href="kvkk.html">KVKK aydınlatma metni</a><a href="aday-aydinlatma.html">İş başvurusu aydınlatması</a><a href="cerez.html">Çerez metni</a>{CEREZ_AYAR}
    <p>Görseller temsilidir, gerçek kişiler kullanılmamıştır. Görseller yapay zekâ desteğiyle hazırlanmıştır.</p>
    <p>{UNVAN}, {SICIL}</p><!-- onizleme --><p>Bu sayfa önizlemedir. Yayındaki site: 2asguvenlik.com</p><!-- /onizleme -->
  </div>
</footer>
<div class="hizli" data-bolum="Telefon alt çubuğu"><a href="tel:+905382322249">Ara</a><a href="{WA}" target="_blank" rel="noopener">WhatsApp</a><a href="teklif.html">Teklif alın</a></div>'''

def yaz(dosya, baslik, aciklama, govde, aktif='', seffaf=False, ld=None, sahne=False, gorsel='paylasim.jpg'):
    ld = ''.join(f'<script type="application/ld+json">{json.dumps(x, ensure_ascii=False)}</script>\n' for x in (ld or []))
    onyuk = '<link rel="preload" href="font/saira-latin.woff2" as="font" type="font/woff2" crossorigin>\n'
    s = f'''<!DOCTYPE html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{baslik}</title>
<meta name="description" content="{aciklama}">
<meta name="robots" content="noindex, nofollow"><!-- Taslak: yayına alırken silinecek -->
<meta name="theme-color" content="#23262b">
<meta property="og:type" content="website">
<meta property="og:locale" content="tr_TR">
<meta property="og:title" content="{baslik}">
<meta property="og:description" content="{aciklama}">
<meta property="og:image" content="img/{gorsel}"><!-- Yayında tam adres yazılacak -->
<link rel="icon" href="img/simge.svg" type="image/svg+xml">
{onyuk}<link rel="stylesheet" href="stil.css">
<script>document.documentElement.classList.add('js')</script>
{ld}</head>
<body>
{ust(aktif, seffaf)}
<main id="icerik">
{govde}
</main>
{ALT}
<script src="ayar.js"></script>
<script src="fiup-olcum.js"></script>
{'<script src="sahne.js"></script>' if sahne else ''}
<script src="site.js"></script>
</body>
</html>
'''
    par = re.split(r'(<script.*?</script>|<[^>]+>)', s, flags=re.S)   # düz kesme işaretini tipografik yap
    s = ''.join(x if x.startswith('<') else re.sub(r"(?<=\w)'(?=\w)", '’', x) for x in par)
    open(os.path.join(KOK, dosya), 'w', encoding='utf-8').write(s)
    SAYFALAR.append(dosya)
SAYFALAR = []

def sorular(liste, baslik='Sık sorulanlar'):
    return f'''<section class="bolum ikili dar-sol sorular" data-bolum="Sorular"><h2>{baslik}</h2><div class="levha">{''.join(f'<details><summary>{q}</summary><p>{a}</p></details>' for q, a in liste)}</div></section>'''
faq = lambda l: {'@context': 'https://schema.org', '@type': 'FAQPage', 'mainEntity': [{'@type': 'Question', 'name': duz(q), 'acceptedAnswer': {'@type': 'Answer', 'text': duz(a)}} for q, a in l]}
def rehber(tur=''):
    # Referans levhası: semt semt adlar. Telefonda yana kayar, geniş ekranda tamamı görünür.
    g = [(b, [a for a, _, t in l if not tur or t == tur]) for b, l in REFERANS.items()]
    g = [(b, l) for b, l in g if l]
    return f'''<div class="rehber-kutu"><div class="levha rehber" tabindex="0" role="group" aria-label="Semtlere göre referanslar" style="--n:{min(len(g), 4)}">{''.join(f'<div><h3>{b}</h3><ul>{"".join(f"<li>{a}</li>" for a in l)}</ul></div>' for b, l in g)}</div><i class="yol" aria-hidden="true"></i></div>'''
def kapanis(baslik='Kapınızı konuşalım', metin='Yeri, saatleri ve ihtiyacı yazın. Size uygun kadroyu ve teklifi hazırlayalım.', tur=''):
    return f'''<section class="bolum altin-zemin kapanis" data-bolum="Kapanış çağrısı"><h2>{baslik}</h2><div><p class="giris">{metin}</p><div class="dugmeler"><a class="dugme koyu" href="teklif.html{'#' + tur if tur else ''}">Teklif alın</a><a class="dugme cizgili" href="tel:+905382322249">0538 232 22 49</a></div></div></section>'''

TUR_NOKTA = [('Kulübe', 42.6, 51), ('Havuz başı', 51, 57.5), ('Oyun alanı', 63.4, 52.5), ('Bahçe yolu', 50.4, 67.4), ('Otopark', 81.5, 63), ('B blok girişi', 91.4, 50)]
def tur_bolumu(link=True):
    saat = ['02.00', '02.04', '02.07', '02.11', '', '02.18']
    return f'''<section class="tur koyu-zemin kayan" id="tur" data-adim="oku" data-bolum="Tur kontrolü">
  <div class="tur-kare">
    <div class="tur-film">{img('okutma', 'Gece bahçe duvarındaki kontrol noktasına cihaz okutan güvenlik görevlisi', '1500', '1122', ek='class="okutma" loading="lazy"', tam=True)}<div class="gece">{img('gece', '', tam=True)}</div>
      <div class="noktalar">{''.join(f'<b class="nokta" style="left:{x}%;top:{y}%"><span>{a}</span></b>' for a, x, y in TUR_NOKTA)}</div></div>
    <div class="tur-metin"><div class="yigin">
      <div class="t t-oku"><h2>Tur atıldı mı? Kayda bakın.</h2><p class="giris">Görevli sahayı gezer, her kontrol noktasına cihazını okutur. Sahada buna kısaca “tom” denir.</p>{'<p class="dugmeler"><a class="dugme cizgili" href="tur-kontrolu.html">Tur kontrol sistemi</a></p>' if link else ''}</div>
      <div class="t t-gez"><h2>Hangi nokta, saat kaçta?</h2><div class="cizelge levha"><p>Örnek gece turu kaydı</p><ol>{''.join(f'<li data-saat="{s}" class="{"okundu" if s else "eksik"}">{a}<span>{s or "okutulmadı"}</span></li>' for (a, _, _), s in zip(TUR_NOKTA, saat))}</ol><small>Atlanan nokta eksik görünür.</small></div></div>
    </div></div>
  </div>
</section>'''

# ---------------- Ana sayfa ----------------
def kat(ad, sinif, ek=''):
    return f'''<div class="kat {sinif}"><picture><source media="(max-aspect-ratio: 4/5)" srcset="img/bahce-{ad}-dikey.webp" width="1080" height="1913"><img src="img/bahce-{ad}.webp" width="2000" height="1129" alt="" {ek}></picture></div>'''
ref_adlar = ''.join(f'<li>{a}<span>{y}</span></li>' for l in REFERANS.values() for a, y, _ in l)
ana = f'''<section class="sahne koyu-zemin" id="sahne" data-asama="1" data-bolum="Açılış sahnesi">
  <div class="kare">
    <div class="film" aria-hidden="true">{kat('once', 'kat-once', 'fetchpriority="high"')}{kat('kulube', 'kat-kulube', 'fetchpriority="low"')}{kat('sonra', 'kat-sonra', 'fetchpriority="low"')}<div class="isik"></div><img class="net" src="img/logo-net.webp" width="1204" height="356" alt="" fetchpriority="low"></div>
    <canvas class="tuval" aria-hidden="true"></canvas>
    <div class="soz"><h1><span class="s s1">Güvende misiniz?</span> <span class="s s3">2AS Güvenlik <br>ile evet.</span></h1><p class="s s2">Artık kapıda <br>biri var.</p></div>
    <div class="anlat"><p class="s s1">Kapı açık, park boş, yol kapalı. <b>Aşağı kaydırın</b></p><p class="s s2">Giren çıkan belli, ışık yanıyor.</p><p class="s s3">Çocuklar parkta, herkes güvende.</p></div>
  </div>
  <div class="perde"></div>
  <div class="marka"><img src="img/logo.svg" width="2408" height="712" alt="2AS Güvenlik"><div class="yazi"><h2>Ankara’da {TOPLAM} referans</h2><p>Sincan'dan Çankaya'ya, site kapısından makam korumasına kadar. Özel eğitimli görevli, kayıtlı tur.</p><p class="dugmeler"><a class="dugme" href="teklif.html">Teklif alın</a><a class="dugme cizgili" href="tel:+905382322249">0538 232 22 49</a></p></div></div>
</section>
<section class="vitrin" data-bolum="Hizmet vitrini">
  <div class="liste"><h2>Neyi koruyalım?</h2><ul>{''.join(f'<li{" class=secili" if i == 0 else ""}><a href="{h["id"]}.html"><img src="img/{h["img"]}-kart.webp" width="900" height="1000" alt="" loading="lazy" decoding="async"><b>{h["kisa"]}</b><span><i>{h["ozet"]}</i></span></a></li>' for i, h in enumerate(HIZMET))}</ul></div>
  <div class="resim" aria-hidden="true">{''.join(img(h["img"], "", h["gen"], h["yuk"], h["konum"], ('class="secili" ' if i == 0 else '') + 'loading="lazy"') for i, h in enumerate(HIZMET))}</div>
</section>
{tur_bolumu()}
<section class="test koyu-zemin" id="test" data-bolum="Güvende misiniz testi">
  <div class="test-film" aria-hidden="true">{img('bahce-once', '', '2000', '1129')}{img('bahce-sonra', '', '2000', '1129', ek='class="iyi" loading="lazy"')}</div>
  <div class="test-kutu" data-sorular='{json.dumps(TEST, ensure_ascii=False)}'>
    <h2>Siteniz ne kadar güvende?</h2>
    <div class="test-ic"><p>Sekiz soruya cevap verin, açık kalan noktaları görün.</p><noscript><ul>{''.join(f'<li>{q[0]}</li>' for q in TEST)}</ul></noscript></div>
  </div>
</section>
<section class="yan komur-zemin" data-bolum="Eğitim"><figure>{img('egitim', 'Eğitim salonunda, eğitmen gözetiminde maket üzerinde kalp masajı çalışan güvenlik görevlileri', '1700', '1271', '44% 50%')}</figure>
  <div class="metin"><h2>Kapınıza özel eğitimli personel gelir</h2><p class="giris">Görevlilerimiz ilk yardımdan birebir savunmaya kadar eğitim alır.</p>
    <div class="maddeler"><div><h3>İlk yardım</h3><p>Ambulans gelene kadar ne yapacağını bilir.</p></div><div><h3>Yasal haklar</h3><p>Yetkisini de sizin haklarınızı da bilir.</p></div><div><h3>Koruma ve birebir savunma</h3><p>Gerilimi büyütmeden durdurmayı öğrenir.</p></div></div>
    <p class="dugmeler"><a class="dugme" href="egitim.html">Eğitimi inceleyin</a></p></div></section>
<section class="yan ters gece-zemin koyu-zemin" data-bolum="VIP ve makam"><figure>{img('vip', 'Akşam saatinde bir binanın girişinde, iki koruma görevlisi eşliğinde araçtan inen bir yönetici', '1800', '1346', '58% 40%')}</figure>
  <div class="metin"><h2>VIP güvenlik ve makam korumalığı</h2><p class="giris">Yanınızda durur, gününüzün önüne geçmez.</p>
    <div class="maddeler"><div><h3>Yakın koruma</h3><p>Evden toplantıya, toplantıdan davete eşlik eder.</p></div><div><h3>Makam korumalığı</h3><p>Makam katı, ziyaretçi kabulü ve makam aracı.</p></div><div><h3>Ön keşif</h3><p>Yer ve güzergâh programdan önce kontrol edilir.</p></div></div>
    <p class="dugmeler"><a class="dugme" href="vip-makam-korumasi.html">Koruma hizmetini inceleyin</a></p></div></section>
<section class="bolum bronz-zemin" data-bolum="Referanslar"><h2 class="tabela">Kapısında görev yaptığımız {TOPLAM} yer</h2>{rehber()}<p class="dugmeler"><a class="dugme" href="referanslar.html">Bölgeye göre bakın</a></p></section>
{sorular(SSS)}
{kapanis()}'''
FIRMA = {'@context': 'https://schema.org', '@type': 'LocalBusiness', 'name': '2AS Güvenlik', 'url': 'https://2asguvenlik.com/', 'legalName': UNVAN, 'telephone': '+905382322249', 'email': '2as.guvenlik@2asguvenlik.com', 'image': 'https://2asguvenlik.com/img/paylasim.jpg', 'logo': 'https://2asguvenlik.com/img/simge-512.png', 'address': {'@type': 'PostalAddress', 'streetAddress': 'Atatürk Mah. Korkmaz Sk. No: 32/2', 'postalCode': '06936', 'addressLocality': 'Sincan', 'addressRegion': 'Ankara', 'addressCountry': 'TR'}, 'openingHours': 'Mo-Sa 09:00-18:00', 'areaServed': 'Ankara'}
yaz('index.html', 'Sincan Özel Güvenlik Şirketi, Ankara | 2AS Güvenlik', 'Site, fabrika ve etkinlikler için özel güvenlik, VIP ve makam koruması, tur kontrol sistemi ve alarm izleme. Sincan merkezli, Ankara geneli.', ana, seffaf=True, ld=[FIRMA, faq(SSS)], sahne=True)

# ---------------- Hizmet sayfaları ----------------
def kapak(h1, giris, gorsel='', ek='', duz=False):
    if duz: return f'<header class="kapak duz koyu-zemin"><h1>{h1}</h1><p class="giris">{giris}</p>{ek}</header>'
    return f'<header class="kapak koyu-zemin"><div class="kapak-resim">{gorsel}</div><div class="plaka"><h1>{h1}</h1><p class="giris">{giris}</p>{ek}</div></header>'
for i, h in enumerate(HIZMET):
    n = HIZMET[(i + 1) % len(HIZMET)]
    g = kapak(h['baslik'], h['giris'], img(h['img'], h['alt'], h['gen'], h['yuk'], h['konum'], 'fetchpriority="high"'), f'<div class="dugmeler"><a class="dugme" href="teklif.html#{h["id"]}">Teklif alın</a><a class="dugme cizgili" href="tel:+905382322249">0538 232 22 49</a></div>')
    g += f'''
<section class="bolum ikili dar-sol" data-bolum="Görevler"><h2>Görevli burada ne yapar?</h2><div class="maddeler iki levha">{''.join(f'<div><h3>{a}</h3><p>{b}</p></div>' for a, b in h['isler'])}</div></section>
<section class="bolum koyu-zemin" data-bolum="Örnek gün"><h2>{h['gun']}</h2><ol class="gun" tabindex="0" aria-label="{h['gun']}, örnek akış">{''.join(f'<li><b>{a}</b><p>{b}</p></li>' for a, b in h['akis'])}</ol><p class="kucuk">Örnek akıştır, saatler ve görevler size göre planlanır.</p></section>
{f'<section class="bolum bronz-zemin" data-bolum="Referanslar"><h2 class="tabela">Bu alanda referanslarımız</h2>{rehber(REF_TUR[h["id"]])}</section>' if h['id'] in REF_TUR else ''}
{sorular(h['sss'])}
{kapanis(tur=h['id'])}
<a class="sonraki" href="{n['id']}.html"><span><small>Sıradaki hizmet</small><b>{n['kisa']}</b></span><i>{img(n['img'], '', n['gen'], n['yuk'], n['konum'])}</i></a>'''
    yaz(h['id'] + '.html', f'{h["baslik"]}, Ankara | 2AS Güvenlik', h['meta'], g, ld=[{'@context': 'https://schema.org', '@type': 'Service', 'name': h['baslik'], 'areaServed': 'Ankara', 'provider': {'@type': 'LocalBusiness', 'name': '2AS Güvenlik', 'telephone': '+905382322249'}}, faq(h['sss'])], gorsel=h['img'] + '.webp')

# ---------------- Tur kontrolü (tom) ----------------
TS = [('Tom nedir?', 'Tur kontrol sisteminin sahadaki kısa adıdır. Görevli dolaşırken kontrol noktalarına cihaz okutur, böylece turun yapıldığı kayda geçer.'),
      ('Noktalar nereye konur?', 'Görülmesi gereken her yere: blok girişi, otopark, kazan dairesi, bahçe duvarı, depo kapısı. Yerleri keşifte sizinle belirlenir.'),
      ('Görevli bir noktayı atlarsa ne olur?', 'O nokta kayıtta okutulmamış görünür. Neden atlandığı görevliye sorulur.')]
tk = kapak('Tur kontrol sistemi', 'Devriye yapıldı demek yetmez, görünmesi gerekir. Görevli sahayı gezer, belirlenen noktalara cihazını okutur, kaydı kalır. Sahadaki adıyla “tom”.', img('okutma', 'Gece bahçe duvarındaki kontrol noktasına cihaz okutan güvenlik görevlisi', '1500', '1122', '70% 46%', 'fetchpriority="high"'), '<div class="dugmeler"><a class="dugme" href="teklif.html">Teklif alın</a></div>') + f'''
<section class="bolum ikili dar-sol" data-bolum="Nasıl çalışır"><h2>Dört adımda bir tur</h2><div class="maddeler iki levha"><div><h3>1. Noktalar belirlenir</h3><p>Keşifte görülmesi gereken yerler seçilir, her birine bir kontrol noktası konur.</p></div><div><h3>2. Görevli turu atar</h3><p>Belirlenen aralıklarla sahayı dolaşır, yalnızca kapıda oturmaz.</p></div><div><h3>3. Cihazı okutur</h3><p>Her noktada cihazını okutur. Okutmak için orada olması gerekir.</p></div><div><h3>4. Kayda geçer</h3><p>Nokta ve saat birlikte kaydedilir, atlanan nokta belli olur.</p></div></div></section>
{tur_bolumu(False).replace('id="tur"', 'id="gece"')}
<section class="bolum" data-bolum="Nerede işe yarar"><h2>Nerede işe yarar?</h2><div class="maddeler iki levha" style="margin-top:44px"><div><h3><a href="site-guvenligi.html">Sitede</a></h3><p>Otopark, blok girişleri, oyun alanı ve kazan dairesi gece boyunca görülür.</p></div><div><h3><a href="fabrika-guvenligi.html">Fabrikada</a></h3><p>Tel örgü, depo kapıları ve üretimin durduğu saatler için kayıt kalır.</p></div><div><h3><a href="is-yeri-guvenligi.html">Plazada</a></h3><p>Mesai bitince katların tek tek gezildiği görünür.</p></div><div><h3>Olaydan sonra</h3><p>“Orada en son ne zaman biri vardı?” sorusunun cevabı kayıttadır.</p></div></div><p style="margin:56px 0 0">Bu sayfa sistemin genel çalışmasını anlatır. Nokta sayısı, tur aralığı ve kayıtların size nasıl iletileceği teklifte yazılır.</p></section>
{sorular(TS)}
{kapanis('Turu kayıtlı bir güvenlik', 'Yerinizi yazın, kaç nokta ve kaç tur gerektiğini birlikte belirleyelim.')}'''
yaz('tur-kontrolu.html', 'Güvenlik Tur Kontrol Sistemi (Tom), Ankara | 2AS Güvenlik', 'Güvenlik görevlisi sahayı gezer, kontrol noktalarına cihaz okutur, tur saatiyle kayda geçer. 2AS Güvenlik tur kontrol sistemi.', tk, 'tur-kontrolu', ld=[faq(TS[:3])], gorsel='okutma.webp')

# ---------------- Eğitim ve haklar ----------------
YAP = [('Girişte sizi duyarlı kapıdan geçirebilir, dedektörle arayabilir, eşyanızı cihazdan geçirebilir.', 'md. 7'), ('Toplantı, konser, maç ve düğün gibi etkinliklerde kimlik sorabilir.', 'md. 7'), ('Suçüstü hâlinde yakalayabilir. Polise veya jandarmaya hemen haber verir ve teslim eder.', 'md. 7 ve 9'), ('Yangın, deprem veya imdat çağrısında görev alanındaki eve ve iş yerine girebilir.', 'md. 7'), ('Bulunan eşyayı emanete alır, olay yerini ve delilleri korur.', 'md. 7')]
YAPAMAZ = [('Yetkisini görevli olduğu alanın ve saatin dışında kullanamaz.', 'md. 9'), ('Kimlik kartını herkesin göreceği şekilde takmak zorundadır, kartı yoksa yetki kullanamaz.', 'md. 12'), ('Koruma ve güvenlik dışında bir işte çalıştırılamaz. Temizlik ve bahçe işi görevlinin işi değildir.', 'md. 16'), ('Okulda, sağlık kurumunda, spor müsabakasında ve sahne gösterisinde silahlı görev yapamaz.', 'md. 8')]
hak = lambda l: ''.join(f'<li>{a}<small>5188 sayılı Kanun {m}</small></li>' for a, m in l)
eg = kapak('Özel eğitimli personel', 'Görevlilerimiz ilk yardım, yasal haklar, koruma ve birebir savunma konularında eğitim alır. Kapıya yalnızca üniforma değil, ne yapacağını bilen biri gelir.', img('egitim', 'Eğitim salonunda, eğitmen gözetiminde maket üzerinde kalp masajı çalışan güvenlik görevlileri', '1700', '1271', '50% 88%', 'fetchpriority="high"')) + f'''
<section class="bolum ikili dar-sol" data-bolum="Eğitim konuları"><h2>Neleri çalışır?</h2><div class="maddeler iki levha"><div><h3>İlk yardım</h3><p>Bayılma, kanama ve kalp durmasında, ambulans gelene kadar yapılacaklar.</p></div><div><h3>Yasal haklar</h3><p>Kimlik, arama ve müdahalede kanunun çizdiği sınır. Hem kendi yetkisi hem sizin haklarınız.</p></div><div><h3>Koruma</h3><p>Giriş kontrolü, devriye, tur noktaları ve olay anında çevreyi güvene alma.</p></div><div><h3>Birebir savunma</h3><p>Yakın mesafede, gerilimi büyütmeden durdurma ve ayırma.</p></div><div><h3>VIP ve makam</h3><p>Yürüyüş düzeni, araç iniş binişi ve ön keşif. Koruma görevine çıkacaklar için.</p></div><div><h3>İletişim</h3><p>Kızgın bir ziyaretçiyle sakin konuşmak, telsizle kısa ve net haber vermek.</p></div></div></section>
<section class="bolum bronz-zemin" id="haklar" data-bolum="Haklarınız"><h2>Haklarınız: görevli ne yapabilir, ne yapamaz?</h2><p class="giris" style="margin-top:22px">Yetkiyi 5188 sayılı Kanun çizer. Kapıdaki görevli de siz de bilin.</p><div class="haklar"><div class="levha"><h3>Yapabilir</h3><ul>{hak(YAP)}</ul></div><div class="levha"><h3>Yapamaz</h3><ul>{hak(YAPAMAZ)}</ul></div></div><p class="kucuk" style="margin:28px 0 0">Kanunun sade özetidir, hukuki görüş yerine geçmez.</p></section>
<section class="bolum koyu-zemin ikili" data-bolum="Eğitim belgeleri"><h2>Belgesiyle birlikte</h2><div><p class="giris">Görevlinin özel güvenlik kimlik kartını valilik verir. Kartında adı ve silahlı mı silahsız mı görev yapabileceği yazar.</p><p>Kapınıza gelen görevlinin kartını görmek istemeniz hakkınızdır.</p></div></section>
{kapanis()}'''
yaz('egitim.html', 'Güvenlik Görevlisi Eğitimi ve Haklarınız | 2AS Güvenlik', 'İlk yardım, yasal haklar, koruma ve birebir savunma eğitimi almış güvenlik görevlileri. Görevli ne yapabilir, ne yapamaz?', eg, 'egitim', gorsel='egitim.webp')

# ---------------- Referanslar ----------------
rf = f'''<section class="bolum bronz-zemin" style="padding-top:calc(var(--ust) + 72px)" data-bolum="Referanslar"><h1 class="tabela">Kapısında görev yaptığımız yerler</h1><p class="giris" style="margin:22px 0 44px">Bir zile basın, neresi olduğunu görün. Bölge seçin veya adını yazın.</p>
<div class="panel koyu-zemin" data-ref='{json.dumps(REFERANS, ensure_ascii=False)}'><div class="panel-ust"><div class="ekran" role="status"><span id="ekran-ad">2AS Güvenlik</span><span id="ekran-yer">{TOPLAM} referans, Ankara</span></div><input id="ref-ara" type="search" placeholder="Site veya firma adı" aria-label="Referanslarda ara" autocomplete="off"></div><div class="bolgeler" role="group" aria-label="Bölge seçin"></div><ul class="ziller"><noscript>{ref_adlar}</noscript></ul></div></section>
{kapanis('Sizin kapınız da listede olsun')}'''
yaz('referanslar.html', 'Referanslar: Site, Fabrika ve Plaza | 2AS Güvenlik', f'2AS Güvenlik’in görev yaptığı {TOPLAM} yer: Sincan, Eryaman, Batıkent, Yaşamkent, Beytepe, İncek ve Kahramankazan’da site, fabrika ve iş yerleri.', rf, 'referanslar')

# ---------------- Kurumsal ----------------
ku = kapak('Ankara’nın kapılarında', 'Merkezimiz Sincan’da. Site, fabrika, plaza ve etkinliklerde çalışıyoruz.', img('gece', 'Gece site bahçesinde fenerle devriye gezen güvenlik görevlisi', konum='62% 50%', ek='fetchpriority="high"')) + f'''
<section class="bolum ikili dar-sol" data-bolum="Nasıl çalışırız"><h2>Nasıl çalışırız?</h2><ol class="maddeler levha"><li><h3>1. Keşif</h3><p>Yeri gezeriz. Girişlere, karanlık noktalara ve yoğun saatlere bakarız.</p></li><li><h3>2. Plan ve teklif</h3><p>Kaç görevli, hangi saat, kaç tur noktası gerektiğini yazılı veririz.</p></li><li><h3>3. Yerleşim</h3><p>Görevli yeri tanır, site veya tesis kurallarını öğrenerek başlar.</p></li><li><h3>4. Denetim</h3><p>Tur kayıtlarına bakılır, aksayan yer düzeltilir.</p></li></ol></section>
<section class="bolum koyu-zemin" data-bolum="Grup markaları"><h2>Grup markalarımız</h2><div class="maddeler iki levha" style="margin-top:44px"><div><h3>2 As Alarm İzleme Sistemleri</h3><p>Alarm izleme ve müdahale. <a href="alarm-izleme.html">İnceleyin</a></p></div><div><h3>Lions 1071 Temizlik</h3><p>Ortak alan ve iş yeri temizliği. Güvenlik görevlisi temizlik yapamaz, bu işi ayrı ekip yürütür.</p></div><div><h3>Lions 1071 Vip Taşımacılık</h3><p>Sürücülü araç ve transfer. <a href="vip-makam-korumasi.html">VIP hizmetinde</a> kullanılır.</p></div></div></section>
<section class="bolum ikili dar-sol" data-bolum="Şirket bilgileri"><h2>Şirket bilgileri</h2><div class="maddeler levha"><div><h3>Unvan</h3><p>{UNVAN}</p></div><div><h3>Sicil</h3><p>{SICIL}</p></div><div><h3>Merkez</h3><p>Atatürk Mah. Korkmaz Sk. No: 32/2, 06936 Sincan, Ankara</p></div></div></section>
{kapanis()}'''
yaz('kurumsal.html', 'Kurumsal: Sincan Merkezli Güvenlik Firması | 2AS Güvenlik', 'Sincan merkezli 2AS Güvenlik: çalışma biçimi, grup markaları ve şirket bilgileri.', ku, 'kurumsal', gorsel='gece.webp')

# ---------------- Formlar ----------------
HAZIR = f'''<div class="hazir genis" role="status" hidden><p><strong>Mesajınız hazır.</strong> WhatsApp kendiliğinden açılmadıysa düğmeye basın, sonra WhatsApp'ta gönderin.</p><p class="onizleme"></p><a class="dugme wa" href="{WA}" target="_blank" rel="noopener">WhatsApp'ı aç</a></div>'''
def alan(id, ad, ic, genis=False): return f'<label class="alan{" genis" if genis else ""}" for="{id}">{ad}{ic}</label>'
sec = lambda id, ad, l, z=False: f'<select id="{id}" name="{id}" data-ad="{ad}"{" required" if z else ""}>{"<option value=\"\">Seçin</option>" if z else ""}{"".join(f"<option>{x}</option>" for x in l)}</select>'
gir = lambda id, ad, ek='': f'<input id="{id}" name="{id}" data-ad="{ad}" {ek}>'
kv = lambda s, m, c: f'<p class="genis kvkk">{m} <a href="{s}.html">{c}</a></p>'

turler = [(h['id'], h['tur']) for h in HIZMET] + [('danismanlik', 'Güvenlik danışmanlığı'), ('temizlik', 'Temizlik')]
gunler = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz']
saatler = lambda s: ''.join(f'<option value="{i}"{" selected" if i == s else ""}>{i:02d}.00</option>' for i in range(24))
tf = f'''<section class="bolum" style="padding-top:calc(var(--ust) + 72px)" data-bolum="Teklif formu"><h1 style="margin-bottom:clamp(32px,4vw,60px)">Teklif alın</h1>
<form class="sihirbaz levha" id="teklif-formu" data-wa="Merhaba, web sitenizden yazıyorum. Teklif almak istiyorum." data-olay="teklif formu" novalidate>
<ol class="adimlar" aria-label="Adımlar"><li aria-current="step">Yer</li><li>Saatler</li><li>Ayrıntı</li><li>Gönder</li></ol>
<fieldset class="simdi"><legend tabindex="-1">Neyi koruyalım?</legend><div class="secenekler">{''.join(f'<label><input type="radio" name="tur" value="{t}" data-id="{i}" data-ad="Korunacak yer" required>{t}</label>' for i, t in turler)}</div></fieldset>
<fieldset><legend tabindex="-1">Hangi gün ve saatlerde?</legend><div class="plan"><div class="sol">
  <div class="secenekler kisa" role="group" aria-label="Günler">{''.join(f'<label><input type="checkbox" name="gun" value="{g}" checked>{g}</label>' for g in gunler)}</div>
  <div class="saatler">{alan('bas', 'Başlangıç', f'<select id="bas">{saatler(0)}</select>')}{alan('son', 'Bitiş', f'<select id="son">{saatler(0)}</select>')}{alan('nokta', 'Kapı veya nöbet yeri', '<input id="nokta" type="number" min="1" max="20" value="1" inputmode="numeric">')}</div>
  <p class="kucuk" style="margin:0">Emin değilseniz böyle bırakın, keşifte birlikte belirleriz.</p>
  <input type="hidden" id="plan-ozet" data-ad="Saatler"></div>
  <div><div class="hafta" aria-hidden="true">{''.join(f'<span>{g}</span><div>{"<i></i>" * 24}</div>' for g in gunler)}<span class="saat"><b>00</b><b>06</b><b>12</b><b>18</b><b>24</b></span></div><output for="bas son nokta" id="plan-sonuc"></output></div></div></fieldset>
<fieldset><legend tabindex="-1">Yerinizi anlatın</legend><div class="izgara">{alan('yer', 'İlçe veya semt', gir('yer', 'İlçe veya semt', 'required autocomplete="address-level2" placeholder="Örneğin Eryaman"'))}{alan('basla', 'Ne zaman başlasın?', sec('basla', 'Başlangıç', ['Karar vermedim', 'Hemen', 'Bu ay içinde', 'Önümüzdeki aylarda']))}{alan('not', 'Eklemek istediğiniz (isteğe bağlı)', '<textarea id="not" name="not" rows="3" data-ad="Not" placeholder="Daire sayısı, tur noktası, etkinlik tarihi gibi"></textarea>', True)}</div></fieldset>
<fieldset><legend tabindex="-1">Kime dönüş yapalım?</legend><div class="izgara">{alan('ad', 'Adınız', gir('ad', 'İsim', 'required autocomplete="name"'))}<div class="bariyer" aria-hidden="true"><i></i><b></b></div>{kv('kvkk', 'Yazdıklarınız yalnızca teklif hazırlamak için kullanılır ve WhatsApp üzerinden iletilir.', 'KVKK aydınlatma metni')}{HAZIR}</div></fieldset>
<div class="gezin"><button class="dugme cizgili onceki" type="button" hidden>Geri</button><button class="dugme sonraki-adim" type="button">Devam</button><button class="dugme gonder" type="submit">Mesajı WhatsApp'ta aç</button></div><noscript><p>Form için tarayıcınızda JavaScript açık olmalı. Dilerseniz {TEL} numarasından arayın.</p></noscript>
</form></section>
<section class="bolum bronz-zemin ikili" data-bolum="Telefon"><h2>Konuşmak daha mı kolay?</h2><div><p class="giris">{TEL}</p><p class="durum" data-durum>Pazartesi-Cumartesi 09.00-18.00</p></div></section>'''
yaz('teklif.html', 'Güvenlik Teklifi Alın | 2AS Güvenlik', 'Yeri, saatleri ve ihtiyacı seçin, kaç görevli gerektiğini görün, mesajınız WhatsApp’ta hazır açılsın.', tf, 'teklif')

il = f'''<header class="kapak duz koyu-zemin"><h1>İletişim</h1><p class="giris">{HAT}<br>{EPOSTA}</p><p class="durum" data-durum style="margin-top:22px">Pazartesi-Cumartesi 09.00-18.00</p><div class="dugmeler"><a class="dugme" href="{WA}" target="_blank" rel="noopener">WhatsApp'tan yazın</a><a class="dugme cizgili" href="https://www.google.com/maps/search/?api=1&amp;query=Atat%C3%BCrk+Mah.+Korkmaz+Sk.+No%3A32%2F2+Sincan+Ankara" target="_blank" rel="noopener">Yol tarifi alın</a></div></header>
<section class="bolum ikili dar-sol" data-bolum="Mesaj formu"><div><h2>Bize yazın</h2><p style="margin-top:20px">Müşterimizseniz talebinizi veya şikâyetinizi buradan iletin. Teklif için <a href="teklif.html">teklif sayfasını</a> kullanın.</p></div>
<form class="levha" data-wa="Merhaba, web sitenizden yazıyorum." data-olay="iletişim formu">{alan('konu', 'Konu', sec('konu', 'Konu', ['Mevcut müşteri talebi', 'Şikâyet', 'Ek görevli isteği', 'Diğer'], True))}{alan('iyer', 'Site veya firma adı (isteğe bağlı)', gir('iyer', 'Site veya firma', 'autocomplete="organization"'))}{alan('iad', 'Adınız', gir('iad', 'İsim', 'required autocomplete="name"'), True)}{alan('imesaj', 'Mesajınız', '<textarea id="imesaj" name="imesaj" rows="5" data-ad="Mesaj" required></textarea>', True)}{kv('kvkk', 'Yazdıklarınız yalnızca talebinizi yanıtlamak için kullanılır ve WhatsApp üzerinden iletilir.', 'KVKK aydınlatma metni')}<button class="dugme genis" type="submit">Mesajı WhatsApp'ta aç</button>{HAZIR}</form></section>
<section class="bolum bronz-zemin" data-bolum="Künye"><h2>Firma bilgileri</h2><div class="kunye levha"><div><h3>Adres</h3><p>Atatürk Mah. Korkmaz Sk. No: 32/2<br>06936 Sincan, Ankara</p></div><div><h3>Telefon ve e-posta</h3><p>{TEL}<br>{EPOSTA}</p></div><div><h3>Çalışma saatleri</h3><p>Pazartesi-Cumartesi 09.00-18.00<br>Pazar kapalı</p></div><div><h3>Şirket</h3><p>{UNVAN}<br>{SICIL}</p></div><div><h3>Barındırma</h3><p>Cloudflare, Inc. (ABD)<br>cloudflare.com</p></div></div></section>'''
yaz('iletisim.html', 'İletişim ve Adres, Sincan | 2AS Güvenlik', '2AS Güvenlik: Atatürk Mah. Korkmaz Sk. No: 32/2, Sincan, Ankara. 0538 232 22 49. Pazartesi-Cumartesi 09.00-18.00.', il, 'iletisim', ld=[FIRMA])

ka = kapak('Güvenlik görevlisi olarak katılın', 'Kimlik kartınız varsa birkaç bilgiyle başvurun, uygun bir görev açıldığında arayalım.', duz=True) + f'''
<section class="bolum ikili dar-sol" data-bolum="İş başvurusu"><div><h2>Başvuru</h2><h3 style="margin:36px 0 10px">Kanunun aradığı başlıca şartlar</h3><ul style="display:grid;gap:10px;list-style:disc;padding-left:1.2em"><li>18 yaşını doldurmuş olmak</li><li>Silahsız görev için en az sekiz yıllık ilköğretim veya ortaokul, silahlı görev için en az lise mezunu olmak</li><li>Özel güvenlik temel eğitimini tamamlamış olmak ve geçerli kimlik kartı taşımak</li></ul><p class="kucuk" style="margin-top:16px">Şartların tamamı 5188 sayılı Kanunun 10. maddesindedir.</p></div>
<form class="levha" data-wa="Merhaba, web sitenizden iş başvurusu yapıyorum." data-olay="iş başvurusu">{alan('kad', 'Adınız', gir('kad', 'İsim', 'required autocomplete="name"'))}{alan('kyer', 'Oturduğunuz ilçe', gir('kyer', 'İlçe', 'required autocomplete="address-level2"'))}{alan('kkart', 'Özel güvenlik kimlik kartı', sec('kkart', 'Kimlik kartı', ['Silahsız', 'Silahlı', 'Henüz yok, eğitimdeyim'], True))}{alan('kyil', 'Deneyim', sec('kyil', 'Deneyim', ['Yeni başlıyorum', '1-3 yıl', '4-10 yıl', '10 yıldan fazla']))}{alan('kgorev', 'İstediğiniz görev', sec('kgorev', 'Görev', ['Fark etmez', 'Site', 'Fabrika', 'Plaza veya iş yeri', 'Etkinlik', 'VIP ve makam koruması', 'Alarm izleme']), True)}{kv('aday-aydinlatma', 'Kimlik numarası, sağlık veya sabıka bilgisi yazmayın, gerekirse görüşmede konuşulur.', 'İş başvurusu aydınlatma metni')}<button class="dugme genis" type="submit">Başvuruyu WhatsApp'ta aç</button>{HAZIR}</form></section>'''
yaz('kariyer.html', 'Güvenlik Görevlisi İş Başvurusu, Ankara | 2AS Güvenlik', '2AS Güvenlik’te güvenlik görevlisi olarak çalışmak için başvurun. Site, fabrika, plaza, etkinlik ve VIP görevleri.', ka)

# ---------------- Yasal metinler ----------------
eski = lambda f: open(os.path.join(KOK, '_uretim', f), encoding='utf-8').read().strip()
kvkk = eski('kvkk-metin.html').replace('<tr><td>Hizmet alırsanız', '<tr><td>İletişim formundaki konu, site veya firma adı ve mesajınız</td><td>Talebinizi veya şikâyetinizi sonuçlandırmak</td><td>Sözleşmenin ifası (KVKK 5/2-c), meşru menfaat (KVKK 5/2-f)</td></tr>\n<tr><td>Hizmet alırsanız')
kvkk = kvkk.replace('Teklif formu sitede kayıt tutmaz: yazdıklarınız', '“Siteniz ne kadar güvende?” testindeki cevaplarınız, siz WhatsApp\'ta göndermedikçe tarayıcınızdan çıkmaz. Formlar sitede kayıt tutmaz: yazdıklarınız').replace('teklif formu, telefon, WhatsApp ve e-posta', 'teklif ve iletişim formu, telefon, WhatsApp ve e-posta').replace('{EPOSTA}', EPOSTA).replace('<p>Çerezler için', '<p>İş başvurusu yapıyorsanız <a href="aday-aydinlatma.html">iş başvurusu aydınlatma metnini</a> okuyun.</p>\n<p>Çerezler için')
assert kvkk.count('aday-aydinlatma') == 1 and 'göndermedikçe tarayıcınızdan' in kvkk and 'İletişim formundaki' in kvkk
yaz('kvkk.html', 'KVKK Aydınlatma Metni | 2AS Güvenlik', '2AS Güvenlik formları, telefon, WhatsApp ve e-posta üzerinden alınan kişisel bilgilerin nasıl kullanıldığı.', f'<div class="yasal">{kvkk}</div>')
yaz('cerez.html', 'Çerez Metni | 2AS Güvenlik', '2AS Güvenlik sitesinde kullanılan çerezler ve seçiminizi değiştirme yolu.', f'<div class="yasal">{eski("cerez-metin.html")}</div>')
haklar = re.search(r'<h2>Haklarınız</h2>.*?şikâyette bulunabilirsiniz\.</p>', kvkk, re.S)[0]
aday = f'''<h1>İş başvurusu aydınlatma metni</h1>
<p>Güvenlik görevlisi olarak başvurduğunuzda verdiğiniz bilgilerin nasıl kullanıldığını burada anlatıyoruz. Metin, 6698 sayılı Kişisel Verilerin Korunması Kanununun (KVKK) 10. maddesine göre hazırlanmıştır.</p>
<h2>Veri sorumlusu</h2><p>{UNVAN} (2AS Güvenlik)<br>{SICIL}<br>Atatürk Mah. Korkmaz Sk. No: 32/2, 06936 Sincan, Ankara<br>Telefon: {TEL}<br>E-posta: {EPOSTA}</p>
<h2>Hangi bilgileri, neden alıyoruz?</h2>
<div class="tablo"><table><thead><tr><th>Bilgi</th><th>Amaç</th><th>Hukuki sebep</th></tr></thead><tbody>
<tr><td>Adınız, ilçeniz, WhatsApp numaranız</td><td>Başvurunuzu almak ve sizi aramak</td><td>Sözleşmenin kurulması için gerekli olması (KVKK 5/2-c)</td></tr>
<tr><td>Özel güvenlik kimlik kartınızın türü, deneyiminiz, istediğiniz görev</td><td>Uygun görevi belirlemek</td><td>Sözleşmenin kurulması için gerekli olması (KVKK 5/2-c)</td></tr>
<tr><td>İşe alınmanız hâlinde kanunun istediği belgeler</td><td>5188 sayılı Kanun ve iş mevzuatındaki yükümlülükler</td><td>Kanunda öngörülmesi ve hukuki yükümlülük (KVKK 5/2-a ve 5/2-ç)</td></tr>
</tbody></table></div>
<p>Başvuru sırasında kimlik numarası, sağlık veya ceza mahkûmiyeti bilgisi istemeyiz. Lütfen yazmayın. İşe alım aşamasında gerekirse bu bilgiler için ayrıca bilgilendirilirsiniz.</p>
<h2>Nasıl topluyoruz?</h2><p>Başvuru formu sitede kayıt tutmaz. Yazdıklarınız tarayıcınızda bir mesaja çevrilir ve ancak siz WhatsApp'ta göndere basarsanız bize ulaşır.</p>
<h2>Kimlere aktarılır?</h2><p>Mesajınız, yurt dışında yerleşik Meta ve WhatsApp şirketlerinin altyapısından geçer. İstemezseniz telefonla veya ofisimize gelerek başvurabilirsiniz. İşe alınırsanız kanunun zorunlu kıldığı kurumlara bildirim yapılır.</p>
<h2>Ne kadar saklarız?</h2><p>Başvurunuzu, değerlendirme için gerekli olduğu sürece saklarız. Amaç ortadan kalktığında veya siz istediğinizde, kanunun saklamayı zorunlu kıldığı bilgiler dışında sileriz.</p>
{haklar}
<p>Metin tarihi: 02.01.2027</p>'''
yaz('aday-aydinlatma.html', 'İş Başvurusu Aydınlatma Metni | 2AS Güvenlik', 'İş başvurusu sırasında verilen kişisel bilgilerin nasıl kullanıldığı.', f'<div class="yasal">{aday}</div>')
yaz('404.html', 'Sayfa bulunamadı | 2AS Güvenlik', 'Aradığınız sayfa bulunamadı.', kapak('Bu kapı kapalı', 'Aradığınız sayfa taşınmış veya hiç olmamış olabilir.', duz=True, ek='<div class="dugmeler"><a class="dugme" href="index.html">Ana sayfaya dönün</a><a class="dugme cizgili" href="iletisim.html">Bize yazın</a></div>'))

# Bağlantı kontrolü
for f in SAYFALAR:
    s = open(os.path.join(KOK, f), encoding='utf-8').read()
    for h in re.findall(r'(img/[^" ]+) \d+w', s) + re.findall(r'(?:href|src|srcset)="([^"#: ]+)(?:#[^"]*)?"', s):
        assert os.path.exists(os.path.join(KOK, h)), (f, h)

# Dosya değişince adresi de değişir (?v=...), tarayıcı eski görseli veya kodu göstermez
@functools.cache
def surum(f): return f + '?v=' + hashlib.md5(open(os.path.join(KOK, f), 'rb').read()).hexdigest()[:6]
for f in SAYFALAR:
    s = open(os.path.join(KOK, f), encoding='utf-8').read()
    s = re.sub(r'(?<=[" ])(img/[\w-]+\.(?:webp|svg)|\w[\w-]*\.(?:css|js))(?=[" ])', lambda m: surum(m[1]), s)
    open(os.path.join(KOK, f), 'w', encoding='utf-8').write(s)
print(len(SAYFALAR), 'sayfa üretildi, bağlantılar tamam')
