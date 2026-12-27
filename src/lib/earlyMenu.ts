import type { Category, Product } from "../types/menu";
import { fetchCategories, fetchProducts } from "./firebase-admin";

/**
 * vite.config.ts menü verisini sayfanın başında, uygulama daha inerken ister.
 * Yanıt bir kez kullanılır; yoksa ya da hata verdiyse Firebase SDK'si devralır.
 */
type Rows = Record<string, object> | null;
type Early = Record<"categories" | "products", Promise<Rows>>;

function take<T extends { order: number }>(
  name: keyof Early,
  fallback: () => Promise<T[]>
): Promise<T[]> {
  const early = (window as { __menu?: Partial<Early> }).__menu;
  const request = early?.[name];
  if (!early || !request) return fallback();
  delete early[name];
  return request.then(
    (rows) =>
      Object.entries(rows ?? {})
        .map(([id, row]) => ({ id, ...row }) as unknown as T)
        .sort((a, b) => a.order - b.order),
    fallback
  );
}

export const loadCategories = () =>
  take<Category>("categories", fetchCategories);
export const loadProducts = () =>
  take<Product>("products", () => fetchProducts());
