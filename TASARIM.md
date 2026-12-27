# Menü tasarım kuralı

Misafir masada, telefonla, ürünü ve fiyatını saniyeler içinde bulur. Menü bir
liste gibi okunur. Yönetim paneli bu kuralın dışındadır.

## Renk: her birinin tek görevi var

| Ad        | Görev                                      | Kaynak         |
| --------- | ------------------------------------------ | -------------- |
| mist      | sayfa zemini                               | Uzungöl sisi   |
| dew, line | görsel kutusu ve üzerine gelme; ince ayraç | sisin koyusu   |
| ink, moss | ana metin ve fiyat; ikincil metin          | ladin          |
| reed      | arama kutusu ve düğme çerçevesi            | ladin          |
| spruce    | bölüm çizgisi, dolu düğme, odak halkası    | ladin          |
| valley    | yalnızca başlıktaki vadi                   | yamaç          |
| cream     | koyu zeminde metin, keşan şeridi           | logo           |
| kesan     | "buradasın" işareti ve keşan şeridi        | Trabzon keşanı |

Tek vurgu rengi kesan'dır. Fiyatta, etikette, düğmede kullanılmaz.

## Yazı

Alegreya Sans, Arapçada Vazirmatn. İki kalınlık: 500 ve 800. Üç boy:

- 24 px: bölüm başlığı, detayda ad ve fiyat
- 18 px: ürün adı, fiyat (800), gezinti, arama
- 16 px: açıklama, detayda ve aramada kategori adı

Büyük harfli üst başlık yok.

## Boşluk ve köşe

- Boşluk 4 px'in katı: 4, 8, 12, 16, 24, 32, 64.
- Köşe 6 px: görsel, düğme, kutu, pencere. Hap ve daire yok.
- Gölge, degrade geçiş, bulanıklık yok. Keşan şeridi düz renkli çizgilerdir.

## Yoğunluk (`src/lib/menu.ts`)

- large: kahvaltı, ızgara, ana yemek. 128 px görsel, fiyat adın altında.
- photo: diğer yiyecekler, meyve suyu, mojito. 96 px görsel.
- line: kahve, çay, meşrubat, nargile, görselsiz kategori. Ad ve fiyat;
  görsel varsa detayda.

## Kalandar (1-14 Ocak)

Ana tasarımın üstüne gelen tek bölüm: çizim, karşılama, mani, menüdeki
Karadeniz yemekleri. Arama ve kategori şeridi hep üstünde kalır; pencere açmaz,
hareket etmez. Tarih ve ürünler `src/lib/kalandar.ts` içinde, önizleme
`?kalandar=1`.

- Çizim düz renktir; kontur ve gölge yoktur. Mısır sarısı, ahşap ve ten rengi
  yalnızca çizimde; kesan burada oyuncunun keşanıdır.
- Mani yöre ağzıyla aynen yazılır. Menüde olmayan yemek, etkinlik, ikram yazılmaz.

## Metin

Yalnızca işe yarayan cümle. Slogan, emoji, "Yeni" hapı ve doğrulanmamış bilgi
(tarih, ödül, malzeme, hikâye) yazılmaz. Yeni ürünler menü başında bir bölümdür.
