import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { flushSync } from "react-dom";
import clsx from "clsx";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { LayoutList, Search, X } from "lucide-react";
import translations from "../../translations.json";
import { CategoryIndex } from "../components/menu/CategoryIndex";
import { CategoryTabs } from "../components/menu/CategoryTabs";
import { KalandarSection } from "../components/menu/KalandarSection";
import { MenuHeader } from "../components/menu/MenuHeader";
import { ProductImage } from "../components/menu/ProductImage";
import { ProductRow } from "../components/menu/ProductRow";
import { ProductSheet } from "../components/menu/ProductSheet";
import { Sheet } from "../components/menu/Sheet";
import { fetchCategories, fetchProducts } from "../lib/firebase-admin";
import { formatPrice } from "../lib/format";
import {
  findRegionalProducts,
  isKalandar,
  KALANDAR_PARAM,
} from "../lib/kalandar";
import {
  buildSections,
  findNewProducts,
  localName,
  rowDensity,
  searchSections,
} from "../lib/menu";
import { readMenuCache, writeMenuCache, type MenuData } from "../lib/menuCache";
import type { Language, Product } from "../types/menu";

const LANGUAGE_KEY = "selectedLanguage";
/** Açık ürün adreste durur; telefonun geri tuşu pencereyi kapatır. */
const PRODUCT_PARAM = "urun";

function isLanguage(value: string | null): value is Language {
  return value === "tr" || value === "en" || value === "ar";
}

/** Kayıtlı dil, yoksa cihaz dili, o da desteklenmiyorsa Türkçe. */
function getInitialLanguage(): Language {
  try {
    const stored = localStorage.getItem(LANGUAGE_KEY);
    if (isLanguage(stored)) return stored;
  } catch {
    // depolama kapalı → cihaz diline bak
  }
  const device = (navigator.language || "").slice(0, 2).toLowerCase();
  return isLanguage(device) ? device : "tr";
}

const headingId = (categoryId: string) => `kategori-${categoryId}`;

