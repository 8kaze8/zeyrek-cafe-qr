# Menü tasarım kuralı

Misafir masada, telefonla, ürünü ve fiyatını saniyeler içinde bulur. Yönetim
paneli bu kuralın dışındadır.

## Fikir: menüde Kalandar gezmek

Uzungöl'de gece. Oyuncular kapı kapı gezer, her kategori bir evdir. Karakonçilo
bulunulan evin önüne yürür, uğranan evin ışığı yanar. Gece ateş başında biter.

Tek ayar: `src/lib/kalandar.ts` içinde `KALANDAR_ACIK`. `false` olunca menü
gündüz hâline döner; ürünler, kartlar ve gezinti aynı kalır. Önizleme:
`?kalandar=1` ve `?kalandar=0`.

## Renk: her birinin tek görevi var

Değerler `src/index.css` içinde, gündüz ve gece için ayrı. Metin/zemin en az
4.5:1.

| Ad            | Görev                                           |
| ------------- | ----------------------------------------------- |
| mist, surface | sayfa zemini; arama kutusu ve pencere           |
| dew, line     | görsel kutusu ve üzerine gelme; ince ayraç      |
| ink, moss     | ana metin; ikincil metin                        |
| reed          | arama kutusu ve düğme çerçevesi, metinde değil  |
| spruce        | odak halkası, gündüz bölüm çizgisi              |
| burada        | "buradasın" işareti: gündüz keşan, gece pencere |
| fiyat         | fiyat: gündüz ink, gece pencere ışığı           |
| cream, kesan  | logonun kremi, koyu zeminde metin; keşan şeridi |

Gecede sıcak sarı yalnızca ışık, fiyat, seçili yer ve odaktır.

## Yazı

- Rakkas: yalnızca mani ve kategori adı. Latin ve Arap harfleri aynı elden.
  "İ" yazı tipinde yoktu, kendi parçalarından eklendi.
- Alegreya Sans, Arapçada Vazirmatn: geri kalan her şey, 500 ve 800.
- Boylar: 32 kategori, 24 büyük kart ve detay, 18 ürün ve fiyat, 16 açıklama.

## Boşluk ve köşe

- Boşluk 4 px'in katı. Köşe 6 px. Hap, gölge, bulanıklık, renk geçişi yok.

## Ürün kartı

Görseller 1200x1200 kare, sıcak ışık, ahşap ya da taş yüzey. Yazı görselin
altında durur, üstüne binmez. Ürün görselin ortasında olmalı: büyük kart
kenarlardan kırpar.

- large (kahvaltı, ızgara, ana yemek): ilk ürün büyük kart, kalanı kare.
- photo (diğer yiyecekler, meyve suyu, mojito): kare kartlar.
- line (kahve, çay, meşrubat, nargile, görselsiz kategori): ad ve fiyat.

Kalandar'da Kuymak ve Akçaabat Köfte kendi kategorilerinin başına geçer.

## Çizim ve hareket

- Düz renk SVG; kontur, parıltı, sürekli kar yok. Oyuncular kaynağa uyar:
  karadeniz.gov.tr/torenler-8.
- Açılış bir kez oynar, üç saniyede biter, dokunmayı engellemez.
  `prefers-reduced-motion` açıksa son hâliyle durur.

## Metin

Mani yöre ağzıyla aynen yazılır. Menüde olmayan yemek, etkinlik, ikram, indirim
yazılmaz. Slogan ve emoji yok.
