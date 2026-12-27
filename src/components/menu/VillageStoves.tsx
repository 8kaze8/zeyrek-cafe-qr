import { useEffect, useRef, useState, type CSSProperties } from "react";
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

/** Büyük evin ateşi: en üst seviye ve bir seviyenin sönme süresi (ms). */
const FULL_FIRE = 5;
const COOLING = 4000;
const DOOR_SPARKS = [...SPARKS, -10, 9, -3];
/** Duman parçalarının yanma sırası; hangi seviyede olsa aralıklar eşite yakın kalır. */
const PUFFS = [0, 4, 2, 5, 1, 6, 3, 7];

/** Kıvılcımlar bacadan çıkar; art arda dokunuşta baştan başlar. */
function flare(button: HTMLElement, count = SPARKS.length, reach = 1) {
  if (reducedMotion()) return;
  button.querySelectorAll<HTMLElement>(".kivilcim").forEach((spark, i) => {
    spark.getAnimations().forEach((a) => a.cancel());
    if (i >= count) return;
    const x = (DOOR_SPARKS[i] + (Math.random() - 0.5) * 8) * reach;
    spark.animate?.(
      [
        { transform: "none", opacity: 1 },
        {
          transform: `translate(${x}px, ${(-20 - i * 4) * reach}px)`,
          opacity: 1,
          offset: 0.6,
        },
        {
          transform: `translate(${x * 1.5}px, ${-14 * reach}px) scale(0.4)`,
          opacity: 0,
        },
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

/**
 * Eve dokununca sobası yanar: pencere ışır, baca tüter. Yanan sobaya odun atılır.
 * Karanlık pencerede ara sıra kıpırdayan zayıf ışık dokunulabileceğini anlatır.
 */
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
              <path
                className={`cam-daveti cam-daveti-${i + 1}`}
                fill="#f5b942"
                d={C.EV_CAM}
              />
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

/**
 * Oyuncuların kapısını çaldığı ev: sobası baştan yanıktır. Her odun ateşi bir
 * seviye harlar, atılmazsa yavaşça iner. Seviye CSS'e --har (0-5) olarak geçer.
 * İlk dokunuşa kadar kor nefes alır gibi parlar; yükleme sobasına dokunan için de susar.
 */
export function DoorStove({ language }: { language: Language }) {
  const [fire, setFire] = useState({ level: 0, rising: false });
  const [inviting, setInviting] = useState(
    () => !document.documentElement.hasAttribute("data-soba-dokundu")
  );
  const house = useRef<HTMLSpanElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const { level, rising } = fire;
  // Aynı çizimden önce gelen art arda dokunuşlar da ayrı ayrı sayılır.
  const current = useRef(0);

  // Sahne görünmüyorken ateş de sayaç da bekler.
  useEffect(() => {
    const element = button.current;
    if (!fire.level || !element) return;
    let timer = 0;
    let visible = true;
    const wait = () => {
      clearTimeout(timer);
      if (!visible || document.hidden) return;
      timer = window.setTimeout(() => {
        current.current = fire.level - 1;
        setFire({ level: current.current, rising: false });
      }, COOLING);
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      wait();
    });
    wait();
    observer.observe(element);
    document.addEventListener("visibilitychange", wait);
    return () => {
      clearTimeout(timer);
      observer.disconnect();
      document.removeEventListener("visibilitychange", wait);
    };
  }, [fire]);

  const addLog = () => {
    const next = Math.min(current.current + 1, FULL_FIRE);
    current.current = next;
    setFire({ level: next, rising: true });
    setInviting(false);
    [house.current, button.current].forEach(
      (part) => part && flare(part, 3 + next, 1 + next * 0.2)
    );
    if (reducedMotion()) return;
    const play = (part: string, frames: Keyframe[], duration: number) => {
      const element = button.current?.querySelector(part);
      element?.getAnimations().forEach((a) => a.cancel());
      element?.animate?.(frames, { duration, easing: "ease-out" });
    };
    play(
      ".ocak",
      [
        { transform: "none" },
        { transform: "scale(1.1, 0.88)", offset: 0.3 },
        { transform: "scale(0.98, 1.04)", offset: 0.65 },
        { transform: "none" },
      ],
      340
    );
    play(
      ".dusen-odun",
      [
        { transform: "translate(872px, 458px) rotate(-50deg)", opacity: 1 },
        {
          transform: "translate(900px, 512px) rotate(6deg)",
          opacity: 1,
          offset: 0.75,
        },
        { transform: "translate(901px, 522px) scale(0.6)", opacity: 0 },
      ],
      320
    );
    play(
      ".alevler",
      [
        { transform: "none" },
        { transform: "scale(1.1, 1.35)", offset: 0.35 },
        { transform: "none" },
      ],
      450
    );
  };

  const heat = {
    "--har": level,
    "--gecis": rising ? "0.3s" : "1.4s",
  } as CSSProperties;
  const puffs = level ? level + 3 : 2;
  return (
    <>
      <span
        ref={house}
        aria-hidden="true"
        data-soba-evi=""
        className="buyuk-ev"
        style={heat}
      >
        <svg viewBox="804 302 364 246">
          <path className="har-isigi har-kar" fill="#fbe3a4" d={C.HUZME} />
          {inviting && (
            <path className="kor-nefesi" fill="#fdf0c8" d={C.HUZME} />
          )}
          <path
            className="har-isigi"
            fill="#fdf0c8"
            stroke="#6b4528"
            strokeWidth="6"
            d={C.CAM}
          />
          <path
            fill="#3a2414"
            d="M1019 446l5 0 1 46-5 0zM990 467l65-1 0 4-65 1z"
          />
        </svg>
        <span className="baca-ucu">
          <span className="duman-sutunu">
            {PUFFS.map((slot, order) => (
              <span
                key={slot}
                className="duman-yeri"
                style={
                  {
                    opacity: order < puffs ? 1 : 0,
                    "--yer": slot,
                    "--sira": order,
                  } as CSSProperties
                }
              >
                <span className="gur-duman" />
              </span>
            ))}
          </span>
          {DOOR_SPARKS.map((x) => (
            <span key={x} className="kivilcim" />
          ))}
        </span>
      </span>
      <button
        ref={button}
        type="button"
        aria-label={translations.stove.add_log[language]}
        className="kapi-sobasi"
        style={heat}
        onClick={addLog}
      >
        <svg viewBox="864 440 72 110" aria-hidden="true">
          <path className="har-isigi" fill="#fdf0c8" d={C.KAPI} />
          <g className="ocak">
            <path className="kapi-isigi" fill="#23282c" d={C.KAPI_SOBA} />
            <path className="har-isigi" fill="#a83a1a" d={C.KAPI_SOBA} />
            {inviting && (
              <path className="kor-nefesi" fill="#c4431a" d={C.KAPI_SOBA} />
            )}
            <g className="alevler">
              <g className="har-alevi har-dis">
                <g transform="translate(901 528) scale(0.42) translate(-207 -143)">
                  <path className="alev" fill="#d9622b" d={C.ALEV} />
                </g>
              </g>
              <g className="har-alevi har-orta">
                <path
                  className="kapi-isigi alev"
                  fill="#d9622b"
                  d={C.KAPI_KOR}
                />
              </g>
              <g className="har-alevi har-ic">
                <path className="alev alev-ic" fill="#f7cf73" d={C.KAPI_KOR} />
              </g>
            </g>
            <path className="parlama" fill="#fbe3a4" d={C.KAPI_KOR} />
          </g>
          <g className="dusen-odun">
            <path fill="#8a5a32" d="M-13-4l23-1.5 1 8.5-23 1.5z" />
            <path fill="#d9b27c" d="M9-5.5l4 .8.6 7-3 1.4z" />
          </g>
        </svg>
        <span className="ocak-agzi">
          {inviting && <span className="kor-kivilcimi" />}
          {DOOR_SPARKS.map((x) => (
            <span key={x} className="kivilcim" />
          ))}
        </span>
      </button>
    </>
  );
}
