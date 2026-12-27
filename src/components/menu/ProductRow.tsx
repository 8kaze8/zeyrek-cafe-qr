import type { Language, Product } from "../../types/menu";
import translations from "../../../translations.json";
import { formatPrice } from "../../lib/format";
import { localName } from "../../lib/menu";
import { ProductImage } from "./ProductImage";

interface ProductRowProps {
  product: Product;
  language: Language;
  isNew: boolean;
  /** Bölümde görselli ürün varsa, görselsiz satırda da fiyat aynı hizada kalır. */
  reserveImage: boolean;
  /** Arama sonuçlarında ürünün bulunduğu kategori. */
  categoryName?: string;
  onOpen: (product: Product) => void;
}

export function ProductRow({
  product,
  language,
  isNew,
  reserveImage,
  categoryName,
  onOpen,
}: ProductRowProps) {
  const description = product[`description_${language}`];

  return (
    <li className="border-b border-line">
      <button
        type="button"
        onClick={() => onOpen(product)}
        className="flex min-h-[52px] w-full items-center gap-3 py-2.5 text-start hover:bg-dew/60"
      >
        <span className="min-w-0 flex-1">
          <span className="block text-lg font-medium leading-snug text-ink [overflow-wrap:anywhere]">
            {localName(product, language)}
            {isNew && (
              <span className="ms-2 whitespace-nowrap text-base font-extrabold text-kesan">
                {translations.new_badge[language]}
              </span>
            )}
          </span>
          {description && (
            <span className="mt-0.5 line-clamp-2 text-base leading-snug text-moss">
              {description}
            </span>
          )}
          {categoryName && (
            <span className="mt-0.5 block text-base leading-snug text-moss">
              {categoryName}
            </span>
          )}
        </span>
        <span className="price shrink-0 text-xl font-extrabold text-ink">
          {formatPrice(product.price, language)}
        </span>
        {product.image_url ? (
          <ProductImage
            url={product.image_url}
            alt=""
            widths={[120, 200, 300]}
            sizes="96px"
            className="w-24 shrink-0 rounded-md"
          />
        ) : (
          reserveImage && <span className="w-24 shrink-0" aria-hidden="true" />
        )}
      </button>
    </li>
  );
}
