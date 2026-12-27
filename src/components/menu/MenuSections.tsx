import { memo, type CSSProperties } from "react";
import clsx from "clsx";
import type { Language, Product } from "../../types/menu";
import {
  headingId,
  localName,
  rowDensity,
  type MenuSection,
} from "../../lib/menu";
import { HouseWindows } from "./HouseWindows";
import { ProductCard } from "./ProductCard";
import { ProductRow } from "./ProductRow";

/** Geniş ekranda büyük görselin yanına sığan satır sayısı. */
const BESIDE_LEAD = 4;
/** Satır boyu (px): fotoğraf, iç boşluk ve çizgi. */
const ROW_HEIGHT = { large: 105, small: 73, none: 50 };
/** İlk kategoride açılışta görünen satır sayısı. */
const FIRST_ROWS = 2;

interface MenuSectionsProps {
  sections: MenuSection[];
  language: Language;
  kalandar: boolean;
  /** Bu sıraya kadar evlerin ışığı yanar. */
  activeIndex: number;
  /** Karakoncilo soru soracak; pencerede ayrıca görünmez. */
  quiet: boolean;
  onOpen: (product: Product) => void;
}

/** Bütün kategoriler. Pencere açılınca ya da yazı yazılınca yeniden çizilmez. */
export const MenuSections = memo(function MenuSections({
  sections,
  language,
  kalandar,
  activeIndex,
  quiet,
  onOpen,
}: MenuSectionsProps) {
  return sections.map(({ category, products }, i) => {
    const density = rowDensity(category.id);
    const lead =
      density === "large" && products[0].image_url ? products[0] : null;
    const rest = lead ? products.slice(1) : products;
    const photo = !products.some((p) => p.image_url)
      ? "none"
      : density === "line"
        ? "small"
        : "large";
    const rows = (list: Product[], first = false) =>
      list.map((product, n) => (
        <ProductRow
          key={product.id}
          product={product}
          language={language}
          photo={photo}
          priority={
            first && n < FIRST_ROWS
              ? n === 0 && !lead
                ? "high"
                : "eager"
              : undefined
          }
          onOpen={onOpen}
        />
      ));
    const height = {
      "--satir": rest.length,
      "--satir-genis": lead
        ? BESIDE_LEAD + Math.ceil(Math.max(0, rest.length - BESIDE_LEAD) / 2)
        : Math.ceil(rest.length / 2),
      "--boy": `${ROW_HEIGHT[photo]}px`,
      "--kart": lead ? 1 : 0,
    } as CSSProperties;
    return (
      <section
        key={category.id}
        data-kategori={category.id}
        aria-labelledby={headingId(category.id)}
        className={kalandar ? "pt-10 first-of-type:-mt-10" : "pt-8"}
      >
        <div className={kalandar ? "cephe" : undefined}>
          <h2
            id={headingId(category.id)}
            tabIndex={-1}
            className={clsx(
              "jump-target min-w-0 font-display text-[clamp(1.625rem,8.2vw,2rem)] leading-tight outline-none",
              kalandar && "flex-[1_1_5.5em]",
              !kalandar && "border-b-2 border-spruce pb-1"
            )}
          >
            {localName(category, language)}
          </h2>
          {kalandar && (
            <HouseWindows index={i} lit={i <= activeIndex} quiet={quiet} />
          )}
        </div>
        <div className="bolum-ic" style={height}>
          {lead && (
            <div className="items-start gap-x-8 pt-4 lg:grid lg:grid-cols-2">
              <ul className="pb-2">
                <ProductCard
                  product={lead}
                  language={language}
                  priority={i === 0 ? "high" : undefined}
                  onOpen={onOpen}
                />
              </ul>
              {/* Geniş ekranda büyük görselin yanı boş kalmaz. */}
              <ul>{rows(rest.slice(0, BESIDE_LEAD), i === 0)}</ul>
            </div>
          )}
          <ul className="grid lg:grid-cols-2 lg:gap-x-8">
            {rows(lead ? rest.slice(BESIDE_LEAD) : rest, i === 0 && !lead)}
          </ul>
        </div>
      </section>
    );
  });
});
