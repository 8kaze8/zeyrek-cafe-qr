import type { Language, Product } from "../../types/menu";
import translations from "../../../translations.json";
import scene from "../../assets/kalandar-gecesi.svg";
import { ProductRow } from "./ProductRow";

/** Mani yöre ağzıyla, her dilde aynen durur. Kaynak: karadeniz.gov.tr/torenler-8 */
const MANI = [
  "İşte gelduk kapiniza",
  "Selam verdik yapiniza",
  "Selamumi almazsanız",
  "Daha gelmem kapiniza",
];

interface KalandarSectionProps {
  products: Product[];
  language: Language;
  listClass: string;
  onOpen: (product: Product) => void;
}

/** Ocak başında menünün üstüne gelen bölüm; tarihi src/lib/kalandar.ts'te. */
export function KalandarSection({
  products,
  language,
  listClass,
  onOpen,
}: KalandarSectionProps) {
  const text = translations.kalandar;
  return (
    <section aria-labelledby="kalandar" className="pt-4 lg:pt-8">
      <img
        src={scene}
        alt=""
        width={864}
        height={160}
        className="h-28 w-full rounded-md object-cover object-bottom rtl:-scale-x-100 lg:h-40"
      />
      <div className="mt-4 grid gap-4 lg:grid-cols-2 lg:gap-x-8">
        <div>
          <h2 id="kalandar" className="text-2xl font-extrabold leading-tight">
            {text.title[language]}
          </h2>
          <p className="mt-2 text-lg leading-snug">{text.about[language]}</p>
        </div>
        <figure>
          <blockquote
            lang="tr"
            dir="ltr"
            className={
              language === "ar"
                ? "text-right text-lg font-extrabold leading-snug"
                : "text-lg font-extrabold leading-snug"
            }
          >
            {MANI.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </blockquote>
          <figcaption className="mt-1 text-base leading-snug text-moss">
            {text.mani_note[language]}
          </figcaption>
        </figure>
      </div>
      {products.length > 0 && (
        <>
          <h3 className="mt-6 border-b border-line pb-2 text-lg font-extrabold">
            {text.products[language]}
          </h3>
          <ul className={listClass}>
            {products.map((product) => (
              <ProductRow
                key={product.id}
                product={product}
                language={language}
                density="photo"
                onOpen={onOpen}
              />
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
