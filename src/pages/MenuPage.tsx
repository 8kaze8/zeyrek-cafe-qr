import {
  lazy,
  startTransition,
  Suspense,
  useCallback,
  useDeferredValue,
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
import { WaiterBar, WaiterSheet } from "../components/menu/WaiterList";
import { useWaiterList } from "../lib/waiterList";
import { LanguagePicker } from "../components/menu/LanguagePicker";
import { CategoryTabs } from "../components/menu/CategoryTabs";
import { burn, nudge } from "../lib/motion";
import { loadStep, menuFailed, menuReady } from "../lib/soba";
import { KalandarFire } from "../components/menu/KalandarFire";
import { KalandarTorbasi } from "../components/menu/KalandarTorbasi";
import { MenuHeader } from "../components/menu/MenuHeader";
import { MenuSections } from "../components/menu/MenuSections";
import { ProductRow } from "../components/menu/ProductRow";
import { ProductSheet } from "../components/menu/ProductSheet";
import { Sheet } from "../components/menu/Sheet";
import { loadCategories, loadProducts } from "../lib/earlyMenu";
import {
  IKRAM_PARAM,
  ikramMode,
  isKalandar,
  KALANDAR_PARAM,
  regionalFirst,
} from "../lib/kalandar";
import {
  buildSections,
  headingId,
  localName,
  searchSections,
} from "../lib/menu";
import { readMenuCache, writeMenuCache, type MenuData } from "../lib/menuCache";
import type { Language, Product } from "../types/menu";

/** Yalnız ikram açıkken iner; inmezse menü onsuz çalışır. */
const KarakonciloIkram = lazy(() =>
  import("../components/menu/KarakonciloIkram").catch(() => ({
    default: () => <></>,
  }))
);

/** Yalnız misafirin kendi seçimi; soba/soba.js de bunu okur. Eski site algıladığı
 *  dili seçilmiş gibi "selectedLanguage"a yazardı, o kayıt okunmaz. */
const LANGUAGE_KEY = "menuLanguage";
/** Açık ürün adreste durur; telefonun geri tuşu pencereyi kapatır. */
const PRODUCT_PARAM = "urun";
type Panel = "kategori" | "karakoncilo" | "garson";

function isLanguage(value: string | null): value is Language {
  return value === "tr" || value === "en" || value === "ar";
}

/** Misafirin seçtiği dil; seçmediyse cihaz dili Türkçe ya da Arapçaysa o,
 *  diğer bütün dillerde İngilizce. soba/soba.js aynı kuralı uygular. */
function getInitialLanguage(): Language {
  try {
    const stored = localStorage.getItem(LANGUAGE_KEY);
    if (isLanguage(stored)) return stored;
  } catch {
    // depolama kapalı → cihaz diline bak
  }
  const device = (navigator.language || "").toLowerCase().split(/[-_]/)[0];
  return isLanguage(device) ? device : "en";
}

const CATEGORY_KEY = "selectedCategory";
/** Firebase bağlantı yokken hata vermeden bekler; misafir beklemesin. */
const LOAD_TIMEOUT = 10000;

export function MenuPage() {
  const [language, setLanguage] = useState<Language>(getInitialLanguage);
  const [data, setData] = useState<MenuData | null>(readMenuCache);
  const shownRef = useRef(data);
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState("");
  const [activeId, setActiveId] = useState<string | null>(null);

  const [searchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();

  // Pencereler geçmişte bir adımdır: telefonun geri tuşu önce
  // pencereyi kapatır. Öbür kapatma yolları da aynı adımı geri alır.
  const panel: Panel | null = location.state?.panel ?? null;
  const leaving = useRef(false);
  const afterClose = useRef<(() => void) | null>(null);
  const openPanel = (next: Panel) => {
    // Sayfa pencerenin altında kıpırdamaz; tarayıcı kaydırmayı geri yüklemesin.
    window.history.scrollRestoration = "manual";
    navigate({ search: location.search }, { state: { panel: next } });
  };
  /** Üst üste dokunuş iki adım geri gidip menüden çıkarmasın. */
  const goBack = (then?: () => void) => {
    if (leaving.current) return;
    leaving.current = true;
    afterClose.current = then ?? null;
    navigate(-1);
  };
  useLayoutEffect(() => {
    leaving.current = false;
    if (panel) return;
    const then = afterClose.current;
    afterClose.current = null;
    // Pencere kapanıp odağı geri verdikten sonra çalışır.
    if (then) queueMicrotask(then);
    // Hemen "auto" yapılırsa iPhone eski konumu geri yükler, kategoriye gidilmez.
    const timer = setTimeout(() => {
      window.history.scrollRestoration = "auto";
    }, 300);
    return () => clearTimeout(timer);
  }, [location.key, panel]);

  const [lastId] = useState(() => {
    try {
      return localStorage.getItem(CATEGORY_KEY);
    } catch {
      return null;
    }
  });
  useEffect(() => {
    if (!activeId) return;
    try {
      localStorage.setItem(CATEGORY_KEY, activeId);
    } catch {
      /* depolama kapalı */
    }
  }, [activeId]);
  // Dil değişince satır boyları değişir; ekranın başındaki ürün yerinde kalsın.
  const changeLanguage = (next: Language) => {
    try {
      localStorage.setItem(LANGUAGE_KEY, next);
    } catch {
      // depolama kapalı → seçim bu ziyaretle sınırlı kalır
    }
    const bar = barRef.current?.getBoundingClientRect().bottom ?? 0;
    const heading = activeId && document.getElementById(headingId(activeId));
    const list = heading ? heading.closest("section") : menuRef.current;
    const anchor =
      window.scrollY > 0 && (heading || searching)
        ? [...(list?.querySelectorAll("h2, li") ?? [])].find(
            (row) => row.getBoundingClientRect().bottom > bar + 8
          )
        : null;
    const before = anchor ? anchor.getBoundingClientRect().top : 0;
    flushSync(() => setLanguage(next));
    if (anchor) window.scrollBy(0, anchor.getBoundingClientRect().top - before);
  };

  const barRef = useRef<HTMLDivElement>(null);
  const emberRef = useRef<HTMLSpanElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  // Önbellekteki menü hemen görünür, tazesi arkadan gelir.
  const load = useCallback(async () => {
    setFailed(false);
    // Geç gelen veri yine de ekrana çıkar.
    const timer = setTimeout(() => setFailed(true), LOAD_TIMEOUT);
    const counted = <T,>(value: T) => {
      loadStep();
      return value;
    };
    try {
      const [categories, products] = await Promise.all([
        loadCategories().then(counted),
        loadProducts().then(counted),
      ]);
      const fresh = { categories, products };
      // Önbellektekiyle aynıysa menü yeniden çizilmez.
      if (JSON.stringify(fresh) === JSON.stringify(shownRef.current)) return;
      shownRef.current = fresh;
      startTransition(() => setData(fresh));
      writeMenuCache(fresh);
    } catch {
      setFailed(true);
    } finally {
      clearTimeout(timer);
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
    return () => {
      // Panel her zaman Türkçe ve soldan sağa.
      root.lang = "tr";
      root.dir = "ltr";
    };
  }, [language]);

  const kalandar = isKalandar(searchParams.get(KALANDAR_PARAM));
  const ikram = ikramMode(kalandar, searchParams.get(IKRAM_PARAM));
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
  useLayoutEffect(() => {
    if (data) menuReady();
    else if (failed) menuFailed();
  }, [data, failed]);
  // Listeye eklenip sonra menüden kalkan ürün gösterilmez.
  const waiterList = useWaiterList();
  const waiterItems = useMemo(
    () =>
      sections
        .flatMap((section) => section.products)
        .filter((product) => waiterList[product.id])
        .map((product) => ({ product, count: waiterList[product.id] })),
    [sections, waiterList]
  );
  // Liste boşalınca penceresi de kapanır.
  const waiterEmpty = panel === "garson" && !!data && waiterItems.length === 0;
  useEffect(() => {
    if (waiterEmpty)
      goBack(() => {
        if (document.activeElement === document.body)
          menuRef.current?.focus({ preventScroll: true });
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- goBack her çizimde yenilenir
  }, [waiterEmpty]);

  // Kutudaki harf hemen görünür, liste hemen ardından yetişir.
  const search = useDeferredValue(query);
  const searching = search.trim() !== "";
  const results = useMemo(
    () => searchSections(sections, search),
    [sections, search]
  );

  // Kaydırdıkça bulunulan kategoriyi izle.
  useEffect(() => {
    if (searching || sections.length === 0) {
      setActiveId(null);
      return;
    }
    const last = sections[sections.length - 1].category.id;
    const crossing = new Set<string>();
    let beyond: string | null = null;
    let atEnd = false;
    let observers: IntersectionObserver[] = [];
    const show = () =>
      setActiveId(
        // Son bölüm ekranı doldurmasa da sayfa sonunda işaretlensin.
        atEnd
          ? last
          : (sections.find((s) => crossing.has(s.category.id))?.category.id ??
              beyond)
      );
    const observe = () => {
      observers.forEach((o) => o.disconnect());
      crossing.clear();
      // Yapışkan çubuğun altındaki tek piksellik çizgiyi geçen bölüm okunuyordur.
      const heading = document.getElementById(headingId(last));
      const inset =
        (heading?.getBoundingClientRect().top ?? 0) -
        (heading?.closest("section")?.getBoundingClientRect().top ?? 0);
      const line = Math.round((barRef.current?.offsetHeight ?? 0) + 48 - inset);
      const lineObserver = new IntersectionObserver(
        (entries) => {
          for (const { target, isIntersecting } of entries) {
            const id = (target as HTMLElement).dataset.kategori!;
            if (isIntersecting) crossing.add(id);
            else crossing.delete(id);
          }
          show();
        },
        {
          rootMargin: `${-line}px 0px ${line + 1 - window.innerHeight}px 0px`,
        }
      );
      menuRef.current
        ?.querySelectorAll("section[data-kategori]")
        .forEach((section) => lineObserver.observe(section));
      // Alanı aşağı doğru sınırsızdır: son bölüm yalnız çizginin üstünde
      // kalınca çıkar, sayfa sonundan tek hamlede başa atlanınca geri girer.
      const beyondObserver = new IntersectionObserver(
        (entries) => {
          beyond = entries[entries.length - 1].isIntersecting ? null : last;
          show();
        },
        { rootMargin: `${-line}px 0px 1000000px 0px` }
      );
      const lastSection = heading?.closest("section");
      if (lastSection) beyondObserver.observe(lastSection);
      const endObserver = new IntersectionObserver(([entry]) => {
        atEnd = entry.isIntersecting && window.scrollY > 0;
        show();
      });
      if (endRef.current) endObserver.observe(endRef.current);
      observers = [lineObserver, beyondObserver, endObserver];
    };
    observe();
    window.addEventListener("resize", observe);
    return () => {
      observers.forEach((o) => o.disconnect());
      window.removeEventListener("resize", observe);
    };
  }, [sections, searching]);

  // Doğrudan atlar: 170 ürün boyunca kaydırma animasyonu hem yavaş olur hem
  // aradaki bütün görselleri indirtir.
  const goToCategory = (categoryId: string) => {
    jumpTo.current = categoryId;
    setQuery("");
    // Aramadan çıkılıyorsa liste geri gelince atlanır (aşağıdaki etki).
    if (!searching) jump();
  };
  const jumpTo = useRef<string | null>(null);
  const jump = () => {
    const heading = document.getElementById(headingId(jumpTo.current ?? ""));
    jumpTo.current = null;
    heading?.scrollIntoView({ block: "start" });
    heading?.focus({ preventScroll: true });
    burn(emberRef.current);
    nudge(heading?.closest("section")?.lastElementChild, "translateY(14px)");
  };

  // Aramaya girince ve çıkınca liste değişir: başından okunur.
  const wasSearching = useRef(false);
  useLayoutEffect(() => {
    if (wasSearching.current === searching) return;
    wasSearching.current = searching;
    if (jumpTo.current) jump();
    else menuRef.current?.scrollIntoView({ block: "start" });
  }, [searching]);

  // Adresteki öbür parametreler (Kalandar önizlemesi) korunur.
  // Kimliği sabit kalır: ürün açılınca listedeki 164 ürün yeniden çizilmez.
  const openRef = useRef<(product: Product) => void>(() => {});
  useLayoutEffect(() => {
    openRef.current = (product) => {
      const params = new URLSearchParams(searchParams);
      params.set(PRODUCT_PARAM, product.id);
      navigate({ search: params.toString() }, { state: { fromMenu: true } });
    };
  });
  const openProduct = useCallback(
    (product: Product) => openRef.current(product),
    []
  );
  const closeProduct = () => {
    if (location.state?.fromMenu) {
      goBack();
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

  return (
    <div className="menu min-h-screen bg-mist font-menu text-base text-ink">
      <a
        href="#menu"
        className="skip-link"
        onClick={(e) => {
          e.preventDefault();
          menuRef.current?.scrollIntoView();
          menuRef.current?.focus();
        }}
      >
        {translations.skip_to_menu[language]}
      </a>
      <MenuHeader
        language={language}
        kalandar={kalandar}
        onLanguageChange={changeLanguage}
      />

      <div
        ref={barRef}
        className="cubuk sticky top-0 z-20 border-b border-line bg-mist"
      >
        {kalandar && (
          <span ref={emberRef} aria-hidden="true" className="kor-cubugu" />
        )}
        <div className="cubuk-ic mx-auto max-w-6xl">
          <div className="kenar flex flex-wrap gap-2 py-2 lg:py-3 lg:ps-[272px]">
            <div role="search" className="relative min-w-0 flex-[1_1_7.5rem]">
              <Search
                className="pointer-events-none absolute start-2.5 top-3 h-5 w-5 text-moss"
                aria-hidden="true"
              />
              <input
                ref={searchRef}
                type="search"
                enterKeyHint="search"
                autoComplete="off"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Escape") setQuery("");
                  if (e.key === "Enter") e.currentTarget.blur();
                }}
                aria-label={translations.search_label[language]}
                placeholder={translations.search_label[language]}
                className={clsx(
                  "min-h-[2.75rem] w-full rounded-md border border-reed bg-surface ps-9 text-base min-[360px]:text-lg sm:ps-10 text-ink placeholder:text-moss",
                  query ? "pe-11" : "pe-1"
                )}
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    searchRef.current?.focus();
                  }}
                  aria-label={translations.search_clear[language]}
                  className="absolute end-0 top-0 flex h-11 w-11 items-center justify-center text-ink"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
          <div
            className={clsx(
              "flex lg:hidden",
              kalandar ? "min-h-[66px]" : "min-h-[44px]"
            )}
          >
            <button
              type="button"
              onClick={() => openPanel("kategori")}
              disabled={sections.length === 0}
              aria-haspopup="dialog"
              className="flex min-w-[2.75rem] shrink-0 flex-col items-center justify-end border-b-[3px] border-b-transparent border-e border-e-line pe-3 ps-[var(--bas)] text-base leading-[1.7875]"
            >
              <LayoutList className="my-[3px] h-6 w-6" aria-hidden="true" />
              {translations.categories_label[language]}
            </button>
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

      {ikram && sections.length > 0 && (
        <Suspense fallback={null}>
          <KarakonciloIkram
            mode={ikram}
            language={language}
            busy={
              searching ||
              (panel !== null && panel !== "karakoncilo") ||
              !!openedProduct
            }
            open={panel === "karakoncilo"}
            onOpen={() => openPanel("karakoncilo")}
            onClose={() =>
              goBack(() => {
                // Davet gittiyse klavye odağı sayfanın başına düşmesin.
                if (document.activeElement === document.body)
                  menuRef.current?.focus({ preventScroll: true });
              })
            }
          />
        </Suspense>
      )}

      <div className="kenar mx-auto flex max-w-6xl gap-8">
        {/* Menü gelince içerik yana kaymasın. */}
        {!data && !failed && (
          <div className="-ms-2 hidden w-[232px] shrink-0 lg:block" />
        )}
        {sections.length > 0 && (
          <nav
            aria-label={translations.categories_label[language]}
            className="sticky top-[69px] hidden -ms-2 max-h-[calc(100vh-69px)] w-[232px] supports-[height:100dvh]:max-h-[calc(100dvh-69px)] shrink-0 self-start overflow-y-auto py-6 lg:block"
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

          {!data && !failed && (
            <MenuSkeleton language={language} kalandar={kalandar} />
          )}

          {!data && failed && (
            <div className="py-16 text-center">
              <p role="alert" className="text-lg">
                {translations.menu_load_error[language]}
              </p>
              <button type="button" onClick={load} className="dugme-ana mt-4">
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
            <ul className="sonuclar grid lg:grid-cols-2 lg:gap-x-8 lg:[&>li:only-child]:col-span-2">
              {results.map(({ product, category }) => (
                <ProductRow
                  key={product.id}
                  product={product}
                  language={language}
                  photo
                  categoryName={localName(category, language)}
                  onOpen={openProduct}
                />
              ))}
            </ul>
          )}

          {data && searching && results.length === 0 && (
            <div role="status" className="py-12">
              <p className="text-lg [overflow-wrap:anywhere]">
                {translations.search_empty[language].replace("{query}", () =>
                  search.trim()
                )}
              </p>
              <p className="mt-1 text-lg text-moss">
                {translations.search_empty_hint[language]}
              </p>
            </div>
          )}

          {/* Arama sırasında yerinde bekler, dönünce baştan kurulmaz. */}
          <div hidden={searching}>
            <MenuSections
              sections={sections}
              language={language}
              kalandar={kalandar}
              quiet={ikram !== null}
              onOpen={openProduct}
            />
            {kalandar && sections.length > 0 && (
              <KalandarTorbasi
                sections={sections}
                language={language}
                onOpen={openProduct}
              />
            )}
          </div>
        </main>
      </div>

      {kalandar && data && !searching && <KalandarFire language={language} />}
      <div ref={endRef} className="-mt-px h-px" />

      {panel === "kategori" && (
        <Sheet
          label={translations.categories_label[language]}
          closeLabel={translations.close_button[language]}
          onClose={() => goBack()}
        >
          <div className="sheet-ic">
            <h2 className="pe-14 text-2xl">
              {translations.categories_label[language]}
            </h2>
            {lastId &&
              lastId !== sections[0]?.category.id &&
              sections.some((x) => x.category.id === lastId) && (
                <button
                  type="button"
                  onClick={() => goBack(() => goToCategory(lastId))}
                  className="mt-2 flex min-h-[2.75rem] max-w-full flex-wrap items-center gap-x-2 py-2 text-start text-lg [overflow-wrap:anywhere]"
                >
                  <span className="text-moss">
                    {translations.last_viewed[language]}:
                  </span>
                  <span className="underline underline-offset-4">
                    {localName(
                      sections.find((x) => x.category.id === lastId)!.category,
                      language
                    )}
                  </span>
                </button>
              )}
            <CategoryIndex
              sections={sections}
              activeId={activeId}
              language={language}
              kalandar={kalandar}
              onSelect={(id) => goBack(() => goToCategory(id))}
              className="-mx-2 mt-4 grid min-[380px]:grid-cols-2"
            />
            <div className="mt-6 flex">
              <LanguagePicker language={language} onChange={changeLanguage} />
            </div>
          </div>
        </Sheet>
      )}

      {/* İç içe pencere açılmaz: liste açılınca ayrıntı çekilir, geri dönünce gelir. */}
      {openedProduct && openSection && panel !== "garson" && (
        <ProductSheet
          product={openedProduct}
          siblings={openSection.products}
          onShow={(p) => {
            const params = new URLSearchParams(searchParams);
            params.set(PRODUCT_PARAM, p.id);
            navigate(
              { search: params.toString() },
              { replace: true, state: location.state }
            );
          }}
          categoryName={localName(openSection.category, language)}
          language={language}
          onClose={closeProduct}
          onLanguage={changeLanguage}
          onWaiter={() => openPanel("garson")}
        />
      )}

      {waiterItems.length > 0 && (
        <WaiterBar
          count={waiterItems.reduce((sum, { count }) => sum + count, 0)}
          language={language}
          onOpen={() => openPanel("garson")}
        />
      )}
      {panel === "garson" && waiterItems.length > 0 && (
        <WaiterSheet
          items={waiterItems}
          language={language}
          onClose={() => goBack()}
        />
      )}
    </div>
  );
}

/** Veri gelene kadar ilk kategorinin yeri: aynı duvar, aynı pencere, aynı satır. */
function MenuSkeleton({
  language,
  kalandar,
}: {
  language: Language;
  kalandar: boolean;
}) {
  return (
    <div role="status" className={kalandar ? undefined : "pt-8"}>
      <span className="sr-only">{translations.menu_loading[language]}</span>
      <div
        className={clsx(
          "font-display text-[clamp(1.625rem,8.2vw,2rem)] leading-tight",
          kalandar && "cephe"
        )}
      >
        &nbsp;
      </div>
      <div className={clsx(kalandar && "ev-ici")}>
        <div className="ilk-kart max-w-xl pt-2 lg:grid lg:max-w-none lg:grid-cols-2 lg:gap-x-8">
          <div>
            <div
              className={
                kalandar ? "pencere" : "aspect-[4/3] rounded-md bg-dew"
              }
            />
            {kalandar && <div className="denizlik" />}
          </div>
          <div className="my-3 h-6 rounded-md bg-dew" />
        </div>
        {Array.from({ length: 5 }, (_, i) => (
          <div key={i} className="flex items-center gap-3 py-3">
            <div className="aspect-[4/3] w-[72px] rounded-md bg-dew" />
            <div className="h-5 flex-1 rounded-md bg-dew" />
            <div className="h-5 w-14 rounded-md bg-dew" />
          </div>
        ))}
      </div>
    </div>
  );
}
