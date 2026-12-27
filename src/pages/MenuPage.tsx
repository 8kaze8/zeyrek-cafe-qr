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
import { KalandarFire } from "../components/menu/KalandarFire";
import { MenuHeader } from "../components/menu/MenuHeader";
import { ProductCard } from "../components/menu/ProductCard";
import { ProductRow } from "../components/menu/ProductRow";
import { ProductSheet } from "../components/menu/ProductSheet";
import { Sheet } from "../components/menu/Sheet";
import { fetchCategories, fetchProducts } from "../lib/firebase-admin";
import { isKalandar, KALANDAR_PARAM, regionalFirst } from "../lib/kalandar";
import {
  buildSections,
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

  const kalandar = isKalandar(searchParams.get(KALANDAR_PARAM));
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.toggleAttribute("data-kalandar", kalandar);
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", kalandar ? "#1d4058" : "#3a675b");
    return () => root.removeAttribute("data-kalandar");
  }, [kalandar]);

  const sections = useMemo(() => {
    const built = data ? buildSections(data.categories, data.products) : [];
    return kalandar ? regionalFirst(built) : built;
  }, [data, kalandar]);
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
      const line = (barRef.current?.offsetHeight ?? 0) + 48;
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

  // Uğranan evlerin ışığı yanar; ilk ev baştan yanıktır.
  const activeIndex = Math.max(
    0,
    sections.findIndex((s) => s.category.id === activeId)
  );

  const listClass = "grid lg:grid-cols-2 lg:gap-x-8";

  return (
    <div className="menu min-h-screen bg-mist font-menu text-base text-ink">
      <a href="#menu" className="skip-link">
        {translations.skip_to_menu[language]}
      </a>
      <MenuHeader
        language={language}
        kalandar={kalandar}
        onLanguageChange={setLanguage}
      />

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
                  "h-11 w-full rounded-md border border-reed bg-surface ps-10 text-lg text-ink placeholder:text-moss",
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
              className="flex h-11 shrink-0 items-center gap-2 rounded-md border border-reed bg-surface px-3 text-lg font-medium lg:hidden"
            >
              <LayoutList className="h-5 w-5" aria-hidden="true" />
              {translations.categories_label[language]}
            </button>
          </div>
          <div
            className={clsx(
              "lg:hidden",
              kalandar ? "min-h-[68px]" : "min-h-[44px]"
            )}
          >
            {sections.length > 0 && (
              <CategoryTabs
                sections={sections}
                activeId={activeId}
                language={language}
                kalandar={kalandar}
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
              kalandar={kalandar}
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
                className="mt-4 h-12 rounded-md bg-ink px-6 text-lg font-extrabold text-mist"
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

          {!searching &&
            sections.map((section, i) => {
              const { category, products } = section;
              const density = rowDensity(section);
              return (
                <section
                  key={category.id}
                  aria-labelledby={headingId(category.id)}
                  className={kalandar ? "pt-10 first-of-type:pt-0" : "pt-8"}
                >
                  <div className={kalandar ? "cephe" : undefined}>
                    <h2
                      id={headingId(category.id)}
                      tabIndex={-1}
                      className={clsx(
                        "jump-target min-w-0 font-display text-[32px] leading-tight outline-none",
                        !kalandar && "border-b-2 border-spruce pb-1"
                      )}
                    >
                      {localName(category, language)}
                    </h2>
                    {kalandar && <Windows lit={i <= activeIndex} />}
                  </div>
                  {density === "line" ? (
                    <ul className={listClass}>
                      {products.map((product) => (
                        <ProductRow
                          key={product.id}
                          product={product}
                          language={language}
                          onOpen={openProduct}
                        />
                      ))}
                    </ul>
                  ) : (
                    <ul className="grid grid-cols-2 gap-x-4 gap-y-6 pt-4 lg:grid-cols-4">
                      {products.map((product, n) => (
                        <ProductCard
                          key={product.id}
                          product={product}
                          language={language}
                          lead={
                            n === 0 &&
                            (density === "large" || products.length === 1)
                          }
                          tall={products.length >= 5}
                          onOpen={openProduct}
                        />
                      ))}
                    </ul>
                  )}
                </section>
              );
            })}
        </main>
      </div>

      {kalandar && data && !searching && <KalandarFire language={language} />}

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
              kalandar={kalandar}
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

/** Ev cephesindeki iki pencere. */
function Windows({ lit }: { lit: boolean }) {
  return (
    <svg
      viewBox="0 0 76 36"
      className="h-9 w-[76px] shrink-0"
      aria-hidden="true"
    >
      <path fill="#3d2514" d="M0 0h34v36H0zM42 0h34v36H42z" />
      <path
        className={clsx("pencere", lit && "pencere-yanik")}
        d="M4 4h11v12H4zM19 4h11v12H19zM4 20h11v12H4zM19 20h11v12H19zM46 4h11v12H46zM61 4h11v12H61zM46 20h11v12H46zM61 20h11v12H61z"
      />
    </svg>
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
          <div className="aspect-square w-24 rounded-md bg-dew" />
        </div>
      ))}
    </div>
  );
}
