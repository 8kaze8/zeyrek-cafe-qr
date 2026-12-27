import { useLayoutEffect, useRef } from "react";
import type { Language, Product } from "../../types/menu";
import translations from "../../../translations.json";
import { formatPrice } from "../../lib/format";
import { localName } from "../../lib/menu";
import { nudge } from "../../lib/motion";
import { ProductImage } from "./ProductImage";
import { LanguageButton } from "./LanguagePicker";
import { Sheet } from "./Sheet";
import { AddToWaiterList } from "./WaiterList";

interface ProductSheetProps {
  product: Product;
  categoryName: string;
  language: Language;
  siblings: Product[];
  onShow: (product: Product) => void;
  onClose: () => void;
  onLanguage: () => void;
  onWaiter: () => void;
}

export function ProductSheet({
  product,
  categoryName,
  language,
  siblings,
  onShow,
  onClose,
  onLanguage,
  onWaiter,
}: ProductSheetProps) {
  const name = localName(product, language);
  const description = product[`description_${language}`];

  const at = siblings.findIndex((p) => p.id === product.id);
  const prev = siblings[at - 1];
  const next = siblings[at + 1];
  const start = useRef<[number, number] | null>(null);
  const rtl = language === "ar";

  // Sonraki ürün okunan yönden gelir. Düğmeler yerinde kaldığı için odak kaybolmaz.
  const contentRef = useRef<HTMLDivElement>(null);
  const shownAt = useRef(at);
  useLayoutEffect(() => {
    const step = at - shownAt.current;
    shownAt.current = at;
    if (step)
      nudge(contentRef.current, `translateX(${step > 0 !== rtl ? 24 : -24}px)`);
  }, [at, rtl]);

  const swipe = (dx: number, dy: number) => {
    if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    const target = dx < 0 !== rtl ? next : prev;
    if (target) onShow(target);
  };
  return (
    <Sheet
      label={name}
      closeLabel={translations.close_button[language]}
      onClose={onClose}
      className="sicak"
    >
      <div
        ref={contentRef}
        onTouchStart={(e) => {
          start.current = [e.touches[0].clientX, e.touches[0].clientY];
        }}
        onTouchEnd={(e) => {
          const t = e.changedTouches[0];
          if (start.current)
            swipe(t.clientX - start.current[0], t.clientY - start.current[1]);
          start.current = null;
        }}
      >
        {product.image_url && (
          <ProductImage
            key={product.id}
            url={product.image_url}
            alt={name}
            sizes="(min-width: 640px) 512px, 100vw"
            detail
            className="erit aspect-square sm:aspect-[4/3]"
          />
        )}
        <div className="sheet-ic">
          <p
            className={
              product.image_url
                ? "text-moss"
                : "min-h-[2.75rem] pe-32 text-moss"
            }
          >
            {categoryName}
          </p>
          <div className="mt-1 flex items-baseline justify-between gap-4">
            <h2
              className={
                product.image_url
                  ? "min-w-0 text-2xl font-extrabold leading-tight [overflow-wrap:anywhere]"
                  : "min-w-0 text-2xl font-extrabold leading-tight [overflow-wrap:anywhere]"
              }
            >
              {name}
            </h2>
            <p className="price shrink-0 text-2xl font-extrabold text-fiyat">
              {formatPrice(product.price, language)}
            </p>
          </div>
          {description && (
            <p className="mt-3 text-lg leading-relaxed text-ink">
              {description}
            </p>
          )}
          {/* Yabancı misafir siparişi verirken garsona Türkçe adı gösterebilsin. */}
          {language !== "tr" && name !== product.name_tr && (
            <p className="mt-4 border-t border-line pt-3 text-moss">
              {translations.turkish_name[language]}:{" "}
              <bdi lang="tr" className="font-extrabold text-ink">
                {product.name_tr}
              </bdi>
            </p>
          )}
          <AddToWaiterList
            key={product.id}
            product={product}
            language={language}
            onOpen={onWaiter}
          />
          {siblings.length > 1 && (
            <div className="mt-6 grid grid-cols-2 gap-4 border-t border-line pt-3">
              {(
                [
                  [prev, translations.prev_product],
                  [next, translations.next_product],
                ] as const
              ).map(([p, label], n) => (
                <button
                  key={n}
                  type="button"
                  aria-disabled={!p}
                  onClick={() => p && onShow(p)}
                  className={
                    "flex min-h-[3.5rem] min-w-0 flex-col text-base leading-snug " +
                    (n ? "items-end text-end" : "items-start text-start") +
                    (p ? "" : " invisible")
                  }
                >
                  <span className="block text-moss">{label[language]}</span>
                  <span className="block font-extrabold [overflow-wrap:anywhere]">
                    {p && localName(p, language)}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
        <p role="status" className="sr-only">
          {name}, {formatPrice(product.price, language)}
        </p>
      </div>
      <LanguageButton
        language={language}
        onOpen={onLanguage}
        className="absolute end-[4.25rem] top-4"
      />
    </Sheet>
  );
}
