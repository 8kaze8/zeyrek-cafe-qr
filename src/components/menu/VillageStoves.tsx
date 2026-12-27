import { useState, type CSSProperties } from "react";
import type { Language } from "../../types/menu";
import translations from "../../../translations.json";
import { reducedMotion } from "../../lib/motion";
import * as C from "./cizim";

/** Karşı kıyının evleri: telefondaki ve geniş ekrandaki yer (sahne birimi). */
const HOUSES = [
  { x: 583, wide: 806, y: 420 },
  { x: 655, wide: 882, y: 416 },
];
const SPARKS = [-15, -5, 4, 13, 0];

/** Kıvılcımlar bacadan çıkar; art arda dokunuşta baştan başlar. */
function flare(button: HTMLElement) {
  if (reducedMotion()) return;
  button.querySelectorAll<HTMLElement>(".kivilcim").forEach((spark, i) => {
    spark.getAnimations().forEach((a) => a.cancel());
    const x = SPARKS[i] + (Math.random() - 0.5) * 8;
    spark.animate?.(
      [
        { transform: "none", opacity: 1 },
        {
          transform: `translate(${x}px, ${-20 - i * 4}px)`,
          opacity: 1,
          offset: 0.6,
        },
        { transform: `translate(${x * 1.5}px, -14px) scale(0.4)`, opacity: 0 },
      ],
      { duration: 480 + i * 60, easing: "ease-out" }
    );
  });
  button
    .querySelector(".parlama")
    ?.animate?.([{ opacity: 1 }, { opacity: 0 }], 450);
}

function Chimney({ smoking }: { smoking: boolean }) {
  return (
    <>
      {smoking && (
        <>
          <span className="duman" />
          <span className="duman duman-2" />
        </>
      )}
      {SPARKS.map((x) => (
        <span key={x} className="kivilcim" />
      ))}
    </>
  );
}

interface VillageStovesProps {
  language: Language;
  lit: boolean[];
  onLight: (index: number) => void;
}

/** Eve dokununca sobası yanar: pencere ışır, baca tüter. Yanan sobaya odun atılır. */
export function VillageStoves({ language, lit, onLight }: VillageStovesProps) {
  const text = translations.stove;
  return (
    <>
      {HOUSES.map(({ x, wide, y }, i) => (
        <button
          key={x}
          type="button"
          aria-label={
            (lit[i] ? text.add_log : text.light)[language] + ` (${i + 1})`
          }
          className="koy-evi"
          style={{ "--x": x, "--genis-x": wide, "--y": y } as CSSProperties}
          onClick={(e) => {
            onLight(i);
            flare(e.currentTarget);
          }}
        >
          <svg viewBox="-36 -62 72 64" aria-hidden="true">
            <path fill="#3a2414" d={C.EV_DUVAR} />
            <path fill="#6b4528" d={C.EV_KESIK} />
            <path fill="#5b6a72" d={C.EV_BACA} />
            <path fill="#dfe8ec" d={C.EV_CATI} />
            <path fill="#1d120a" d={C.EV_KAPI} />
            <path fill="#2f4c5e" d={C.EV_CAM} />
            {!lit[i] && (
              <path className="kor" fill="#e2682c" d="M-14-7l3-5 3 5-3 1z" />
            )}
            <path
              className="ev-isigi"
              style={{ opacity: lit[i] ? 1 : 0 }}
              fill="#f5b942"
              d={C.EV_CAM}
            />
            <path className="parlama" fill="#fbe3a4" d={C.EV_CAM} />
            <path fill="#3a2414" d="M-12-18h2v13h-2z" />
          </svg>
          <span className="baca-ucu">
            <Chimney smoking={lit[i]} />
          </span>
        </button>
      ))}
    </>
  );
}

/** Oyuncuların kapısını çaldığı ev: sobası baştan yanıktır, dokundukça odun atılır. */
export function DoorStove({ language }: { language: Language }) {
  const [logs, setLogs] = useState(0);
  return (
    <>
      <span aria-hidden="true" data-soba-evi="" className="buyuk-ev">
        <span className="baca-ucu">
          <Chimney smoking />
        </span>
      </span>
      <button
        type="button"
        aria-label={translations.stove.add_log[language]}
        className="kapi-sobasi"
        onClick={(e) => {
          setLogs(logs + 1);
          flare(e.currentTarget.previousElementSibling as HTMLElement);
          flare(e.currentTarget);
        }}
      >
        <svg viewBox="864 440 72 110" aria-hidden="true">
          <path className="kapi-isigi" fill="#23282c" d={C.KAPI_SOBA} />
          <g key={logs} className={logs ? "harla" : undefined}>
            <path className="kapi-isigi alev" fill="#d9622b" d={C.KAPI_KOR} />
          </g>
          <path className="parlama" fill="#fbe3a4" d={C.KAPI_KOR} />
        </svg>
      </button>
    </>
  );
}
