import type { Category, Product } from "../types/menu";

/**
 * Menü verisi için hafif "stale-while-revalidate" cache.
 *
 * Menü; önceki ziyaretten kalan veriyle anında açılır (cache'den okunur),
 * ardından arka planda Firebase'den taze veri çekilip hem ekran hem cache
 * güncellenir. QR menüsünde müşteri çoğunlukla yeni bir sekmede açtığı için
 * sekme ömrüyle sınırlı sessionStorage yerine kalıcı localStorage kullanılır.
 *
 * Sıfır bağımlılık; tarayıcı API'leri kullanılamadığında (private mode vb.)
 * sessizce devre dışı kalır, asla hata fırlatmaz.
 */

const KEY = "zeyrek_menu_cache_v1";

export interface MenuData {
  categories: Category[];
  products: Product[];
}

export function readMenuCache(): MenuData | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { data?: MenuData } | null;
    const data = parsed?.data;
    if (
      !data ||
      !Array.isArray(data.categories) ||
      !Array.isArray(data.products)
    ) {
      return null;
    }
    // Eski sürümden ya da yarım yazılmış kayıttan kalan bozuk satırlar menüyü
    // düşürmesin; tazesi zaten arkadan gelir.
    const usable = (item: { id?: unknown } | null) =>
      typeof item?.id === "string";
    const menu = {
      categories: data.categories.filter(usable),
      products: data.products.filter(usable),
    };
    return menu.categories.length && menu.products.length ? menu : null;
  } catch {
    return null;
  }
}

export function writeMenuCache(data: MenuData): void {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ts: Date.now(), data }));
  } catch {
    // kota dolu / depolama kapalı → sessizce yoksay
  }
}
