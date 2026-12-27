import { memo } from "react";
import clsx from "clsx";
import type { Language, Product } from "../../types/menu";
import translations from "../../../translations.json";
import { formatPrice } from "../../lib/format";
import { localName } from "../../lib/menu";
import { ProductImage } from "./ProductImage";
import { ShutterWindow } from "./ShutterWindow";

interface ProductCardProps {
  product: Product;
  language: Language;
  /** Kalandar'da fotoğraf kepenkli penceredir, gündüz düz durur. */
  kalandar: boolean;
  /** Kategorinin tek ürünü: geniş ekranda ad ve fiyat fotoğrafın yanındadır. */
  alone: boolean;
  /** İlk ekrandaki kart; fotoğrafı beklemeden iner. */
  priority?: "high" | "eager";
  onOpen: (product: Product) => void;
}

/** Kategorinin büyük fotoğraflı ürünü. Pencere kepengi oynatır, altındaki ad ve
 *  fiyat ayrıntıyı açar. */
export const ProductCard = memo(function ProductCard({
  product,
  language,
  kalandar,
  alone,
  priority,
  onOpen,
}: ProductCardProps) {
  const name = localName(product, language);
  const description = product[`description_${language}`];
  return (
    <li
      className={clsx(
        "max-w-xl lg:max-w-none",
        alone && kalandar && "lg:grid lg:grid-cols-2 lg:items-start lg:gap-x-8"
      )}
    >
      {kalandar && (
        <div>
          <ShutterWindow
            url={product.image_url}
            name={name}
            language={language}
            priority={priority}
          />
        </div>
      )}
      <button
        type="button"
        onClick={() => onOpen(product)}
        className="urun-karti block w-full py-2 text-start"
      >
        {!kalandar && (
          <ProductImage
            url={product.image_url}
            alt=""
            sizes="(min-width: 1024px) 424px, 100vw"
            priority={priority}
            className="mb-2 aspect-[4/3] w-full rounded-md"
          />
        )}
        <span className="flex items-baseline justify-between gap-x-3 text-2xl font-extrabold leading-snug">
          <span className="min-w-0 text-ink [overflow-wrap:anywhere]">
            {name}
          </span>
          <span className="price shrink-0 text-fiyat">
            {formatPrice(product.price, language)}
          </span>
        </span>
        {description && (
          <span className="mt-1 line-clamp-2 text-base leading-snug text-moss [overflow-wrap:anywhere]">
            {description}
          </span>
        )}
        <span className="block text-base leading-snug text-moss underline underline-offset-4">
          {translations.details[language]}
        </span>
      </button>
    </li>
  );
});
