import { useEffect, useState } from "react";
import clsx from "clsx";
import { reducedMotion, usePauseOffscreen } from "../../lib/motion";
import { KarakonciloHead } from "./KalandarFigures";

/** Karakonçilo her açılışta tek bir eve uğrar. */
let visited = false;
/** İlk iki evde görünmez; önce menüye bakılsın. */
const FIRST_HOUSE = 2;

/** Kategori evinin pencereleri. Birinde ışık söner, karanlıkta iki göz kalır. */
export function HouseWindows({
  index,
  lit,
  quiet,
}: {
  index: number;
  lit: boolean;
  /** Karakoncilo bu açılışta soru soracak; pencerede ayrıca görünmez. */
  quiet?: boolean;
}) {
  // Azaltılmış harekette Karakonçilo üçüncü evin penceresinde kıpırdamadan durur.
  const [guest, setGuest] = useState(
    () => !quiet && index === FIRST_HOUSE && reducedMotion()
  );
  const ref = usePauseOffscreen<SVGSVGElement>(guest);

  useEffect(() => {
    const element = ref.current;
    if (quiet || !element || index < FIRST_HOUSE || visited || reducedMotion())
      return;
    let timer = 0;
    const bar =
      document.querySelector<HTMLElement>(".cubuk")?.offsetHeight ?? 0;
    // Hızla geçilen evde değil, başında durulan evde ortaya çıkar.
    const observer = new IntersectionObserver(
      ([entry]) => {
        clearTimeout(timer);
        if (visited) observer.disconnect();
        else if (entry.isIntersecting)
          timer = window.setTimeout(() => {
            if (visited || document.hidden) return;
            visited = true;
            observer.disconnect();
            setGuest(true);
          }, 700);
      },
      { rootMargin: `-${bar}px 0px -25% 0px`, threshold: 1 }
    );
    observer.observe(element);
    return () => {
      clearTimeout(timer);
      observer.disconnect();
    };
  }, [index, quiet, ref]);

  return (
    <svg
      ref={ref}
      viewBox="0 0 76 44"
      className="h-11 w-[76px] shrink-0 overflow-visible"
      aria-hidden="true"
    >
      <path
        fill="#2c1a0d"
        d="M0 .5L34 0l.4 44L0 43.600zM42 0l34 .5-.4 43.500L42 44z"
      />
      <path fill="#f2c766" d="M4 4h26v36H4zM46 4h26v36H46z" />
      <path
        fill="#2c1a0d"
        d="M15.500 4h3v36h-3zM4 20.500h26v3H4zM57.500 4h3v36h-3zM46 20.500h26v3H46z"
      />
      {guest && (
        <g
          className="misafir"
          onAnimationEnd={(e) => {
            if (e.animationName === "misafir-kar") setGuest(false);
          }}
        >
          {/* İç svg'ler çerçeve dışını keser. */}
          <svg x="4" y="4" width="26" height="36" viewBox="4 4 26 36">
            <g className="misafir-degnek">
              <path
                stroke="#5f3c23"
                strokeWidth="4"
                strokeLinecap="round"
                d="M14 46L20 11"
              />
              <path
                stroke="#15241f"
                strokeWidth="1.5"
                strokeLinecap="round"
                d="M16 13l8 2M16 18l7 1"
              />
              <path
                stroke="#2f241b"
                strokeWidth="8"
                strokeLinecap="round"
                d="M9 45l5-6"
              />
              <circle cx="16" cy="34" r="4" fill="#0b0908" />
            </g>
          </svg>
          <svg x="46" y="4" width="26" height="36" viewBox="46 4 26 36">
            <g className="misafir-yuz">
              <g transform="translate(-155.7 -25) scale(.7)">
                <KarakonciloHead />
              </g>
            </g>
          </svg>
          <path
            className="misafir-karanlik"
            fill="#14202a"
            d="M4 4h26v36H4zM46 4h26v36H46z"
          />
          <g className="misafir-goz" fill="#f5e8da">
            <circle cx="56.5" cy="24" r="1.6" />
            <circle cx="62.4" cy="24" r="1.6" />
          </g>
          <path
            className="misafir-kar"
            fill="#e6eef1"
            d="M50-6q3-5 8-3 6-3 9 2 2 5-4 5-4 3-8 0-6 1-5-4z"
          />
        </g>
      )}
      {/* Kapalı evin kepenkleri; ışık yanınca menteşesine doğru açılır. */}
      {[3, 17, 45, 59].map((x, i) => (
        <g
          key={x}
          className={clsx("kepenk", (lit || guest) && "kepenk-acik")}
          style={{ transformOrigin: `${i % 2 ? x + 14 : x}px 0` }}
        >
          <path fill="#94673d" d={`M${x} 3h14v38h-14z`} />
          <path
            fill="#4a2d17"
            d={`M${x + 4.3} 3h.8v38h-.8zM${x + 9} 3h.8v38H${x + 9}zM${i % 2 ? x : x + 13.2} 3h.8v38h-.8z`}
          />
          <path
            fill="#6b4528"
            d={`M${x} 9l14-.6v4l-14 .5zM${x} 31.500l14 .5v4l-14-.4z`}
          />
        </g>
      ))}
    </svg>
  );
}
