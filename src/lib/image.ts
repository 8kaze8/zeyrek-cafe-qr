import type { SyntheticEvent } from "react";

/**
 * Görsel optimizasyonu.
 *
 * Firebase Storage'daki görseller orijinal boyutta (çoğu büyük PNG) sunuluyor;
 * bu da mobilde yavaş yüklenmeye yol açıyor. Görselleri yeniden yüklemeden,
 * ücretsiz wsrv.nl görsel CDN'i üzerinden uçuşta yeniden boyutlandırıp WebP'ye
 * çeviriyoruz. Tek değişiklik noktası burası — proxy değiştirilmek istenirse
 * sadece PROXY_BASE güncellenir.
 *
 * Not: Uzun vadede en sağlam çözüm Firebase "Resize Images" eklentisidir.
 * Proxy erişilemezse `onImageError` orijinal görsele, o da olmazsa yerel
 * placeholder'a düşer; menü hiçbir durumda görselsiz kalmaz.
 */

const PROXY_BASE = "https://wsrv.nl/";

// Görseli olmayan ürün/kategoriler için hafif, ağ isteği gerektirmeyen
// yerel placeholder (marka renkli, çatal-bıçak simgesi).
const PLACEHOLDER_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="450" viewBox="0 0 600 450"><rect width="600" height="450" fill="#1a1f2e"/><g fill="none" stroke="#4fa3e3" stroke-opacity="0.35" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><path d="M255 175v100M280 175v100M267 275v40"/><path d="M267 175c0 20-25 20-25 0v-40M345 135c-18 0-30 25-30 55 0 18 12 28 26 28v97"/></g></svg>`;

export const PLACEHOLDER_IMAGE = `data:image/svg+xml,${encodeURIComponent(
  PLACEHOLDER_SVG
)}`;

function isRemote(url: string): boolean {
  return /^https?:\/\//i.test(url);
}

/** CDN'in erişebileceği adres. Sitenin kendi dosyaları (/roll.jpg) yalnızca
 *  yayındayken dışarıdan okunabilir. */
function absoluteUrl(url: string): string | null {
  if (isRemote(url)) return url;
  const { origin, protocol } = window.location;
  return url.startsWith("/") && protocol === "https:" ? origin + url : null;
}

export interface ImageOptions {
  width?: number;
  quality?: number;
}

/**
 * Verilen görsel URL'ini optimize edilmiş (WebP, istenen genişlik) bir CDN
 * URL'ine çevirir. data:/blob:/göreli URL'ler ve boş değerler dokunulmadan
 * (veya placeholder olarak) döner.
 */
export function optimizedImage(
  url: string | null | undefined,
  { width = 600, quality = 75 }: ImageOptions = {}
): string {
  if (!url) return PLACEHOLDER_IMAGE;
  const source = absoluteUrl(url);
  if (!source) return url; // data:, blob:, yerel geliştirme → olduğu gibi
  const params = new URLSearchParams({
    url: source,
    w: String(width),
    q: String(quality),
    output: "webp",
  });
  return `${PROXY_BASE}?${params.toString()}`;
}

/** Retina/responsive için srcSet üretir. Uzak olmayan URL'lerde undefined döner. */
export function imageSrcSet(
  url: string | null | undefined,
  widths: number[],
  quality?: number
): string | undefined {
  if (!url || !absoluteUrl(url)) return undefined;
  return widths
    .map((w) => `${optimizedImage(url, { width: w, quality })} ${w}w`)
    .join(", ");
}

/**
 * <img onError> handler'ı. Önce orijinal (proxy'siz) görsele, o da
 * yüklenemezse yerel placeholder'a düşer. Sonsuz döngüyü dataset bayrağıyla
 * engeller. Kullanım: img'e data-original={origUrl} verin.
 */
export function onImageError(e: SyntheticEvent<HTMLImageElement>): void {
  const img = e.currentTarget;
  if (img.dataset.imgFallback === "placeholder") return;

  const original = img.dataset.original;
  if (original && img.dataset.imgFallback !== "original") {
    img.dataset.imgFallback = "original";
    img.removeAttribute("srcset");
    img.src = original;
    return;
  }

  img.dataset.imgFallback = "placeholder";
  img.removeAttribute("srcset");
  img.src = PLACEHOLDER_IMAGE;
}
