/**
 * Panelden seçilen görseli yüklemeden önce küçültüp WebP'ye çevirir.
 * Telefon fotoğrafı (4-10 MB) böylece birkaç yüz KB'ye iner.
 */

const MAX_EDGE = 1600;
const QUALITY = 0.82;

/** Mesajı doğrudan panelde gösterilebilen hata. */
export class ImagePrepareError extends Error {}

async function decode(file: File): Promise<HTMLImageElement> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    return img;
  } catch {
    throw new ImagePrepareError(
      "Bu görsel açılamadı. JPG, PNG veya WebP bir dosya seçin."
    );
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function encodeWebp(
  canvas: HTMLCanvasElement,
  context: CanvasRenderingContext2D
): Promise<Blob> {
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/webp", QUALITY)
  );
  if (blob?.type === "image/webp") return blob;

  // Safari canvas'tan WebP üretemez, sessizce PNG döner. Kodlayıcı yalnızca
  // o durumda indirilir.
  const { default: encode } = await import("@jsquash/webp/encode");
  const pixels = context.getImageData(0, 0, canvas.width, canvas.height);
  const buffer = await encode(pixels, { quality: QUALITY * 100 });
  return new Blob([buffer], { type: "image/webp" });
}

export async function prepareImageForUpload(file: File): Promise<File> {
  const img = await decode(file);
  const longest = Math.max(img.naturalWidth, img.naturalHeight);
  if (!longest) {
    throw new ImagePrepareError("Bu görselin boyutu okunamadı.");
  }
  const scale = Math.min(1, MAX_EDGE / longest);

  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
  const context = canvas.getContext("2d");
  if (!context) throw new ImagePrepareError("Görsel küçültülemedi.");
  context.imageSmoothingQuality = "high";
  context.drawImage(img, 0, 0, canvas.width, canvas.height);

  const blob = await encodeWebp(canvas, context);
  // Zaten küçük bir WebP ise yeniden sıkıştırmak kazandırmıyorsa aslını koru.
  if (file.type === "image/webp" && scale === 1 && file.size <= blob.size) {
    return file;
  }
  const baseName = file.name.replace(/\.[^.]+$/, "") || "gorsel";
  return new File([blob], `${baseName}.webp`, { type: "image/webp" });
}
