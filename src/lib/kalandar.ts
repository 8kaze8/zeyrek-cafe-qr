import type { Product } from "../types/menu";
import type { MenuSection } from "./menu";

/**
 * Kalandar: Doğu Karadeniz'in eski takvime göre yılbaşısı, 13 Ocak'ı 14 Ocak'a
 * bağlayan gece. Menünün başındaki bölüm her yıl bu tarihler arasında görünür,
 * iki gün de dahildir (AA-GG, İstanbul saati). Tarihi değiştirmek için yalnızca
 * burayı düzenleyin.
 */
const SEASON = { from: "01-01", to: "01-14" };
const TIME_ZONE = "Europe/Istanbul";

/** Önizleme: ?kalandar=1 tarihten bağımsız açar, ?kalandar=0 kapatır. */
export const KALANDAR_PARAM = "kalandar";

/** Bölümde gösterilecek Karadeniz yemekleri. Menüde yoksa ya da pasifse çıkmaz. */
const REGIONAL_PRODUCT_IDS = [
  "-OSAiWnsbOe4Dhd5erMV", // Kuymak
  "-ONyXVVjls4H2azvqtTb", // Akçaabat Köfte
];

export function isKalandar(preview: string | null, now = new Date()): boolean {
  if (preview === "1") return true;
  if (preview === "0") return false;
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: TIME_ZONE,
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const part = (type: string) => parts.find((p) => p.type === type)?.value;
  const today = `${part("month")}-${part("day")}`;
  return today >= SEASON.from && today <= SEASON.to;
}

export function findRegionalProducts(sections: MenuSection[]): Product[] {
  const products = sections.flatMap((s) => s.products);
  return REGIONAL_PRODUCT_IDS.flatMap((id) =>
    products.filter((p) => p.id === id)
  );
}
