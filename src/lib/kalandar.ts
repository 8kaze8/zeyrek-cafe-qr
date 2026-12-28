import type { MenuSection } from "./menu";

/**
 * Kalandar tasarımı: açılıştaki gece sahnesi, gece renkleri, ev cepheli
 * kategoriler ve sayfa sonundaki ateş. Bitirmek için `false` yapıp yayınlayın;
 * menü gündüz hâline döner, ürünler aynı kalır.
 */
export const KALANDAR_ACIK = true;

/** Önizleme: ?kalandar=1 açar, ?kalandar=0 kapatır. */
export const KALANDAR_PARAM = "kalandar";

export function isKalandar(preview: string | null): boolean {
  if (preview === "1") return true;
  if (preview === "0") return false;
  return KALANDAR_ACIK;
}

/**
 * Karakoncilo'nun sorusu ve bilene ikram. Kadir'in onayıyla canlıda açıktır.
 * Yalnız ikramı bitirmek için `false` yapıp yayınlayın; menü aynı kalır. Kural
 * metni ve kapsam: src/lib/ikram.ts. Kalandar kapalıysa bu da kapalıdır.
 */
export const KARAKONCILO_IKRAM = true;

/** Önizleme: ?ikram=1 "Deneme" yazısıyla açar, ?ikram=yeni günlük hakkı da siler. */
export const IKRAM_PARAM = "ikram";
export type IkramMode = "canli" | "deneme" | "deneme-yeni";

export function ikramMode(
  kalandar: boolean,
  preview: string | null
): IkramMode | null {
  if (!kalandar) return null;
  if (preview === "1") return "deneme";
  if (preview === "yeni") return "deneme-yeni";
  return KARAKONCILO_IKRAM ? "canli" : null;
}

/** Yöre ağzıyla, her dilde aynen durur. Kaynak: karadeniz.gov.tr/torenler-8 */
export const MANI = [
  "İşte gelduk kapiniza",
  "Selam verdik yapiniza",
  "Selamumi almazsanız",
  "Daha gelmem kapiniza",
];

/** Kalandar'da kendi kategorisinin başına geçen Karadeniz yemekleri. */
const REGIONAL_PRODUCT_IDS = new Set([
  "-OSAiWnsbOe4Dhd5erMV", // Kuymak
  "-ONyXVVjls4H2azvqtTb", // Akçaabat Köfte
]);

export function regionalFirst(sections: MenuSection[]): MenuSection[] {
  const rank = (id: string) => (REGIONAL_PRODUCT_IDS.has(id) ? 0 : 1);
  return sections.map((section) => ({
    ...section,
    products: [...section.products].sort((a, b) => rank(a.id) - rank(b.id)),
  }));
}
