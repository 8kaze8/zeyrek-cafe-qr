import { useEffect, useLayoutEffect, useRef } from "react";
import clsx from "clsx";
import type { Language } from "../../types/menu";
import translations from "../../../translations.json";
import { localName, type MenuSection } from "../../lib/menu";
import { HouseIcon, KarakonciloIcon } from "./KalandarFigures";

interface CategoryTabsProps {
  sections: MenuSection[];
  activeId: string | null;
  language: Language;
  /** Kategoriler birer ev; Karakonçilo bulunulan evin önüne yürür. */
  kalandar: boolean;
  onSelect: (categoryId: string) => void;
}

/** Telefonda yatay şerit; bulunulan kategori kaydırdıkça görünür kalır. */
export function CategoryTabs({
  sections,
  activeId,
  language,
  kalandar,
  onSelect,
}: CategoryTabsProps) {
  const stripRef = useRef<HTMLUListElement>(null);
  const walkerRef = useRef<HTMLLIElement>(null);

  // İlk evin de önünde bekler; konumu sekmenin ölçüsünden gelir.
  useLayoutEffect(() => {
    const walker = walkerRef.current;
    const tab =
      stripRef.current?.querySelector<HTMLElement>('[aria-current="true"]') ??
      stripRef.current?.querySelector<HTMLElement>("button");
    if (!walker || !tab) return;
    const x = tab.offsetLeft + tab.offsetWidth / 2 + 18;
    walker.style.transform = `translateX(${x}px)`;
  }, [activeId, language, kalandar]);

  useEffect(() => {
    const strip = stripRef.current;
    if (!strip) return;
    const active = strip.querySelector('[aria-current="true"]');
    if (!active) {
      // Menünün başında ya da aramada: şerit de başa döner.
      strip.scrollTo({ left: 0 });
      return;
    }
    const box = strip.getBoundingClientRect();
    const tab = active.getBoundingClientRect();
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Ekran koordinatı farkı kullanıldığı için sağdan sola da doğru çalışır.
    strip.scrollBy({
      left: tab.left + tab.width / 2 - (box.left + box.width / 2),
      behavior: reduced ? "auto" : "smooth",
    });
  }, [activeId, language]);

  return (
    <nav
      className="min-w-0 flex-1"
      aria-label={translations.categories_label[language]}
    >
      <ul
        ref={stripRef}
        className="scrollbar-hide relative flex overflow-x-auto px-2 lg:hidden"
      >
        {sections.map(({ category }, i) => {
          const active = category.id === activeId;
          return (
            <li key={category.id} className="shrink-0">
              <button
                type="button"
                aria-current={active ? "true" : undefined}
                onClick={() => onSelect(category.id)}
                className={clsx(
                  "min-w-[44px] whitespace-nowrap border-b-[3px] px-2 text-lg",
                  kalandar
                    ? "flex min-h-[66px] min-w-[84px] flex-col items-center justify-end leading-[1.7]"
                    : "h-11",
                  active ? "font-extrabold text-ink" : "text-moss",
                  // Kalandar'da seçimi yanan ev ve önündeki Karakonçilo anlatır.
                  active && !kalandar ? "border-burada" : "border-transparent"
                )}
              >
                {kalandar && (
                  <HouseIcon
                    variant={i}
                    lit={active || (!activeId && i === 0)}
                    className="ev h-[30px] w-11"
                  />
                )}
                {localName(category, language)}
              </button>
            </li>
          );
        })}
        {kalandar && (
          <li
            ref={walkerRef}
            aria-hidden="true"
            className="yuruyen pointer-events-none absolute left-0 top-0"
          >
            <span key={activeId} className="sek block">
              <KarakonciloIcon className="h-[34px] w-[29px]" />
            </span>
          </li>
        )}
      </ul>
    </nav>
  );
}
