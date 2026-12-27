import { useState, type CSSProperties, type ReactNode } from "react";
import clsx from "clsx";
import type { Language } from "../../types/menu";
import translations from "../../../translations.json";
import valley from "../../assets/kalandar-vadi.svg";
import { MANI } from "../../lib/kalandar";
import { usePauseOffscreen } from "../../lib/motion";
import { KadinKiligi, Karakoncilo } from "./KalandarFigures";
import { DoorStove, VillageStoves } from "./VillageStoves";
import * as C from "./cizim";

/** Karşı kıyıda uyanık birkaç pencere: x, y. Işıkları sırayla yanar. */
const VILLAGE: [number, number][] = [
  [1168, 330],
  [1192, 336],
  [1484, 214],
];

/** Bütün sobalar yanınca uyanan pencereler. */
const AWAKE: [number, number][] = [
  [512, 366],
  [538, 380],
  [1046, 322],
  [1070, 306],
  [1092, 322],
  [724, 408],
  [752, 410],
  [1118, 296],
  [1140, 318],
  [1240, 296],
  [1290, 262],
  [1432, 250],
];

/** Yağan taneler: yatay yer (%), düşme süresi ve başlangıç (sn). */
const SNOW: [number, number, number][] = [
  [6, 11, 2],
  [17, 14, 9],
  [29, 12, 5],
  [38, 15, 13],
  [49, 11, 8],
  [58, 13, 1],
  [68, 15, 6],
  [77, 12, 10],
  [87, 14, 3],
  [95, 11, 6],
];

interface KalandarHeroProps {
  language: Language;
  logo: ReactNode;
  languages: ReactNode;
}

/** Uzungöl'de Kalandar gecesi: oyuncular gelir, kapı açılır, bir kez. Kar usulca sürer. */
export function KalandarHero({ language, logo, languages }: KalandarHeroProps) {
  const ref = usePauseOffscreen<HTMLElement>();
  const [lit, setLit] = useState([false, false]);
  const awake = lit.every(Boolean);
  const text = translations.stove;
  return (
    <header
      ref={ref}
      className="relative overflow-hidden bg-[#1c435c] text-cream"
    >
      <div className="sahne absolute inset-x-0 bottom-0 h-[380px] lg:h-[calc(340px+10vw)]">
        <img
          src={valley}
          data-soba-sahne=""
          alt=""
          className="absolute inset-0 h-full w-full object-cover object-bottom"
        />
        <svg
          viewBox="0 0 1600 600"
          preserveAspectRatio="xMidYMax slice"
          aria-hidden="true"
          className="absolute inset-0 h-full w-full"
        >
          {VILLAGE.map(([x, y], i) => (
            <g key={x} className={x < 700 ? "lg:hidden" : "lg:rtl:hidden"}>
              <path
                fill="#7f9cac"
                d={`M${x - 9} ${y - 2}l12-10 15 9-3 2-10-2z`}
              />
              <path
                className="isik"
                style={{ animationDelay: `${0.2 + i * 0.16}s` }}
                fill="#f2b84b"
                d={
                  `M${x} ${y}l9-1 1 11-9 .5z` +
                  (y > 390 ? `M${x + 2} ${y + 34}l5 0-1 14-3-2z` : "")
                }
              />
            </g>
          ))}
          {AWAKE.map(([x, y], i) => (
            <path
              key={x}
              className={clsx(
                "uyanan",
                x < 700 && "lg:hidden",
                x > 1000 && "lg:rtl:hidden"
              )}
              style={{
                opacity: awake ? 1 : 0,
                transitionDelay: awake ? `${0.15 + i * 0.07}s` : "0s",
              }}
              fill="#f2b84b"
              d={
                `M${x} ${y}l8-1 1 10-8 .5z` +
                (y > 400 ? `M${x + 2} ${y + 26}l5 0-1 14-3-2z` : "")
              }
            />
          ))}
          {/* Tek ışık açılan kapıdır. Geniş ekranda yazı başta, sahne sonda. */}
          <g className="oyuncular">
            <path className="kapi-isigi" fill="#f3cf86" d={C.HUZME} />
            <path fill="#120d0a" d={C.DUVAR} />
            <path fill="#8a6a48" d={C.KIRIS} />
            <path fill="#5b6a72" d={C.TAS} />
            <path fill="#5b6a72" d={C.BACA} />
            <path fill="#dfe8ec" d={C.BACA_KAR} />
            <path fill="#120d0a" d={C.CATI} />
            <path fill="#dfe8ec" d={C.CATI_KAR} />
            <path fill="#7f9cac" d={C.CATI_KESIK} />
            <path fill="#6b4528" d={C.KASA} />
            <path fill="#1d120a" d={C.KAPI} />
            <path className="kapi-isigi" fill="#f5b942" d={C.KAPI} />
            <path fill="#f5b942" stroke="#6b4528" strokeWidth="6" d={C.CAM} />
            <path
              fill="#3a2414"
              d="M1019 446l5 0 1 46-5 0zM990 467l65-1 0 4-65 1z"
            />
          </g>
        </svg>
        <VillageStoves
          language={language}
          lit={lit}
          onLight={(i) => setLit((old) => old.map((on, k) => on || k === i))}
        />
        <DoorStove language={language} />
        <svg
          viewBox="0 0 1600 600"
          preserveAspectRatio="xMidYMax slice"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          <g className="oyuncular">
            <g className="gezgin">
              <path fill="#2c4a5c" d={C.GOLGE} />
              <g transform="translate(-68 313) scale(1.72)">
                <g className="adim adim-2">
                  <g transform="translate(42 1)">
                    <KadinKiligi />
                  </g>
                </g>
              </g>
              <g transform="translate(142 278) scale(1.98)">
                <g className="adim">
                  <Karakoncilo />
                </g>
              </g>
            </g>
          </g>
        </svg>
        {SNOW.map(([x, duration, start]) => (
          <span
            key={x}
            aria-hidden="true"
            className="kar-tanesi"
            style={
              {
                left: `${x}%`,
                "--sure": `${duration}s`,
                "--bas": `${-start}s`,
              } as CSSProperties
            }
          />
        ))}
      </div>
      <div className="pointer-events-none relative mx-auto flex min-h-[380px] max-w-6xl flex-col kenar pb-[190px] min-[360px]:pb-[165px] max-lg:rtl:pb-[196px] pt-3 lg:pb-[140px] lg:min-h-[calc(340px+10vw)] lg:pt-6">
        <div className="pointer-events-auto flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
          {logo}
          {languages}
        </div>
        <p
          lang="tr"
          dir="ltr"
          className="mt-2 font-display text-[clamp(1.875rem,9.2vw,2.375rem)] leading-[1.05] lg:mt-6 lg:text-[3.5rem]"
          style={{ textAlign: language === "ar" ? "right" : "left" }}
        >
          <span className="block">{MANI[0]}</span>
          <span className="block">{MANI[1]}</span>
        </p>
        <p className="mt-1 max-w-md max-[480px]:max-w-[18rem] text-base leading-snug [text-wrap:balance] xl:text-lg">
          {translations.kalandar.hero[language]}
        </p>
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-0">
        <p
          role="status"
          className={clsx(
            "kenar mx-auto max-w-6xl pb-0.5 text-base leading-tight text-[#0b1620]",
            awake && "font-extrabold"
          )}
        >
          {awake ? text.all_lit[language] : text.hint[language]}
        </p>
      </div>
    </header>
  );
}
