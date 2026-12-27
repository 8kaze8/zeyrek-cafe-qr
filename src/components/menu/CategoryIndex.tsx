import clsx from "clsx";
import type { Language } from "../../types/menu";
import { localName, type MenuSection } from "../../lib/menu";

interface CategoryIndexProps {
  sections: MenuSection[];
  activeId: string | null;
  language: Language;
  onSelect: (categoryId: string) => void;
  className?: string;
}

/** Bütün kategorilerin dizini: geniş ekranda yan sütun, telefonda pencere. */
export function CategoryIndex({
  sections,
  activeId,
  language,
  onSelect,
  className,
}: CategoryIndexProps) {
  return (
    <ul className={className}>
      {sections.map(({ category }) => {
        const active = category.id === activeId;
        return (
          <li key={category.id}>
            <button
              type="button"
              aria-current={active ? "true" : undefined}
              onClick={() => onSelect(category.id)}
              className={clsx(
                "min-h-[44px] w-full border-s-[3px] px-3 py-1.5 text-start text-lg leading-tight hover:text-ink",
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
  );
}
