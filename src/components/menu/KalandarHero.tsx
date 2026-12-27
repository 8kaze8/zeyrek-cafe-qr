import type { ReactNode } from "react";
import type { Language } from "../../types/menu";
import translations from "../../../translations.json";
import valley from "../../assets/kalandar-vadi.svg";
import { MANI } from "../../lib/kalandar";
import { Ihtiyar, KadinKiligi, Karakoncilo } from "./KalandarFigures";

/** Göl kıyısındaki evler: x, y, büyüklük. Işıkları sırayla yanar. */
const VILLAGE: [number, number, number][] = [
  [505, 398, 1],
  [572, 404, 0.8],
  [648, 402, 1.1],
  [735, 406, 0.8],
  [905, 404, 0.9],
  [985, 402, 1.1],
  [1066, 402, 0.8],
  [1130, 396, 1],
  [1240, 372, 0.9],
  [1352, 344, 1],
  [1492, 318, 0.9],
];

interface KalandarHeroProps {
  language: Language;
  logo: ReactNode;
  languages: ReactNode;
}

/** Uzungöl'de Kalandar gecesi: oyuncular gelir, kapı açılır. Bir kez oynar. */
export function KalandarHero({ language, logo, languages }: KalandarHeroProps) {
  return (
    <header className="relative overflow-hidden bg-[#1d4058] text-cream">
      <div aria-hidden="true" className="absolute inset-0 rtl:-scale-x-100">
        <img
          src={valley}
          alt=""
          className="absolute inset-0 h-full w-full object-cover object-bottom"
        />
        <svg
          viewBox="0 0 1600 600"
          preserveAspectRatio="xMidYMax slice"
          className="absolute inset-0 h-full w-full"
        >
          {/* Telefonda yazının altına düşen birkaç kar tanesi. */}
          <path
            className="lg:hidden"
            stroke="#e6eef1"
            strokeWidth="5"
            strokeLinecap="round"
            d="M492 372h0M548 352h0M612 366h0M690 358h0M770 374h0M520 470h0M596 440h0"
          />
          {VILLAGE.map(([x, y, s], i) => (
            <g
              key={x}
              className={x < 760 ? "lg:hidden" : undefined}
              transform={`translate(${x} ${y}) scale(${s})`}
            >
              <path fill="#4f321d" d="M-17-16h34V6h-34z" />
              <path fill="#cfdde4" d="M-22-15L0-31l22 16z" />
              <g
                className="isik"
                style={{ animationDelay: `${0.2 + ((i * 5) % 14) * 0.14}s` }}
              >
                <path fill="#f2c766" d="M-11-10h7v8h-7zM4-10h7v8H4z" />
                {/* Yalnız göl kıyısındaki evler suya yansır. */}
                {y >= 396 && (
                  <path
                    fill="#f2c766"
                    opacity=".55"
                    d="M-10 20h5v16h-5zM5 20h5v11H5zM-9 40h3v9h-3zM6 35h3v8H6z"
                  />
                )}
              </g>
            </g>
          ))}
          {/* Geniş ekranda yazı solda, oyuncular sağda durur. */}
          <g className="lg:translate-x-[370px]">
            <g transform="translate(148 340) scale(1.5)">
              <g className="kapi-isigi">
                <path fill="#f6dfa6" d="M500 135h28l-26 34h-66z" />
              </g>
              <path fill="#7a4f2f" d="M490 76h94v58h-94z" />
              <path
                stroke="#5f3c23"
                strokeWidth="1.5"
                d="M490 90h94M490 104h94M490 118h94"
              />
              <path fill="#6d8794" d="M487 126h100v12H487z" />
              <path fill="#4a2e1a" d="M498 89h34v49h-34z" />
              <path fill="#2c1b10" d="M502 93h26v45h-26z" />
              <path
                className="kapi-isigi"
                fill="#f2c766"
                d="M502 93h26v45h-26z"
              />
              <path
                fill="#f2c766"
                stroke="#4a2e1a"
                strokeWidth="3"
                d="M553 92h22v19h-22z"
              />
              <path
                stroke="#4a2e1a"
                strokeWidth="2"
                d="M564 92v19M553 101.500h22"
              />
              <path fill="#5f3c23" d="M476 80l61-36 61 36v5H476z" />
              <path
                fill="#f5f7f5"
                d="M470 78q32-20 67-41 35 21 67 41-6 7-14 1-10 7-20 0-9 6-17 0-8 7-18 0-9 6-18 0-10 7-19 0-14 6-28-1z"
              />
              {[540, 547].map((x) => (
                <path
                  key={x}
                  fill="#e3a93b"
                  d={`M${x - 3} 88q0-4 3-4t3 4v8q0 5-3 5t-3-5z`}
                />
              ))}
              <g className="gezgin">
                <g className="adim">
                  <Karakoncilo />
                </g>
                <g className="adim adim-2">
                  <KadinKiligi />
                </g>
                <g className="adim">
                  <Ihtiyar />
                </g>
              </g>
            </g>
          </g>
        </svg>
      </div>
      <div className="relative mx-auto flex h-[360px] max-w-6xl flex-col px-4 pt-3 lg:h-[calc(340px+10vw)] lg:pt-6">
        <div className="flex items-start justify-between">
          {logo}
          {languages}
        </div>
        <p
          lang="tr"
          dir="ltr"
          className="mt-2 font-display text-[clamp(30px,9.2vw,38px)] leading-[1.05] lg:mt-6 lg:text-[56px]"
          style={{ textAlign: language === "ar" ? "right" : "left" }}
        >
          <span className="block">{MANI[0]}</span>
          <span className="block">{MANI[1]}</span>
        </p>
        <p className="mt-1 max-w-md text-base leading-snug lg:max-w-none xl:text-lg">
          {translations.kalandar.hero[language]}
        </p>
      </div>
    </header>
  );
}
