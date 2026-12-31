/* Ölçüm ve çerez ayarları. Hesaplar firma adına açılınca numaralar buraya yazılır; o zaman izin penceresi ve alt bilgideki "Çerez ayarları" bağlantısı kendiliğinden gelir, cerez-metin.html de güncellenir. */
window.FIUP_OLCUM = {
  ga4: '', clarity: '', metaPixel: '', googleAds: '', adsDonusum: {},
  cerezMetni: 'cerez.html', haricYollar: [],
  bekle: function (goster) { // Ana sayfada pencere açılış sahnesinin üstüne binmesin.
    if (!document.getElementById('sahne') || window.sahneBitti) goster();
    else addEventListener('sahne-bitti', goster, { once: true });
  }
};
