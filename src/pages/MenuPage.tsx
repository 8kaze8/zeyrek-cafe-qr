import { useState, useEffect, useRef } from "react";
import { CategoryList } from "../components/CategoryList";
import { ProductList } from "../components/ProductList";
import { LanguageSelector } from "../components/LanguageSelector";
import { fetchCategories, fetchProducts } from "../lib/firebase-admin";
import type { Category, Product, Language } from "../types/menu";
import toast from "react-hot-toast";
import logo from "../assets/logo/zeyrek-cafe-logo.png";
import translations from "../../translations.json";
import { PromoModal } from "../components/PromoModal";
import { readMenuCache, writeMenuCache } from "../lib/menuCache";
import { optimizedImage } from "../lib/image";

const BACKGROUND_URL = optimizedImage(
  "https://i.ibb.co/q3c0YP8N/arkaplan.webp",
  {
    width: 1280,
    quality: 70,
  }
);

// Dönen başlık metinleri (sabit). Bileşen dışında tutulunca her render'da
// yeniden oluşmaz ve useEffect bağımlılık uyarısı ortadan kalkar.
const languagePrompts = [
  { text: "Dili seçiniz", lang: "tr" },
  { text: "Choose language", lang: "en" },
  { text: "اختر اللغة", lang: "ar" },
];
const categoryPrompts = [
  { text: "Kategorileri kaydırın", lang: "tr" },
  { text: "Scroll categories", lang: "en" },
  { text: "اسحب التصنيفات", lang: "ar" },
];

