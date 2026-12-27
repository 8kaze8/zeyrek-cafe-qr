import { useEffect, useState } from "react";
import clsx from "clsx";
import { photoSizes } from "../../lib/photoSizes";

interface ProductImageProps {
  /** Veritabanındaki image_url; boşsa yedek çizim görünür. */
  url: string | null | undefined;
  alt: string;
  sizes: string;
  /** Ürün ayrıntısı: listede inmiş küçük boy hemen görünür, büyüğü üstüne gelir. */
  detail?: boolean;
  /** İlk ekrandaki fotoğraf beklemeden iner; "high" en önemlisidir. */
  priority?: "high" | "eager";
  /** Fotoğraf çizilmeye hazır ya da yerine yedek çizim geldi. */
  onReady?: () => void;
  /** Kutunun oranını verir; görsel gelse de gelmese de yer değişmez. */
  className?: string;
}

/** Önce hazır küçük boy, olmazsa aslı, o da olmazsa ince belli bardak. */
export function ProductImage({ url, className, ...image }: ProductImageProps) {
  return (
    <span className={clsx("relative block overflow-hidden bg-dew", className)}>
      {/* Yenilenen veride görsel değişmişse deneme baştan başlar. */}
      <Photo key={url} url={url} {...image} />
    </span>
  );
}

const FILL = "absolute inset-0 h-full w-full object-cover";

function Photo({
  url,
  alt,
  sizes,
  detail,
  priority,
  onReady,
}: Omit<ProductImageProps, "className">) {
  const [attempt, setAttempt] = useState<"sized" | "original" | "failed">(
    "sized"
  );
  const missing = !url || attempt === "failed";
  useEffect(() => {
    if (missing) onReady?.();
  }, [missing, onReady]);
  if (missing) return <TeaGlass />;
  const ready = attempt === "sized" ? photoSizes(url) : null;
  return (
    <>
      {detail && ready && (
        <img
          src={ready.small}
          width={400}
          height={400}
          alt=""
          onError={(e) => (e.currentTarget.hidden = true)}
          className={FILL}
        />
      )}
      <img
        // React 18 bu özniteliği yalnız küçük harfle tanır.
        {...(priority === "high" && { fetchpriority: "high" })}
        // loading, sizes ve srcSet src'den önce: Safari yoksa hemen indirir.
        loading={priority || detail ? "eager" : "lazy"}
        decoding="async"
        sizes={ready ? sizes : undefined}
        srcSet={
          ready
            ? `${detail ? "" : `${ready.small} 320w, `}${ready.large} 640w${detail ? `, ${url} 1200w` : ""}`
            : undefined
        }
        src={ready ? ready.large : url}
        width={400}
        height={400}
        alt={alt}
        onLoad={
          onReady &&
          ((e) => void e.currentTarget.decode().then(onReady, onReady))
        }
        onError={() => setAttempt(ready ? "original" : "failed")}
        className={FILL}
      />
    </>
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
