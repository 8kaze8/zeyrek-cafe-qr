import clsx from "clsx";
import type { Language, Product } from "../../types/menu";
import { formatPrice } from "../../lib/format";
import { localName, type RowDensity } from "../../lib/menu";
import { ProductImage } from "./ProductImage";

interface ProductRowProps {
  product: Product;
  language: Language;
  density: RowDensity;
  /** Arama sonuçlarında ürünün bulunduğu kategori. */
  categoryName?: string;
  onOpen: (product: Product) => void;
}

export function ProductRow({
  product,
  language,
  density,
  categoryName,
  onOpen,
}: ProductRowProps) {
  const description = product[`description_${language}`];
  const large = density === "large";
  const imageBox = large ? "w-32 shrink-0" : "w-24 shrink-0";
  const price = (
    <span
      className={clsx(
        "price shrink-0 text-lg font-extrabold text-ink",
        large && "mt-1 block"
      )}
    >
      {formatPrice(product.price, language)}
    </span>
  );

  return (
    <li className="border-b border-line">
      <button
        type="button"
        onClick={() => onOpen(product)}
        className={clsx(
          "flex min-h-[44px] w-full items-center gap-3 text-start hover:bg-dew/60",
          density === "line" ? "py-2" : "py-3"
        )}
      >
        <span className="min-w-0 flex-1">
          <span className="block text-lg font-medium leading-snug text-ink [overflow-wrap:anywhere]">
            {localName(product, language)}
          </span>
          {description && (
            <span className="mt-1 line-clamp-2 text-base leading-snug text-moss">
              {description}
            </span>
          )}
          {categoryName && (
            <span className="mt-1 block text-base leading-snug text-moss">
              {categoryName}
            </span>
          )}
          {large && price}
        </span>
        {!large && price}
        {density !== "line" &&
          (product.image_url ? (
            <ProductImage
              url={product.image_url}
              alt=""
              widths={large ? [160, 260, 390] : [120, 200, 300]}
              sizes={large ? "128px" : "96px"}
              className={clsx(imageBox, "rounded-md")}
            />
          ) : (
            // Görselsiz üründe de fiyat aynı hizada kalır.
            <span className={imageBox} aria-hidden="true" />
          ))}
      </button>
    </li>
  );
}
