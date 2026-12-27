import { useState } from "react";
import clsx from "clsx";
import { imageSrcSet, optimizedImage } from "../../lib/image";

interface ProductImageProps {
  /** Veritabanındaki image_url; boşsa yedek çizim görünür. */
  url: string | null | undefined;
  alt: string;
  /** İstenecek genişlikler (px), küçükten büyüğe. */
  widths: number[];
  sizes: string;
  eager?: boolean;
  /** Kutunun oranını verir; görsel gelse de gelmese de yer değişmez. */
  className?: string;
}

/** Önce küçültülmüş görsel, olmazsa aslı, o da olmazsa ince belli bardak. */
export function ProductImage({ url, className, ...image }: ProductImageProps) {
  return (
    <span className={clsx("relative block overflow-hidden bg-dew", className)}>
      {/* Yenilenen veride görsel değişmişse deneme baştan başlar. */}
      <Photo key={url} url={url} {...image} />
    </span>
  );
}

function Photo({
  url,
  alt,
  widths,
  sizes,
  eager = false,
}: Omit<ProductImageProps, "className">) {
  const [attempt, setAttempt] = useState<"optimized" | "original" | "failed">(
    "optimized"
  );
  if (!url || attempt === "failed") return <TeaGlass />;
  const optimized = attempt === "optimized";
  return (
    <img
      // sizes ve srcSet, src'den önce: Safari yoksa büyük görseli de indirir.
      sizes={sizes}
      srcSet={optimized ? imageSrcSet(url, widths) : undefined}
      src={
        optimized
          ? optimizedImage(url, { width: widths[widths.length - 1] })
          : url
      }
      width={400}
      height={400}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      onError={() => setAttempt(optimized ? "original" : "failed")}
      className="absolute inset-0 h-full w-full object-cover"
    />
  );
}

/** Fotoğrafı olmayan ürünün yeri; çizim sahnedekilerle aynı düz kesimlidir. */
function TeaGlass() {
  return (
    <svg
      viewBox="0 0 80 80"
      aria-hidden="true"
      className="absolute inset-0 m-auto h-full max-h-40 w-full fill-current text-reed"
    >
      <path d="M29 19l22-1-1 11q-5 8 0 16l1 9-6 6H35l-6-6 1-9q5-8 0-16zM32 22l1 7 14-1 1-7z" />
      <path d="M20 62l40-1-5 5-30 .5z" />
    </svg>
  );
}
