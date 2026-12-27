import { useEffect, useRef } from "react";
import clsx from "clsx";
import type { Language } from "../../types/menu";
import translations from "../../../translations.json";
import { localName, type MenuSection } from "../../lib/menu";

interface CategoryTabsProps {
  sections: MenuSection[];
  activeId: string | null;
  language: Language;
  onSelect: (categoryId: string) => void;
}

/** Telefonda yatay şerit; bulunulan kategori kaydırdıkça görünür kalır. */
export function CategoryTabs({
  sections,
  activeId,
  language,
  onSelect,
}: CategoryTabsProps) {
  const stripRef = useRef<HTMLUListElement>(null);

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
    <nav aria-label={translations.categories_label[language]}>
      <ul
        ref={stripRef}
        className="scrollbar-hide flex overflow-x-auto px-2 lg:hidden"
      >
        {sections.map(({ category }) => {
          const active = category.id === activeId;
          return (
            <li key={category.id} className="shrink-0">
              <button
                type="button"
                aria-current={active ? "true" : undefined}
                onClick={() => onSelect(category.id)}
                className={clsx(
                  "h-11 min-w-[44px] whitespace-nowrap border-b-[3px] px-2 text-lg",
                  active
                    ? "border-kesan font-extrabold text-ink"
                    : "border-transparent font-medium text-moss"
                )}
              >
                {localName(category, language)}
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
