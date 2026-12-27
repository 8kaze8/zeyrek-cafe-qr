import { lazy, Suspense, useEffect, useRef, useState } from "react";
import type { Language, Product } from "../../types/menu";
import type { MenuSection } from "../../lib/menu";

/** Menünün sonuna yaklaşılınca iner; inmezse menü onsuz çalışır. */
const TorbaOyunu = lazy(() =>
  import("./TorbaOyunu").catch(() => ({ default: () => <></> }))
);

export interface KalandarTorbasiProps {
  sections: MenuSection[];
  language: Language;
  onOpen: (product: Product) => void;
}

/** Son kategoriden sonra bacadan sarkan torbanın yeri. */
export function KalandarTorbasi(props: KalandarTorbasiProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    if (near || !ref.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setNear(true);
      },
      { rootMargin: "1200px 0px" }
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [near]);

  // Oyunun boyu kadar yer: inince alttaki ateş kaymaz.
  const space = <div ref={ref} className="h-[455px] lg:h-[358px]" />;
  if (!near) return space;
  return (
    <Suspense fallback={space}>
      <TorbaOyunu {...props} />
    </Suspense>
  );
}
