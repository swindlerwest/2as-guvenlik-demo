# 2AS Güvenlik web sitesi (taslak)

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

## Yayından önce
- Sarı işaretli bilgiler firmadan alınacak: unvan, vergi veya MERSİS no, sorumlu kişi, faaliyet izni no, e-posta, saklama süreleri, barındırma.
- Tur kontrolü ("tom"): kullanılan cihaz ve rapor biçimi firmaya sorulacak. Gece turu kaydı örnektir.
- Hizmet açıklamaları, 18 yıl, 400'ün üzerinde görevli ve eğitmen bilgisi firmaya onaylatılacak.
- `noindex` satırı kaldırılacak, `ayar.js` içindeki `onizleme` satırı silinecek, `og:image` tam adresle yazılacak.
- Fotoğraflar yapay zekâ ile hazırlandı, sitede yazılı. Firmanın gerçek fotoğrafları gelirse değiştirilecek.

Yazı tipleri: Saira ve Hanken Grotesk (SIL OFL, lisanslar `font/` içinde).
