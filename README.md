# 2AS Güvenlik web sitesi

- **Kök klasör:** premium sürüm (30.12.2026). 18 sayfa.
- **`surum-1/`:** ilk taslak. Olduğu gibi korunur, değiştirilmez.

`index.html` dosyasını açmak yeterli, kurulum gerekmez.

## Düzen
- `_uretim/icerik.py` metinler, `_uretim/uret.py` sayfa kalıpları. Metin değişince `python3 _uretim/uret.py` çalıştırılır; HTML sayfaları elle düzeltilmez.
- `img/` görseller. Sonu `-k` olanlar telefon için küçük kopyadır (1080 piksel); sonu `-kart` olanlar ana sayfadaki hizmet kartları için telefon kırpımıdır (900x1000). Görsel değişirse kopyaları da yenilenir. `bahce-*` kareleri değişirse `sahne.js` başındaki YATAY ve DIKEY (tabeladaki logonun dört köşesi) yeniden ölçülür; üç kare birbirine hizalı olmalıdır.
- `stil.css` görünüm, `sahne.js` ana sayfa açılışı, `site.js` menü, gece turu, test, referanslar ve formlar.
- Açılış sahnesi iki yolla çalışır. Telefon, tablet ve az hareket isteyenlerde kaydırma yalnızca aşamayı seçer, geçişleri `stil.css` içindeki opacity ve transform geçişleri yapar (Safari'de takılmasın diye). Fareli bilgisayarda WebGL kullanılır. Telefon kurallarına clip-path, mask, blur, geniş gölge ve kaydırmaya bağlı kare kare çizim eklenmez.
- `img/logo-net.webp` tabeladan büyüyen net logodur. `img/logo.svg` değişirse 1204x356 saydam olarak yeniden üretilir.
- `ayar.js` çerez ve ölçüm ayarları. Numaralar boş, hiçbir takip kodu yüklenmez.
- `_uretim/tek_dosya.py cikti.html` bütün siteyi tek dosyalık önizlemeye çevirir.

## Yayın (31.12.2026)
- Canlı adres https://2asguvenlik.com . Cloudflare Pages projesi `2as-guvenlik`, zip ile elle yüklenir (depo bağlı değil). `yayin` dalı canlıdaki sürümün kopyasıdır; `main` kaynak ve önizlemedir (noindex).
- Güncelleme: metni düzelt, `python3 _uretim/uret.py`, `python3 _uretim/yayin.py <yayin dalının klasörü>`, iki dalı gönder, sonra `yayin` klasörünün içini zip yapıp Cloudflare'de Create deployment ile yükle. `yayin` dalındaki dosyalar elle düzeltilmez. Google, Bing ve Yandex doğrulama dosyaları ile IndexNow anahtarı `yayin.py` içinde üretilir, silinmez.
- Ölçüm numarası `ayar.js` içine yazılınca izin penceresi kendiliğinden gelir; aynı anda `_uretim/cerez-metin.html` güncellenir.

## Firmadan beklenen
- E-posta veya KEP adresi, sorumlu kişi, faaliyet izni no, saklama süreleri, tur kontrol cihazı ve rapor biçimi. Yanıt gelene kadar bu satırlar sitede yok.
- Kuruluş yılı, görevli sayısı ve eğitmen bilgisi teyit edilmeden siteye yazılmaz.
- Unvan ve sicil no Ankara Ticaret Odası'nın üye listesinden alındı.
- Telefon 0538 232 22 49 (Furkan, 02.01.2027). WhatsApp şimdilik 0312 276 66 61, firmanın kendi paylaşımından alındı.

Yazı tipleri: Saira ve Hanken Grotesk (SIL OFL, lisanslar `font/` içinde).
