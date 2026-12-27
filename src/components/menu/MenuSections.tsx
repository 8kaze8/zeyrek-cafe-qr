import { memo, type CSSProperties } from "react";
import clsx from "clsx";
import type { Language, Product } from "../../types/menu";
import { headingId, localName, type MenuSection } from "../../lib/menu";
import { HouseWindows } from "./HouseWindows";
import { ProductCard } from "./ProductCard";
import { ProductRow } from "./ProductRow";

/** Geniş ekranda büyük görselin yanına sığan satır sayısı. */
const BESIDE_LEAD = 5;
/** Satır boyu (px): fotoğraf ve iç boşluk; fotoğrafsızda ad, iç boşluk ve çizgi. */
const ROW_HEIGHT = 78;
const PLAIN_ROW_HEIGHT = 50;
/** İlk kategoride açılışta görünen satır sayısı. */
const FIRST_ROWS = 2;

interface MenuSectionsProps {
  sections: MenuSection[];
  language: Language;
  kalandar: boolean;
  /** Karakoncilo soru soracak; pencerede ayrıca görünmez. */
  quiet: boolean;
  onOpen: (product: Product) => void;
}

/** Bütün kategoriler. Pencere açılınca ya da yazı yazılınca yeniden çizilmez. */
export const MenuSections = memo(function MenuSections({
  sections,
  language,
  kalandar,
  quiet,
  onOpen,
}: MenuSectionsProps) {
  return sections.map(({ category, products }, i) => {
    // Büyük fotoğraf her kategoride tektir.
    const lead = products.find((p) => p.image_url);
    const rest = products.filter((p) => p !== lead);
    const photo = !!lead;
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
      "--satir-yan": lead ? Math.min(rest.length, BESIDE_LEAD) : 0,
      "--satir-alt": Math.ceil(
        (lead ? Math.max(0, rest.length - BESIDE_LEAD) : rest.length) / 2
      ),
      "--boy": `${photo ? ROW_HEIGHT : PLAIN_ROW_HEIGHT}px`,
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
          {kalandar && <HouseWindows index={i} quiet={quiet} />}
        </div>
        <div className={clsx("bolum-ic", kalandar && "ev-ici")} style={height}>
          {lead && (
            <div
              className={clsx(
                "items-start gap-x-8 lg:grid lg:grid-cols-2",
                i === 0 ? "ilk-kart pt-2" : "pt-4"
              )}
            >
              <ul className={rest.length ? undefined : "lg:col-span-2"}>
                <ProductCard
                  product={lead}
                  language={language}
                  kalandar={kalandar}
                  alone={rest.length === 0}
                  priority={i === 0 ? "high" : undefined}
                  onOpen={onOpen}
                />
              </ul>
              {/* Geniş ekranda büyük görselin yanı boş kalmaz. */}
              {rest.length > 0 && (
                <ul>{rows(rest.slice(0, BESIDE_LEAD), i === 0)}</ul>
              )}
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
