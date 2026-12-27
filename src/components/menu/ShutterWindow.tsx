import { useEffect, useRef, useState } from "react";
import type { Language } from "../../types/menu";
import translations from "../../../translations.json";
import { reducedMotion } from "../../lib/motion";
import { ProductImage } from "./ProductImage";

interface ShutterWindowProps {
  url: string | null | undefined;
  name: string;
  language: Language;
  priority?: "high" | "eager";
}

/** Kategorinin tek büyük fotoğrafı, ahşap pencerede. Fotoğraf inip pencere
 *  ekranın ortasına gelince kepenk bir kez açılır; sonra dokununca oynar. */
export function ShutterWindow({
  url,
  name,
  language,
  priority,
}: ShutterWindowProps) {
  // Azaltılmış harekette, ya da görünürlük izlenemiyorsa kepenk baştan açıktır.
  const [open, setOpen] = useState(
    () => reducedMotion() || !("IntersectionObserver" in window)
  );
  const [ready, setReady] = useState(open);
  const done = useRef(open);
  const ref = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!ready || done.current || !ref.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        if (done.current) return;
        done.current = true;
        setOpen(true);
      },
      { rootMargin: "-20% 0px -20% 0px" }
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [ready]);

  return (
    <>
      <button
        ref={ref}
        type="button"
        aria-label={`${name}: ${translations.open_shutters[language]}`}
        aria-pressed={open}
        data-kapali={open ? undefined : ""}
        onClick={() => {
          // Fotoğraf yoldayken açılmaz; inince kendi açılır.
          if (!ready) return;
          done.current = true;
          setOpen(!open);
        }}
        className="pencere"
      >
        <ProductImage
          url={url}
          alt=""
          sizes="(min-width: 1024px) 424px, (min-width: 640px) 576px, 100vw"
          priority={priority}
          onReady={() => setReady(true)}
          className="erit h-full w-full"
        />
        <span className="kanat" />
        <span className="kanat kanat-sag" />
      </button>
      <span aria-hidden="true" className="denizlik" />
    </>
  );
}
