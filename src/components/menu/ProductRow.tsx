import clsx from "clsx";
import type { Language, Product } from "../../types/menu";
import { formatPrice } from "../../lib/format";
import { localName } from "../../lib/menu";
import { ProductImage } from "./ProductImage";

interface ProductRowProps {
  product: Product;
  language: Language;
  /** Arama sonuçlarında ürünün bulunduğu kategori; verilince görsel de çıkar. */
  categoryName?: string;
  onOpen: (product: Product) => void;
}

/** Ad ve fiyat satırı: içecekler, nargile, görselsiz kategoriler ve arama. */
export function ProductRow({
  product,
  language,
  categoryName,
  onOpen,
}: ProductRowProps) {
  const description = product[`description_${language}`];
  return (
    <li className="border-b border-line">
      <button
        type="button"
        onClick={() => onOpen(product)}
        className={clsx(
          "flex min-h-[48px] w-full items-center gap-3 text-start hover:bg-dew/60",
          categoryName ? "py-3" : "py-2"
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
        </span>
        <span className="price shrink-0 text-lg font-extrabold text-fiyat">
          {formatPrice(product.price, language)}
        </span>
        {categoryName &&
          (product.image_url ? (
            <ProductImage
              url={product.image_url}
              alt=""
              widths={[88, 176, 264]}
              sizes="88px"
              className="aspect-square w-[88px] shrink-0 rounded-md"
            />
          ) : (
            // Görselsiz üründe de fiyat aynı hizada kalır.
            <span className="w-[88px] shrink-0" aria-hidden="true" />
          ))}
      </button>
    </li>
  );
}
