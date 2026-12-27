import type { Category, Product } from "../types/menu";
import { DATABASE_URL } from "./databaseUrl";

/**
 * Menü verisini okur. vite.config.ts ilk isteği sayfanın başında, uygulama daha
 * inerken yapar; yanıt bir kez kullanılır, yoksa ya da hata verdiyse yeniden
 * istenir. Müşteri yalnızca okur, bu yüzden Firebase SDK'si menüye inmez.
 */
type Name = "categories" | "products";
type Rows = Record<string, object> | null;

async function request(name: Name): Promise<Rows> {
  const response = await fetch(`${DATABASE_URL}/${name}.json`);
  if (!response.ok) throw new Error(`${name}: ${response.status}`);
  return response.json();
}

async function load<T extends { order: number }>(name: Name): Promise<T[]> {
  const early = (window as { __menu?: Partial<Record<Name, Promise<Rows>>> })
    .__menu;
  const first = early?.[name];
  if (early) delete early[name];
  const rows = first
    ? await first.catch(() => request(name))
    : await request(name);
  return Object.entries(rows ?? {})
    .map(([id, row]) => ({ id, ...row }) as unknown as T)
    .sort((a, b) => a.order - b.order);
}

export const loadCategories = () => load<Category>("categories");
export const loadProducts = () => load<Product>("products");
