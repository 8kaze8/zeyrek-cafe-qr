import { memo } from "react";
import type { Language, Product } from "../../types/menu";
import { formatPrice } from "../../lib/format";
import { localName } from "../../lib/menu";
import { ProductImage } from "./ProductImage";

interface ProductCardProps {
  product: Product;
  language: Language;
  /** İlk ekrandaki kart; fotoğrafı beklemeden iner. */
  priority?: "high" | "eager";
  onOpen: (product: Product) => void;
}

/** Yemek kategorisinin ilk ürünü, büyük görselle. Yazı görselin altındadır. */
export const ProductCard = memo(function ProductCard({
  product,
  language,
  priority,
  onOpen,
}: ProductCardProps) {
  const description = product[`description_${language}`];
  return (
    <li>
      <button
        type="button"
        onClick={() => onOpen(product)}
        className="urun-karti block w-full text-start"
      >
        <ProductImage
          url={product.image_url}
          alt=""
          sizes="(min-width: 1024px) 424px, 100vw"
          priority={priority}
          className="aspect-[4/3] w-full rounded-md"
        />
        <span className="mt-2 flex items-baseline justify-between gap-x-3 text-2xl font-extrabold leading-snug">
          <span className="min-w-0 text-ink [overflow-wrap:anywhere]">
            {localName(product, language)}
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
      </button>
    </li>
  );
});
