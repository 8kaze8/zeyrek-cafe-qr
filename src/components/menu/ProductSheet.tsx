import type { Language, Product } from "../../types/menu";
import translations from "../../../translations.json";
import { formatPrice } from "../../lib/format";
import { localName } from "../../lib/menu";
import { ProductImage } from "./ProductImage";
import { Sheet } from "./Sheet";

interface ProductSheetProps {
  product: Product;
  categoryName: string;
  language: Language;
  onClose: () => void;
}

export function ProductSheet({
  product,
  categoryName,
  language,
  onClose,
}: ProductSheetProps) {
  const name = localName(product, language);
  const description = product[`description_${language}`];

  return (
    <Sheet
      label={name}
      closeLabel={translations.close_button[language]}
      onClose={onClose}
    >
      {product.image_url && (
        <ProductImage
          url={product.image_url}
          alt={name}
          widths={[480, 800, 1100]}
          sizes="(min-width: 640px) 512px, 100vw"
          eager
          className="aspect-square"
        />
      )}
      <div className="px-4 pb-8 pt-4">
        <p className={product.image_url ? "text-moss" : "pe-14 text-moss"}>
          {categoryName}
        </p>
        <div className="mt-1 flex items-baseline justify-between gap-4">
          <h2
            className={
              product.image_url
                ? "text-2xl font-extrabold leading-tight"
                : "pt-3 text-2xl font-extrabold leading-tight"
            }
          >
            {name}
          </h2>
          <p className="price shrink-0 text-2xl font-extrabold text-fiyat">
            {formatPrice(product.price, language)}
          </p>
        </div>
        {description && (
          <p className="mt-3 text-lg leading-relaxed text-ink">{description}</p>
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
      </div>
    </Sheet>
  );
}
