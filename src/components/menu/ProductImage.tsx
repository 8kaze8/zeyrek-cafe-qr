import { useState } from "react";
import clsx from "clsx";
import { imageSrcSet, optimizedImage } from "../../lib/image";

interface ProductImageProps {
  url: string;
  alt: string;
  /** İstenecek genişlikler (px), küçükten büyüğe. */
  widths: number[];
  sizes: string;
  eager?: boolean;
  className?: string;
}

/** 4:3 kutuda ürün görseli. Önce küçültülmüş hâli, olmazsa aslı denenir; o da
 *  açılmazsa kutu boş zemin olarak kalır, sayfa kaymaz. */
export function ProductImage({
  url,
  alt,
  widths,
  sizes,
  eager = false,
  className,
}: ProductImageProps) {
  const [attempt, setAttempt] = useState<"optimized" | "original" | "failed">(
    "optimized"
  );
  const optimized = attempt === "optimized";

  return (
    <span
      className={clsx("block aspect-[4/3] overflow-hidden bg-dew", className)}
    >
      {attempt !== "failed" && (
        <img
          src={
            optimized
              ? optimizedImage(url, { width: widths[widths.length - 1] })
              : url
          }
          srcSet={optimized ? imageSrcSet(url, widths) : undefined}
          sizes={sizes}
          width={400}
          height={300}
          alt={alt}
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          onError={() => setAttempt(optimized ? "original" : "failed")}
          className="h-full w-full object-cover"
        />
      )}
    </span>
  );
}
