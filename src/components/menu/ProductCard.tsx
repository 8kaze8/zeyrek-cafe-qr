import clsx from "clsx";
import type { Language, Product } from "../../types/menu";
import { formatPrice } from "../../lib/format";
import { localName } from "../../lib/menu";
import { ProductImage } from "./ProductImage";

interface ProductCardProps {
  product: Product;
  language: Language;
  /** Kategorinin ilk yemeği: telefonda tam genişlik, geniş ekranda iki sütun. */
  lead: boolean;
  /** Geniş ekranda iki satır boyu; kategoride en az beş ürün varsa. */
  tall: boolean;
  onOpen: (product: Product) => void;
}

/** Kare görselli ürün kartı. Yazı görselin altında durur, üstüne binmez. */
export function ProductCard({
  product,
  language,
  lead,
  tall,
  onOpen,
}: ProductCardProps) {
  const description = product[`description_${language}`];
  return (
    <li className={clsx(lead && "col-span-2", lead && tall && "lg:row-span-2")}>
      <button
        type="button"
        onClick={() => onOpen(product)}
        className="urun-karti flex h-full w-full flex-col text-start"
      >
        {product.image_url ? (
          <ProductImage
            url={product.image_url}
            alt=""
            widths={lead ? [400, 800, 1100] : [200, 400, 600]}
            sizes={
              lead
                ? "(min-width: 1024px) 424px, 100vw"
                : "(min-width: 1024px) 204px, 50vw"
            }
            className={clsx(
              "w-full rounded-md",
              !lead && "aspect-square",
              lead && "aspect-[4/3]",
              lead &&
                (tall
                  ? "lg:relative lg:aspect-auto lg:flex-1 lg:[&>img]:absolute"
                  : "lg:aspect-[212/100]")
            )}
          />
        ) : (
          <span
            aria-hidden="true"
            className={clsx(
              "block w-full rounded-md bg-dew",
              lead ? "aspect-[4/3]" : "aspect-square"
            )}
          />
        )}
        <span
          className={clsx(
            "mt-2 flex w-full",
            lead ? "items-baseline justify-between gap-3" : "flex-col"
          )}
        >
          <span
            className={clsx(
              "min-w-0 leading-snug text-ink [overflow-wrap:anywhere]",
              lead ? "text-2xl font-extrabold" : "text-lg font-medium"
            )}
          >
            {localName(product, language)}
          </span>
          <span
            className={clsx(
              "price shrink-0 font-extrabold text-fiyat",
              lead ? "text-2xl" : "text-lg"
            )}
          >
            {formatPrice(product.price, language)}
          </span>
        </span>
        {description && (
          <span className="mt-1 line-clamp-2 text-base leading-snug text-moss">
            {description}
          </span>
        )}
      </button>
    </li>
  );
}