export function MenuPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  // localStorage'dan başlat; yoksa sistem/tarayıcı diline göre otomatik seç.
  const getInitialLanguage = (): Language => {
    const stored = localStorage.getItem("selectedLanguage");
    if (stored === "tr" || stored === "en" || stored === "ar") return stored;
    // İlk ziyaret: cihaz diline göre (desteklenen 3 dilden biri).
    const sys = (navigator.language || "").toLowerCase();
    if (sys.startsWith("ar")) return "ar";
    if (sys.startsWith("en")) return "en";
    if (sys.startsWith("tr")) return "tr";
    return "tr"; // desteklenmeyen diller için yerel varsayılan
  };
  const getInitialCategory = () => {
    return localStorage.getItem("selectedCategory") || null;
  };
  const [selectedLanguage, setSelectedLanguage] =
    useState<Language>(getInitialLanguage());
  const [selectedCategory, setSelectedCategory] = useState<string | null>(
    getInitialCategory()
  );
  const [loading, setLoading] = useState(true);
  const [promoOpen, setPromoOpen] = useState(true);

  // Animasyonlu dil başlığı için
  const [promptIndex, setPromptIndex] = useState(0);
  const [fade, setFade] = useState(true);
  const promptTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    promptTimeout.current = setTimeout(() => {
      setFade(false);
      setTimeout(() => {
        setPromptIndex((prev) => (prev + 1) % languagePrompts.length);
        setFade(true);
      }, 400); // fade out süresi
    }, 2200); // gösterim süresi
    return () => {
      if (promptTimeout.current) clearTimeout(promptTimeout.current);
    };
  }, [promptIndex]);

  // Kategori kaydırma başlığı için
  const [catPromptIndex, setCatPromptIndex] = useState(0);
  const [catFade, setCatFade] = useState(true);
  const catPromptTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    catPromptTimeout.current = setTimeout(() => {
      setCatFade(false);
      setTimeout(() => {
        setCatPromptIndex((prev) => (prev + 1) % categoryPrompts.length);
        setCatFade(true);
      }, 400);
    }, 2200);
    return () => {
      if (catPromptTimeout.current) clearTimeout(catPromptTimeout.current);
    };
  }, [catPromptIndex]);

  // Açılış popup'ı içeriği (3 dil). Yeni eklenen iki ürünü tanıtır.
  const promoContent =
    selectedLanguage === "en"
      ? {
          badge: "NEW",
          title: "New Treats",
          subtitle: "Two sweet new stars just joined our menu!",
          actionLabel: "See on the menu",
          items: [
            {
              name: "Chimney Roll",
              price: "450 ₺",
              description:
                "Crispy chimney cake with chocolate, caramel, hazelnuts and fresh berries.",
              imageUrl: "/roll.jpg",
            },
            {
              name: "Bucket Bubble Waffle",
              price: "550 ₺",
              description:
                "Bubble waffle in a bucket with cream, chocolate sauce, fresh fruit and nuts.",
              imageUrl: "/kova-waffle.jpg",
            },
          ],
        }
      : selectedLanguage === "ar"
        ? {
            badge: "جديد",
            title: "نكهات جديدة",
            subtitle: "نجمتان حلوتان جديدتان في قائمتنا!",
            actionLabel: "شاهد في القائمة",
            items: [
              {
                name: "تشيمني رول",
                price: "٤٥٠ ₺",
                description:
                  "كيك المدخنة المقرمش مع الشوكولاتة والكراميل والبندق والتوت الطازج.",
                imageUrl: "/roll.jpg",
              },
              {
                name: "وافل الفقاعات بالدلو",
                price: "٥٥٠ ₺",
                description:
                  "وافل الفقاعات في دلو مع الكريمة وصوص الشوكولاتة والفواكه والمكسرات.",
                imageUrl: "/kova-waffle.jpg",
              },
            ],
          }
        : {
            badge: "YENİ",
            title: "Yeni Lezzetler",
            subtitle: "Menümüze katılan iki tatlı yeni yıldız!",
            actionLabel: "Menüde Gör",
            items: [
              {
                name: "Chimney Roll",
                price: "450 ₺",
                description:
                  "Çıtır kütük pasta; çikolata, karamel, fındık ve taze meyvelerle.",
                imageUrl: "/roll.jpg",
              },
              {
                name: "Kova Waffle",
                price: "550 ₺",
                description:
                  "Kovada baloncuk waffle; krema, çikolata sosu, taze meyve ve fındık.",
                imageUrl: "/kova-waffle.jpg",
              },
            ],
          };

  useEffect(() => {
    // Seçili kategoriyi gelen veriye göre doğrular. Mevcut seçim listede yoksa
    // (kategori silinmiş/yeniden adlandırılmış ya da hiç seçim yok) ilk
    // kategoriye düşer; böylece menü asla "boş" kilitlenmez.
    const pickValidCategory = (
      cats: Category[],
      current: string | null
    ): string | null => {
      if (current && cats.some((c) => c.id === current)) return current;
      return cats.length > 0 ? cats[0].id : null;
    };

    // 1) Önceki ziyaretten kalan veriyi anında göster (varsa) → menü
    //    bekletmeden açılır.
    const cached = readMenuCache();
    if (cached) {
      setCategories(cached.categories);
      setProducts(cached.products);
      setSelectedCategory((prev) => pickValidCategory(cached.categories, prev));
      setLoading(false);
    }

    // 2) Her durumda taze veriyi arka planda çek; ekranı ve cache'i güncelle.
    const loadData = async () => {
      try {
        const [fetchedCategories, fetchedProducts] = await Promise.all([
          fetchCategories(),
          fetchProducts(),
        ]);
        setCategories(fetchedCategories);
        setProducts(fetchedProducts);
        writeMenuCache({
          categories: fetchedCategories,
          products: fetchedProducts,
        });

        // Taze veri otorite: seçimi doğrula, geçersizse kendini onar.
        setSelectedCategory((prev) =>
          pickValidCategory(fetchedCategories, prev)
        );
      } catch {
        // Cache'ten gösterebildiysek sessiz kal; yoksa kullanıcıyı bilgilendir.
        if (!cached)
          toast.error(translations.menu_load_error[selectedLanguage]);
      } finally {
        setLoading(false);
      }
    };

    loadData();
    // Veri dilden bağımsızdır; yalnızca bir kez çekilir. Dil değiştiğinde
    // yeniden çekmeye gerek yok — render sırasında doğru dil alanı seçiliyor.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Dil değişince localStorage'a yaz
  useEffect(() => {
    localStorage.setItem("selectedLanguage", selectedLanguage);
  }, [selectedLanguage]);

  // Kategori değişince localStorage'a yaz
  useEffect(() => {
    if (selectedCategory) {
      localStorage.setItem("selectedCategory", selectedCategory);
    }
  }, [selectedCategory]);

  // Not: Promo modalı yalnızca ilk açılışta gösterilir (promoOpen başlangıçta
  // true). Dil değişince modal içeriği zaten otomatik güncellenir; kapatıldıktan
  // sonra dil değiştirince tekrar açılmaz (eskiden rahatsız edici şekilde açılıyordu).

  const filteredProducts = selectedCategory
    ? products.filter(
        (product) =>
          product.category_id === selectedCategory &&
          (product.is_active ?? true)
      )
    : products.filter((product) => product.is_active ?? true);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#1a1f35] via-[#2a2339] to-[#451a2b] p-6 space-y-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-[#2a304d]/50 rounded w-32"></div>
          <div className="h-12 bg-[#2a304d]/50 rounded-full"></div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-64 bg-[#2a304d]/50 rounded-2xl"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center relative overflow-hidden">
      {/* Promo Modal */}
      <PromoModal
        open={promoOpen}
        onClose={() => setPromoOpen(false)}
        title={promoContent.title}
        subtitle={promoContent.subtitle}
        badge={promoContent.badge}
        items={promoContent.items}
        actionLabel={promoContent.actionLabel}
        isRTL={selectedLanguage === "ar"}
        closeLabel={translations.close_button[selectedLanguage]}
        onAction={() => {
          // Waffle & Krepler kategorisini 3 dilde de ara. Bulunamazsa bile
          // modal HER ZAMAN kapanır (buton asla "ölü" görünmez).
          const matches = (name?: string | null) => {
            const v = (name || "").toLowerCase();
            return v.includes("waffle") || v.includes("وافل");
          };
          const waffleCat = categories.find(
            (cat) =>
              matches(cat.name_tr) ||
              matches(cat.name_en) ||
              matches(cat.name_ar)
          );
          setPromoOpen(false);
          if (waffleCat) setSelectedCategory(waffleCat.id);
        }}
      />
      {/* Background Image */}
      <div
        className="absolute inset-0 z-0 min-h-full w-full bg-repeat-y bg-[length:100%_auto] sm:bg-cover bg-top"
        style={{
          backgroundImage: `url(${BACKGROUND_URL})`,
          minHeight: "100%",
          height: "auto",
        }}
      >
        <div className="absolute inset-0 min-h-full bg-black/10 h-full" />
      </div>

      {/* Content Container */}
      <div className="relative w-full min-h-screen flex flex-col items-center z-10 px-2 sm:px-4">
        {/* Header Section */}
        <div className="relative w-full flex flex-col items-center pt-4 sm:pt-8 pb-4">
          <div className="relative">
            <div className="absolute -inset-1 bg-gradient-to-br from-[#f7e7d3]/5 to-[#4fa3e3]/5 rounded-full blur-xl" />
            <img
              src={logo}
              alt="Zeyrek Cafe Logo"
              className="w-24 h-24 sm:w-32 sm:h-32 md:w-44 md:h-44 object-contain drop-shadow-2xl relative"
              style={{ maxWidth: "100%" }}
            />
          </div>
          <p className="font-display text-base sm:text-lg md:text-xl font-semibold text-cream mb-2 text-center mt-4 sm:mt-6 max-w-md mx-auto leading-relaxed tracking-wide drop-shadow-lg">
            {translations.tagline[selectedLanguage]}
          </p>
        </div>
        {/* Animasyonlu dil başlığı - dil seçicinin hemen üstünde */}
        <div
          className={`mb-1 h-6 flex items-center justify-center w-full transition-opacity duration-700 ease-in-out ${
            fade ? "opacity-100" : "opacity-0"
          }`}
          dir={languagePrompts[promptIndex].lang === "ar" ? "rtl" : "ltr"}
          aria-live="polite"
        >
          <span
            className="text-base font-normal text-[#f7e7d3] drop-shadow-sm tracking-wide select-none"
            style={{
              letterSpacing:
                languagePrompts[promptIndex].lang === "ar" ? 0 : undefined,
            }}
          >
            {languagePrompts[promptIndex].text}
          </span>
        </div>

        {/* Menu Section */}
        <div className="relative w-full max-w-2xl mx-auto px-0 sm:px-4 pb-8 sm:pb-12">
          {/* Menu Header */}
          <div className="flex flex-col sm:flex-row items-center sm:justify-end gap-2 sm:gap-4 mb-4 sm:mb-8">
            <LanguageSelector
              selectedLanguage={selectedLanguage}
              onLanguageChange={setSelectedLanguage}
            />
          </div>

          {/* Categories and Products */}
          <div className="space-y-4 sm:space-y-8">
            <div className="bg-gradient-to-br from-[#2a4c7d]/20 to-[#2a4c7d]/10 backdrop-blur-[2px] rounded-xl sm:rounded-2xl p-1 sm:p-1.5 shadow-lg border border-white/10 overflow-hidden mx-1 sm:mx-0">
              <CategoryList
                categories={categories}
                selectedCategory={selectedCategory}
                onSelectCategory={setSelectedCategory}
                selectedLanguage={selectedLanguage}
                variant="horizontal"
                showEditLabel={false}
              />
            </div>
            {/* Kategori kaydırma animasyonlu başlık - ALTTA */}
            <div
              className={`mt-1 h-6 flex items-center justify-center w-full transition-opacity duration-700 ease-in-out ${
                catFade ? "opacity-100" : "opacity-0"
              }`}
              aria-live="polite"
            >
              <span className="text-base font-normal text-[#f7e7d3] drop-shadow-sm tracking-wide select-none ml-2">
                {categoryPrompts[catPromptIndex].text}
              </span>
              <span className="text-[#f7e7d3] text-lg select-none">
                &#8594;
              </span>
            </div>

            <div className="relative px-1 sm:px-0">
              {/* Boş durum mesajı tek yerden gelir: ProductList kendi boş-durum
                  kartını gösterir (önceden burada da gösterilip mesaj iki kez
                  çıkıyordu). */}
              <ProductList
                products={filteredProducts}
                selectedLanguage={selectedLanguage}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
