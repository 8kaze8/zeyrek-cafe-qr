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

Her kategoride tek büyük fotoğraf vardır: fotoğrafı olan ilk ürün. Kalanlar
72 px genişliğinde 4:3 fotoğraflı satırdır.

Fiyat her satırın sonunda, tek sütunda durur. Fotoğraf veritabanındaki
image_url'dir; yoksa ya da açılmazsa yerinde ince belli bardak çizimi durur.
Kategoride hiç fotoğraf yoksa satırlar yalnız ad ve fiyattır.

Listede fotoğrafın 320 ya da 640 px boyu iner, ayrıntıda önce küçük boy görünür,
büyüğü üstüne gelir. Hazır boyların listesi `src/lib/gorsel-boylari.json`;
`node scripts/gorsel-boylari.mjs <boyutlar.json>` ile yenilenir. Listede olmayan
fotoğraf (panelden yeni yüklenen) aslıyla gösterilir. Fotoğraf inene kadar yeri
düz dew rengidir. Ekrandan uzak kategoriler çizilmez; satır boyu değişirse
MenuSections.tsx içindeki ROW_HEIGHT da değişir.

Kalandar'da Kuymak ve Akçaabat Köfte kendi kategorilerinin başına geçer.

## Çizim ve hareket

- Düz renk SVG; kontur, parıltı, sürekli kar yok. Oyuncular kaynağa uyar:
  karadeniz.gov.tr/torenler-8.
- Açılış bir kez oynar, üç saniyede biter, dokunmayı engellemez.
  `prefers-reduced-motion` açıksa son hâliyle durur.

## Metin

Mani yöre ağzıyla aynen yazılır. Menüde olmayan yemek, etkinlik, ikram, indirim
yazılmaz. Slogan ve emoji yok. Tek istisna Karakoncilo ikramıdır.

## Karakoncilo ikramı

Anahtar `src/lib/kalandar.ts` içinde `KARAKONCILO_IKRAM`, varsayılan kapalı.
Kural metni, kapsam, sorular ve süreler `src/lib/ikram.ts` içindedir. Kalandar
kapalıysa ikram da kapalıdır.

- `?ikram=1` önizler ve "Deneme" yazar. `?ikram=yeni` denemenin günlük hakkını
  her açılışta siler.
- Şık yoktur, cevap yazılır. İçinde "kara" geçen doğrudur; kural `judge` içinde.
  Boş ve "siyah, black, أسود" cevapları hak düşürmez. Toplam iki hak.
- Yazılan cevap saklanmaz, gönderilmez.
- Davet fiyat sütununu ve kategori gezinmesini kapatmaz, odağı almaz.
- Ekranda tek Karakoncilo olur: davet gelince sahnedeki ve şeritteki çekilir,
  pencere sürprizi o açılışta oynamaz.
- Günlük hak cihazda durur. Gizli sekme ya da site verisini silmek onu aşar.

## Kalandar çizimleri

- Ağaç baskı dili: düz bıçak kesikleri, eşit olmayan aralıklar, düz renk. `cizim.mjs` üretir.
- Tek ışık açılan kapıdır; aydınlık yüz kapıya bakar, gölge ters yöne düşer.
- Oyuncular: Karakonçilo (koyu post, isli yüz, çan, çivili değnek) ve kadın kılığındaki oyuncu. Ak sakallı, çuvallı, asalı figür kullanılmaz.
- Gezinmedeki kapalı ev kepenklidir; bulunulan kategoride kepenk açılır. Kategori başlığındaki küçük pencerelerde kepenk yoktur, onu büyük pencere anlatır.

## Sıcak ev

- Dışarısı (açılış, üst çubuk, evlerin arası) gece lacivertidir; evin içi, arama sonuçları ve ürün ayrıntısı #2b1b12, ayraç #523723. Geçişi karlı saçak ve ahşap cephe yapar, gradyan yoktur.
- Kategorinin büyük fotoğrafı ahşap penceredir. Fotoğraf inip pencere ekranın ortasına gelince kepenk bir kez açılır (0,7 sn, yalnız transform). Pencereye dokununca kepenk oynar; ayrıntıyı alttaki ad, fiyat ve "Ayrıntılar" açar.
- Azaltılmış harekette kepenk açıktır. Fotoğraf açılmazsa pencerede bardak çizimi durur.
- Bu zeminde fotoğraf brightness .94, saturate .94 ile kısılır.
- Fotoğrafın kenarı ahşaba karışır (`.erit`): çerçeve, köşe ve gölge yok. Küçük fotoğrafta elips, pencerede ve ayrıntıda yalnız köşeye değen geniş elips; hepsinde kısa kenar geçişi. Pencerede geçiş açık kepengin iç kenarından başlar. Maske yazıya ve fiyata değmez.

