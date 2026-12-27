import type { Language, Product } from "../types/menu";
import { normalizeText, type MenuSection } from "./menu";

export interface OneCikanUrun {
  id: string;
  /** İsteğe bağlı kısa not; yazılmayan dilde not görünmez. */
  not?: Partial<Record<Language, string>>;
}

/**
 * Torbadan önce çıkacak ürünler, bu sırayla. Boşsa öneri rastgeledir. Pasif,
 * silinmiş, fiyatsız ya da nargile olan id atlanır. Örnek:
 * { id: "ürün id", not: { tr: "…", en: "…", ar: "…" } }
 */
export const ONE_CIKAN_URUNLER: OneCikanUrun[] = [];

const NARGILE_ID = "-OS4nuud8COviijGXihQ";
/** Kategori panelden yeniden açılırsa id değişir; adı da bakılır. */
/** "شيش" tek başına şiş demektir (شيش دجاج: Tavuk Şiş); شيشة normalizeText'ten
 *  "شيشه" çıkar. */
const NARGILE = /nargile|shisha|hookah|نرجيل|شيشه/;
const isNargile = (item: {
  name_tr: string;
  name_en: string | null;
  name_ar: string | null;
}) =>
  NARGILE.test(
    normalizeText([item.name_tr, item.name_en, item.name_ar].join(" "))
  );

/** Önerilebilecek ürünler. Pasifler bölümlere zaten girmez. */
export function torbaHavuzu(sections: MenuSection[]): Product[] {
  return sections
    .filter(
      ({ category }) => category.id !== NARGILE_ID && !isNargile(category)
    )
    .flatMap(({ products }) => products)
    .filter((product) => product.price > 0 && !isNargile(product));
}

/** Önce çıkmamış öne çıkanlar, sonra rastgele; aynı ürün art arda gelmez. */
export function torbadanCek(
  pool: Product[],
  lastId: string | null,
  drawn: ReadonlySet<string>
): Product | undefined {
  for (const { id } of ONE_CIKAN_URUNLER) {
    const product = !drawn.has(id) && pool.find((p) => p.id === id);
    if (product) return product;
  }
  const others = pool.filter((p) => p.id !== lastId);
  const from = others.length > 0 ? others : pool;
  return from[Math.floor(Math.random() * from.length)];
}

export const torbaNotu = (id: string, language: Language) =>
  ONE_CIKAN_URUNLER.find((item) => item.id === id)?.not?.[language];