export function MenuPage() {
  const [language, setLanguage] = useState<Language>(getInitialLanguage);
  const [data, setData] = useState<MenuData | null>(readMenuCache);
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState("");
  const [indexOpen, setIndexOpen] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);

  const [searchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();

  const barRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  // Önbellekteki menü hemen görünür, tazesi arkadan gelir.
  const load = useCallback(async () => {
    setFailed(false);
    try {
      const [categories, products] = await Promise.all([
        fetchCategories(),
        fetchProducts(),
      ]);
      setData({ categories, products });
      writeMenuCache({ categories, products });
    } catch {
      setFailed(true);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useLayoutEffect(() => {
    const root = document.documentElement;
    root.lang = language;
    root.dir = language === "ar" ? "rtl" : "ltr";
    document.title = translations.page_title[language];
    try {
      localStorage.setItem(LANGUAGE_KEY, language);
    } catch {
      // depolama kapalı → seçim bu ziyaretle sınırlı kalır
    }
    return () => {
      // Panel her zaman Türkçe ve soldan sağa.
      root.lang = "tr";
      root.dir = "ltr";
    };
  }, [language]);

  const sections = useMemo(
    () => (data ? buildSections(data.categories, data.products) : []),
    [data]
  );
  const newProducts = useMemo(() => findNewProducts(sections), [sections]);
  const kalandarPreview = searchParams.get(KALANDAR_PARAM);
  const kalandar = useMemo(
    () => isKalandar(kalandarPreview),
    [kalandarPreview]
  );
  const regionalProducts = useMemo(
    () => findRegionalProducts(sections),
    [sections]
  );
  const searching = query.trim() !== "";
  const results = useMemo(
    () => searchSections(sections, query),
    [sections, query]
  );

  // Kaydırdıkça bulunulan kategoriyi izle.
  useEffect(() => {
    if (searching || sections.length === 0) {
      setActiveId(null);
      return;
    }
    let frame = 0;
    const update = () => {
      frame = 0;
      const root = document.documentElement;
      const line = (barRef.current?.offsetHeight ?? 0) + 24;
      let current: string | null = null;
      for (const { category } of sections) {
        const heading = document.getElementById(headingId(category.id));
        if (heading && heading.getBoundingClientRect().top <= line)
          current = category.id;
      }
      // Son bölüm ekranı doldurmasa da sayfa sonunda işaretlensin.
      if (
        window.scrollY > 0 &&
        window.scrollY + window.innerHeight >= root.scrollHeight - 2
      )
        current = sections[sections.length - 1].category.id;
      setActiveId(current);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [sections, searching]);

  // Doğrudan atlar: 170 ürün boyunca kaydırma animasyonu hem yavaş olur hem
  // aradaki bütün görselleri indirtir.
  const goToCategory = (categoryId: string) => {
    flushSync(() => {
      setIndexOpen(false);
      setQuery("");
    });
    const heading = document.getElementById(headingId(categoryId));
    heading?.scrollIntoView({ block: "start" });
    heading?.focus({ preventScroll: true });
  };

  const changeQuery = (value: string) => {
    const wasSearching = searching;
    flushSync(() => setQuery(value));
    if (wasSearching !== (value.trim() !== ""))
      menuRef.current?.scrollIntoView({ block: "start" });
  };

  // Adresteki öbür parametreler (Kalandar önizlemesi) korunur.
  const openProduct = (product: Product) => {
    const params = new URLSearchParams(searchParams);
    params.set(PRODUCT_PARAM, product.id);
    navigate({ search: params.toString() }, { state: { fromMenu: true } });
  };
  const closeProduct = () => {
    if (location.state?.fromMenu) {
      navigate(-1);
      return;
    }
    const params = new URLSearchParams(searchParams);
    params.delete(PRODUCT_PARAM);
    navigate({ search: params.toString() }, { replace: true });
  };

  const openId = searchParams.get(PRODUCT_PARAM);
  const openSection = openId
    ? sections.find((s) => s.products.some((p) => p.id === openId))
    : undefined;
  const openedProduct = openSection?.products.find((p) => p.id === openId);

  const listClass = "grid lg:grid-cols-2 lg:gap-x-8";

  return (
    <div className="menu min-h-screen bg-mist font-menu text-base text-ink">
      <a href="#menu" className="skip-link">
        {translations.skip_to_menu[language]}
      </a>
      <MenuHeader language={language} onLanguageChange={setLanguage} />

      <div
        ref={barRef}
        className="sticky top-0 z-20 border-b border-line bg-mist"
      >
        <div className="mx-auto max-w-6xl">
          <div className="flex gap-2 px-4 pt-2 lg:max-w-[720px] lg:py-3 lg:ps-[272px]">
            <div role="search" className="relative min-w-0 flex-1">
              <Search
                className="pointer-events-none absolute start-3 top-3 h-5 w-5 text-moss"
                aria-hidden="true"
              />
              <input
                ref={searchRef}
                type="search"
                enterKeyHint="search"
                autoComplete="off"
                value={query}
                onChange={(e) => changeQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Escape") changeQuery("");
                  if (e.key === "Enter") e.currentTarget.blur();
                }}
                aria-label={translations.search_label[language]}
                placeholder={translations.search_label[language]}
                className={clsx(
                  "h-11 w-full rounded-md border border-reed bg-white ps-10 text-lg text-ink placeholder:text-moss",
                  query ? "pe-11" : "pe-2"
                )}
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    changeQuery("");
                    searchRef.current?.focus();
                  }}
                  aria-label={translations.search_clear[language]}
                  className="absolute end-0 top-0 flex h-11 w-11 items-center justify-center text-ink"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={() => setIndexOpen(true)}
              disabled={sections.length === 0}
              aria-haspopup="dialog"
              className="flex h-11 shrink-0 items-center gap-2 rounded-md border border-reed bg-white px-3 text-lg font-medium lg:hidden"
            >
              <LayoutList className="h-5 w-5" aria-hidden="true" />
              {translations.categories_label[language]}
            </button>
          </div>
          <div className="min-h-[44px] lg:hidden">
            {sections.length > 0 && (
              <CategoryTabs
                sections={sections}
                activeId={activeId}
                language={language}
                onSelect={goToCategory}
              />
            )}
          </div>
        </div>
      </div>

      <div className="mx-auto flex max-w-6xl gap-8 px-4">
        {sections.length > 0 && (
          <nav
            aria-label={translations.categories_label[language]}
            className="sticky top-[69px] hidden max-h-[calc(100vh-69px)] w-56 shrink-0 self-start overflow-y-auto py-6 lg:block"
          >
            <CategoryIndex
              sections={sections}
              activeId={activeId}
              language={language}
              onSelect={goToCategory}
            />
          </nav>
        )}

        <main
          id="menu"
          ref={menuRef}
          tabIndex={-1}
          className="jump-target min-w-0 flex-1 pb-16 outline-none"
        >
          <p role="status" className={searching ? "pt-4 text-moss" : "sr-only"}>
            {searching &&
              results.length > 0 &&
              translations.search_count[language].replace(
                "{count}",
                results.length.toLocaleString(
                  language === "ar" ? "ar-EG" : language
                )
              )}
          </p>

          {!data && !failed && <MenuSkeleton language={language} />}

          {!data && failed && (
            <div className="py-16 text-center">
              <p role="alert" className="text-lg">
                {translations.menu_load_error[language]}
              </p>
              <button
                type="button"
                onClick={load}
                className="mt-4 h-12 rounded-md bg-spruce px-6 text-lg font-extrabold text-cream"
              >
                {translations.retry[language]}
              </button>
            </div>
          )}

          {data && sections.length === 0 && (
            <p className="py-16 text-center text-lg">
              {translations.menu_empty[language]}
            </p>
          )}

          {searching && results.length > 0 && (
            <ul className={listClass}>
              {results.map(({ product, category }) => (
                <ProductRow
                  key={product.id}
                  product={product}
                  language={language}
                  density="photo"
                  categoryName={localName(category, language)}
                  onOpen={openProduct}
                />
              ))}
            </ul>
          )}

          {data && searching && results.length === 0 && (
            <div role="status" className="py-12">
              <p className="text-lg font-extrabold [overflow-wrap:anywhere]">
                {translations.search_empty[language].replace("{query}", () =>
                  query.trim()
                )}
              </p>
              <p className="mt-1 text-lg text-moss">
                {translations.search_empty_hint[language]}
              </p>
            </div>
          )}

          {!searching && kalandar && sections.length > 0 && (
            <KalandarSection
              products={regionalProducts}
              language={language}
              listClass={listClass}
              onOpen={openProduct}
            />
          )}

          {!searching && newProducts.length > 0 && (
            <section aria-labelledby="yeni-gelenler" className="pt-6">
              <h2 id="yeni-gelenler" className="text-2xl font-extrabold">
                {translations.new_items[language]}
              </h2>
              <ul className="mt-3 grid grid-cols-2 gap-4 lg:grid-cols-3">
                {newProducts.map((product) => (
                  <li key={product.id}>
                    <button
                      type="button"
                      onClick={() => openProduct(product)}
                      className="flex w-full flex-col text-start"
                    >
                      {product.image_url && (
                        <ProductImage
                          url={product.image_url}
                          alt=""
                          widths={[240, 400, 600]}
                          sizes="(min-width: 1024px) 280px, 50vw"
                          eager
                          className="mb-2 w-full rounded-md"
                        />
                      )}
                      <span className="text-lg font-medium leading-snug">
                        {localName(product, language)}
                      </span>
                      <span className="price text-lg font-extrabold">
                        {formatPrice(product.price, language)}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {!searching &&
            sections.map(({ category, products }) => (
              <section
                key={category.id}
                aria-labelledby={headingId(category.id)}
                className="pt-8"
              >
                <h2
                  id={headingId(category.id)}
                  tabIndex={-1}
                  className="jump-target border-b-2 border-spruce pb-2 text-2xl font-extrabold leading-tight outline-none"
                >
                  {localName(category, language)}
                </h2>
                <ul className={listClass}>
                  {products.map((product) => (
                    <ProductRow
                      key={product.id}
                      product={product}
                      language={language}
                      density={rowDensity({ category, products })}
                      onOpen={openProduct}
                    />
                  ))}
                </ul>
              </section>
            ))}
        </main>
      </div>

      {indexOpen && (
        <Sheet
          label={translations.categories_label[language]}
          closeLabel={translations.close_button[language]}
          onClose={() => setIndexOpen(false)}
        >
          <div className="px-4 pb-8 pt-4">
            <h2 className="pe-14 text-2xl font-extrabold">
              {translations.categories_label[language]}
            </h2>
            <CategoryIndex
              sections={sections}
              activeId={activeId}
              language={language}
              onSelect={goToCategory}
              className="mt-4 grid grid-cols-2 gap-x-2"
            />
          </div>
        </Sheet>
      )}

      {openedProduct && openSection && (
        <ProductSheet
          key={openedProduct.id}
          product={openedProduct}
          categoryName={localName(openSection.category, language)}
          language={language}
          onClose={closeProduct}
        />
      )}
    </div>
  );
}

function MenuSkeleton({ language }: { language: Language }) {
  return (
    <div role="status" className="pt-8">
      <span className="sr-only">{translations.menu_loading[language]}</span>
      <div className="h-8 w-40 rounded-md bg-dew" />
      {Array.from({ length: 7 }, (_, i) => (
        <div
          key={i}
          className="flex items-center gap-3 border-b border-line py-3"
        >
          <div className="h-5 flex-1 rounded-md bg-dew" />
          <div className="h-5 w-14 rounded-md bg-dew" />
          <div className="aspect-[4/3] w-24 rounded-md bg-dew" />
        </div>
      ))}
    </div>
  );
}