## Hiza

Ortak kenar 16px (`.kenar`, `--sol`/`--sag`); çentikli telefonda çentik kadar büyür. Ürün adı satır başına, fiyat satır sonuna dayanır; ikisi aynı taban çizgisindedir. Ahşap başlık kenardan 16px taşar, yazısı ve penceresi ortak kenarda kalır.

## Soba

- Yükleme sahnesi paketten önce gelir: `soba/soba.css`, `soba/soba.js`; çizimi `cizim.mjs` üretir, `paket.mjs` gömer.
- Odun yalnız gerçekleşen adım kadar yanar: inen parçalar, çizilen menü, yazı tipleri, sahne görseli. Görünen kor gerçeğin önüne geçmez.
- En az 1,2 sn, en çok yaklaşık 2,5 sn sürer. Oturumda bir kez çıkar; `?soba=1` her zaman gösterir. Hareketi azalt açıkken çıkmaz.
- Paket gecikir ya da çökerse yalın menü (ad ve fiyat, üç dil) görünür.
- Yükleme ekranı onaylandı: yazıları, "Menüye geç" düğmesi, evin yeri ve odun tepkisi değiştirilmez.
- Ana ekran yazıyla değil hareketle anlatır. İlk bakışta yalnız logo, diller, mani, sahne, arama ve kategoriler
  vardır; ipucu, açıklama, rozet, balon eklenmez. "Son baktığınız" Kategoriler penceresindedir.
- Sahne kısa tutulur: ilk ürünün fiyatı 390x844 telefonda ve 1280x800 ekranda kaydırmadan görünür.
- Davet 12 sn'lik tek sıradır: büyük sobanın koru iki kez nefes alır ve birer kıvılcım atar, sonra karanlık
  evlerin camı sırayla kıpırdar. İkisi aynı anda oynamaz. İlk dokunuştan sonra sobanın daveti durur.
  Hareketi azalt açıksa kor sabit parlak durur.
- Kapıdaki sobaya basınca soba esner, odun içeri düşer, alev ve duman artar.
- Köyde iki karanlık ev dokununca yanar; kapıdaki sobaya odun atılır. Kategori evleri yalnız kategoriye götürür.
- Kapıdaki soba odun attıkça harlanır: seviye 0-5, odun atılmazsa 4 sn'de bir iner.
  Alev, ışık, kıvılcım ve duman seviyeyi izler. Duman en çok 8 sabit parçadır.
- Duman yazının arkasından geçer. Yazıyla çakıştığı dar ekranda ve Arapça telefonda koyulaşır, duman yazıyı 4,5:1 altına
  düşürmemeli; geçen kıvılcım bir an düşürebilir.
- Kategori geçişinde kor çubuğu 380 ms sürer, dokunmayı almaz.

## Dil ve yön

- Sayfanın başında tek seçici: Türkçe, English, العربية. Sıra her dilde aynı.
  Seçili dil krem dolgu ve kalın yazıyla ayrılır. Bayrak yok.
- Aramanın yanında ikinci dil düğmesi yoktur. Küçük düğme yalnız ürün ayrıntısındadır (TR, EN, ع).
- "Dili değiştir" görünmez; üç dilde yalnız ekran okuyucu etiketidir.
- Dil değişince ekranın başındaki ürün, arama ve açık ayrıntı yerinde kalır.
- Arapçada düzen sağdan başlar. Logo, fotoğraf ve sahne çizimi aynalanmaz;
  geniş ekranda ev yazının karşısına, sola geçer.

## Garsona göster

- Ürün ayrıntısından listeye eklenir. Ekranda büyük harfle Türkçe ad ve adet,
  altında misafirin dilindeki ad yazar. Tutar ve sipariş düğmesi yoktur.
- Liste yalnız telefonda durur. Boşken alttaki düğme görünmez.

## Kalandar torbası

- Son kategoriden sonra gelir, yalnız Kalandar açıkken. İpi çekene menüden bir
  ürün önerir; ikram ya da indirim değildir, öyle anlaşılacak söz yazılmaz.
- Havuz: aktif ve fiyatı 0'dan büyük ürünler, nargile hariç. Aynı ürün art arda
  çıkmaz. Ad ve fiyat menüden okunur.
- Belirli ürünleri öne almak için `src/lib/torba.ts` içindeki
  `ONE_CIKAN_URUNLER`. Boşken öneri rastgeledir.
- Kodu menünün sonuna yaklaşılınca iner. Hareket ekran dışında durur.
