/* Ölçüm ve çerez ayarları. Hesaplar firma adına açılınca numaralar buraya yazılır, onizleme satırı silinir. */
window.FIUP_OLCUM = {
  ga4: '', clarity: '', metaPixel: '', googleAds: '', adsDonusum: {},
  cerezMetni: 'cerez.html', haricYollar: [],
  onizleme: true, // Taslakta yalnızca pencere görünür, hiçbir takip kodu yüklenmez.
  bekle: function (goster) { // Ana sayfada pencere açılış sahnesinin üstüne binmesin.
    if (!document.getElementById('sahne') || window.sahneBitti) goster();
    else addEventListener('sahne-bitti', goster, { once: true });
  }
};
