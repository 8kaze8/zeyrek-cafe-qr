import clsx from "clsx";
import type { Language } from "../../types/menu";
import { localName, type MenuSection } from "../../lib/menu";
import { HouseIcon, KarakonciloIcon } from "./KalandarFigures";

interface CategoryIndexProps {
  sections: MenuSection[];
  activeId: string | null;
  language: Language;
  kalandar: boolean;
  onSelect: (categoryId: string) => void;
  className?: string;
}

/** Bütün kategorilerin dizini: geniş ekranda yan sütun, telefonda pencere. */
export function CategoryIndex({
  sections,
  activeId,
  language,
  kalandar,
  onSelect,
  className,
}: CategoryIndexProps) {
  return (
    <ul className={className}>
      {sections.map(({ category }, i) => {
        const active = category.id === activeId;
        return (
          <li key={category.id}>
            <button
              type="button"
              aria-current={active ? "true" : undefined}
              onClick={() => onSelect(category.id)}
              className={clsx(
                "flex min-h-[44px] w-full items-center gap-2 border-s-[3px] py-1 text-start text-lg leading-tight hover:text-ink",
                kalandar ? "px-1" : "px-3",
                active
                  ? "border-burada font-extrabold text-ink"
                  : "border-transparent font-medium text-moss"
              )}
            >
              {kalandar && (
                <HouseIcon
                  variant={i}
                  lit={active}
                  className="h-6 w-9 shrink-0"
                />
              )}
              <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                {localName(category, language)}
              </span>
              {kalandar && active && (
                <KarakonciloIcon className="hidden h-9 w-8 shrink-0 lg:block" />
              )}
            </button>
          </li>
        );
      })}
    </ul>
  );
}
