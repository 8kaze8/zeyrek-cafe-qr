import { memo } from "react";
import clsx from "clsx";
import type { Language, Product } from "../../types/menu";
import { formatPrice } from "../../lib/format";
import { localName } from "../../lib/menu";
import { ProductImage } from "./ProductImage";

interface ProductRowProps {
  product: Product;
  language: Language;
  /** Yemekte büyük, içecekte küçük; kategoride hiç fotoğraf yoksa yok. */
  photo: "large" | "small" | "none";
  /** Arama sonuçlarında ürünün bulunduğu kategori. */
  categoryName?: string;
  /** İlk ekrandaki satır; fotoğrafı beklemeden iner. */
  priority?: "high" | "eager";
  onOpen: (product: Product) => void;
}

/** Fotoğraf başta, ad ortada, fiyat hep satırın sonunda: fiyatlar tek sütundur. */
export const ProductRow = memo(function ProductRow({
  product,
  language,
  photo,
  categoryName,
  priority,
  onOpen,
}: ProductRowProps) {
  const description = product[`description_${language}`];
  const large = photo === "large";
  return (
    <li className="border-b border-line">
      <button
        type="button"
        onClick={() => onOpen(product)}
        className={clsx(
          "flex min-h-[48px] w-full items-center gap-3 text-start hover:bg-dew/60",
          photo === "none" ? "py-3" : "py-2"
        )}
      >
        {photo !== "none" && (
          <ProductImage
            url={product.image_url}
            alt=""
            sizes={large ? "88px" : "56px"}
            priority={priority}
            className={clsx(
              "aspect-square shrink-0 rounded-md",
              large ? "w-[88px]" : "w-14"
            )}
          />
        )}
        <span className="flex min-w-0 flex-1 items-baseline justify-between gap-3">
          <span className="min-w-0">
            <span className="block text-lg font-medium leading-snug text-ink [overflow-wrap:anywhere]">
              {localName(product, language)}
            </span>
            {description && (
              <span className="mt-1 line-clamp-2 text-base leading-snug text-moss [overflow-wrap:anywhere]">
                {description}
              </span>
            )}
            {categoryName && (
              <span className="mt-1 block text-base leading-snug text-moss">
                {categoryName}
              </span>
            )}
          </span>
          <span className="price shrink-0 text-lg font-extrabold leading-snug text-fiyat">
            {formatPrice(product.price, language)}
          </span>
        </span>
      </button>
    </li>
  );
});
