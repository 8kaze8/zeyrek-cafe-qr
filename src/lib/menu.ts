import type { Category, Language, Product } from "../types/menu";

/** Bir ürün eklendikten sonra kaç gün "yeni" sayılır. */
const NEW_FOR_DAYS = 365;
const MAX_NEW_ITEMS = 4;

/**
 * Satır yoğunluğu. Yemeği misafir görerek seçer, çayı ve kolayı adından bilir.
 * - large: büyük görsel, fiyat adın altında (kahvaltı, ızgara, ana yemek)
 * - photo: küçük görsel (varsayılan; panelden eklenen yeni kategoriler de)
 * - line: yalnızca ad ve fiyat; görsel ürün detayında durur
 * Şemada böyle bir alan yok. Kategori adı panelden değişebildiği için kimlikle
 * eşlenir.
 */
export type RowDensity = "large" | "photo" | "line";

const DENSITY_BY_CATEGORY: Record<string, RowDensity> = {
  "-ONzFkOUBJOysHQrkElw": "large", // Kahvaltılar
  "-ONy9DdxB1f7MPxHtdp8": "large", // Izgaralar
  "-ONzFoRwb6sT1n3afaAe": "large", // Ana Yemekler
  "-ONzGV8qhpkedOY3FztE": "line", // Sıcak Kahve Çeşitleri
  "-ONzGdGQ1tVUgxcBbLSM": "line", // Soğuk Kahve Çeşitleri
  "-OUoL4Z4RKvr-y_t8o_w": "line", // Cold Brew Çeşitleri
  "-ONzGYjCeUeov8IQ2i30": "line", // Çay
  "-OS4nuud8COviijGXihQ": "line", // Nargile Çeşitleri
  "-ONzGnjizjfvQ0LirnQI": "line", // Meşrubatlar
};

export function rowDensity({ category, products }: MenuSection): RowDensity {
  if (!products.some((p) => p.image_url)) return "line";
  return DENSITY_BY_CATEGORY[category.id] ?? "photo";
}

export interface MenuSection {
  category: Category;
  products: Product[];
}

/** Seçili dilde ad yoksa Türkçe ada düşer. */
export function localName(
  item: Pick<Product, "name_tr" | "name_en" | "name_ar">,
  language: Language
): string {
  return item[`name_${language}`] || item.name_tr || "";
}

/** Misafire gösterilecek bölümler: pasif, adsız ve boş kayıtlar elenir. */
export function buildSections(
  categories: Category[],
  products: Product[]
): MenuSection[] {
  return categories
    .map((category) => ({
      category,
      products: products.filter(
        (p) =>
          p.category_id === category.id && (p.is_active ?? true) && p.name_tr
      ),
    }))
    .filter((section) => section.products.length > 0);
}

/** Son eklenen ürünler, en yenisi başta. Panelden ürün eklendikçe güncellenir. */
export function findNewProducts(sections: MenuSection[]): Product[] {
  const since = Date.now() - NEW_FOR_DAYS * 24 * 60 * 60 * 1000;
  const addedAt = (p: Product) =>
    typeof p.created_at === "number" ? p.created_at : 0;
  return sections
    .flatMap((s) => s.products)
    .filter((p) => addedAt(p) > since)
    .sort((a, b) => addedAt(b) - addedAt(a))
    .slice(0, MAX_NEW_ITEMS);
}

/** "Şiş", "sis" ve "SIS" aynı sayılır; Arapça elif/te yazımları birleştirilir. */
export function normalizeText(value: string): string {
  return value
    .toLocaleLowerCase("tr")
    .normalize("NFD")
    .replace(/\p{M}|\u0640/gu, "")
    .replace(/ı/g, "i")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .trim();
}

/** Üç dildeki ad, açıklama ve kategoride arar. Önce adında o kelimeyle başlayan
 *  sözcük olanlar, sonra adında geçenler ("latte" → "Platter"), sonra kalanlar. */
export function searchSections(
  sections: MenuSection[],
  query: string
): { product: Product; category: Category }[] {
  const words = normalizeText(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const has = (text: string) => words.every((word) => text.includes(word));

  const startsWord = (text: string) =>
    words.every((word) => ` ${text}`.includes(` ${word}`));

  const byWord: { product: Product; category: Category }[] = [];
  const byName: typeof byWord = [];
  const byRest: typeof byWord = [];
  for (const { category, products } of sections) {
    for (const product of products) {
      const names = normalizeText(
        [product.name_tr, product.name_en, product.name_ar].join(" ")
      );
      const rest = normalizeText(
        [
          product.description_tr,
          product.description_en,
          product.description_ar,
          category.name_tr,
          category.name_en,
          category.name_ar,
        ].join(" ")
      );
      if (startsWord(names)) byWord.push({ product, category });
      else if (has(names)) byName.push({ product, category });
      else if (has(`${names} ${rest}`)) byRest.push({ product, category });
    }
  }
  return [...byWord, ...byName, ...byRest];
}
