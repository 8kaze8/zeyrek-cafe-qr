import { useEffect, useMemo, useRef, useState } from "react";
import translations from "../../../translations.json";
import { formatPrice } from "../../lib/format";
import { localName } from "../../lib/menu";
import { usePauseOffscreen } from "../../lib/motion";
import { torbadanCek, torbaHavuzu, torbaNotu } from "../../lib/torba";
import type { KalandarTorbasiProps } from "./KalandarTorbasi";
import { ProductImage } from "./ProductImage";
import { TorbaCizimi } from "./TorbaCizimi";
import "./torba.css";

/** İp en çok bu kadar iner. */
const PULL_MAX = 28;

/** Kalandar torbası: ipi çekene menüden bir ürün önerir. İkram değildir. */
export default function TorbaOyunu({
  sections,
  language,
  onOpen,
}: KalandarTorbasiProps) {
  const text = translations.kalandar_bag;
  const ref = usePauseOffscreen<HTMLElement>();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const ropeRef = useRef<HTMLSpanElement>(null);
  const pool = useMemo(() => torbaHavuzu(sections), [sections]);
  const [pick, setPick] = useState<{ id: string; turn: number } | null>(null);
  const drawn = useRef(new Set<string>());
  // Ürün her çizimde menüden okunur: fiyat ve ad hep günceldir.
  const product = pick && pool.find((p) => p.id === pick.id);

  const draw = () => {
    const next = torbadanCek(pool, pick?.id ?? null, drawn.current);
    if (!next) return;
    drawn.current.add(next.id);
    setPick({ id: next.id, turn: (pick?.turn ?? 0) + 1 });
  };

  // Öneri ekranın altında kaldıysa görünecek kadar kayar.
  const resultRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (pick) resultRef.current?.scrollIntoView({ block: "nearest" });
  }, [pick]);

  const pull = useRef({ from: 0, by: 0, active: false, doneAt: -1000 });
  const setPull = (by: number, active: boolean) => {
    const button = buttonRef.current;
    pull.current.by = by;
    pull.current.active = active;
    button?.style.setProperty("--cek", `${by}px`);
    button?.toggleAttribute("data-cekiliyor", active);
  };
  const release = (e: React.PointerEvent) => {
    const { active, by } = pull.current;
    if (!active) return;
    buttonRef.current?.style.setProperty("--cekik", `${by}px`);
    setPull(0, false);
    // Hiç inmediyse dokunmadır; tıklama olayı çeker.
    if (by <= 0) return;
    pull.current.doneAt = e.timeStamp;
    draw();
  };

  // Parmak aşağı giderse ip çekilir, yukarı giderse sayfa her zamanki gibi kayar.
  const empty = pool.length === 0;
  useEffect(() => {
    const rope = ropeRef.current;
    if (!rope) return;
    let from = 0;
    const start = (e: TouchEvent) => {
      from = e.touches[0].clientY;
    };
    const move = (e: TouchEvent) => {
      const by = e.touches[0].clientY - from;
      if (e.cancelable && e.touches.length === 1 && by > 0) e.preventDefault();
    };
    rope.addEventListener("touchstart", start, { passive: true });
    rope.addEventListener("touchmove", move, { passive: false });
    return () => {
      rope.removeEventListener("touchstart", start);
      rope.removeEventListener("touchmove", move);
    };
  }, [empty]);

  if (empty) return null;
  const [before, after] = text.result[language].split("{product}");
  const note = product && torbaNotu(product.id, language);
  const name = product ? localName(product, language) : "";
  // Dondurmanın adı "Muz" olabilir; kategorisi yanında yazar.
  const category = sections.find(
    (s) => s.category.id === product?.category_id
  )?.category;
  const categoryName = category ? localName(category, language) : "";
  return (
    <section ref={ref} aria-labelledby="kalandar-torbasi" className="torba">
      <div className="torba-anlati">
        <h2
          id="kalandar-torbasi"
          className="text-2xl font-extrabold leading-tight"
        >
          {text.title[language]}
        </h2>
        <p className="mt-2 text-base leading-snug text-moss">
          {text.about[language]}
        </p>
      </div>

      <button
        ref={buttonRef}
        type="button"
        className="torba-dugme"
        onClick={(e) => {
          // Fareyle çekip bırakınca gelen tıklama ikinci kez çekmesin.
          if (e.detail > 0 && e.timeStamp - pull.current.doneAt < 300) return;
          buttonRef.current?.style.setProperty("--cekik", "0px");
          draw();
        }}
      >
        <TorbaCizimi open={!!product} turn={pick?.turn ?? 0} />
        <span
          ref={ropeRef}
          aria-hidden="true"
          className="torba-ip"
          onPointerDown={(e) => {
            if (!e.isPrimary || e.button !== 0) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            pull.current.from = e.clientY;
            setPull(0, true);
          }}
          onPointerMove={(e) => {
            if (!pull.current.active) return;
            const by = e.clientY - pull.current.from;
            setPull(Math.min(PULL_MAX, Math.max(0, by)), true);
          }}
          onPointerUp={release}
          onPointerCancel={() => setPull(0, false)}
        />
        <span className="torba-yazi">
          {(product ? text.again : text.pull)[language]}
        </span>
      </button>

      <div ref={resultRef} role="status" className="torba-sonuc">
        {product && (
          <button
            key={pick.turn}
            type="button"
            onClick={() => onOpen(product)}
            className="torba-urun flex w-full items-center gap-3 border-y border-line py-2 text-start hover:bg-dew/60"
          >
            <ProductImage
              url={product.image_url}
              alt=""
              widths={[88, 176, 264]}
              sizes="88px"
              className="aspect-square w-[88px] shrink-0 rounded-md"
            />
            <span className="flex min-w-0 flex-1 items-baseline justify-between gap-3">
              <span className="min-w-0">
                <span className="block text-lg font-medium leading-snug [overflow-wrap:anywhere]">
                  {before}
                  <bdi className="font-extrabold">{name}</bdi>
                  {after}
                </span>
                <span className="mt-1 block text-base leading-snug text-moss">
                  {text.suggestion[language]}
                  {categoryName !== name && `: ${categoryName}`}
                  {note && <span className="block">{note}</span>}
                </span>
              </span>
              <span className="price shrink-0 text-lg font-extrabold leading-snug text-fiyat">
                {formatPrice(product.price, language)}
              </span>
            </span>
          </button>
        )}
      </div>
    </section>
  );
}
