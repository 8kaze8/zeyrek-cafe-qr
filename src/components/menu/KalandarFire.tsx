import type { Language } from "../../types/menu";
import translations from "../../../translations.json";
import { MANI } from "../../lib/kalandar";
import { usePauseOffscreen } from "../../lib/motion";
import { KadinKiligi, Karakoncilo } from "./KalandarFigures";
import * as C from "./cizim";

/** Gecenin sonu: oyuncular ateşin başında; mani ve Kalandar'ın ne olduğu. */
export function KalandarFire({ language }: { language: Language }) {
  const text = translations.kalandar;
  const ref = usePauseOffscreen<HTMLElement>();
  return (
    <footer ref={ref} className="bg-[#0a141c] text-cream">
      <svg
        viewBox="0 0 420 170"
        aria-hidden="true"
        className="mx-auto block h-auto w-full max-w-xl"
      >
        <path fill="#4b6b7d" d={C.ZEMIN} />
        <path className="kor" fill="#f3cf86" d={C.KOR} />
        <g transform="translate(-212 8)">
          <Karakoncilo />
        </g>
        <g transform="translate(-226 8)">
          <KadinKiligi />
        </g>
        <path
          fill="#2c1b10"
          d="M180 146l52-14 4 7-54 13zM184 134l50 11-1 8-52-11z"
        />
        <path className="alev" fill="#d9622b" d={C.ALEV} />
        <path className="alev alev-ic" fill="#f2c766" d={C.ALEV_IC} />
      </svg>
      <div className="mx-auto kenar grid max-w-6xl gap-6 pb-[calc(4rem+env(safe-area-inset-bottom))] pt-6 lg:grid-cols-2 lg:gap-8">
        <figure>
          <blockquote
            lang="tr"
            dir="ltr"
            className="font-display text-[30px] leading-[1.15]"
            style={{ textAlign: language === "ar" ? "right" : "left" }}
          >
            {MANI.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </blockquote>
          <figcaption className="mt-2 text-base leading-snug text-moss">
            {text.mani_note[language]}
          </figcaption>
        </figure>
        <p className="text-lg leading-relaxed">{text.about[language]}</p>
      </div>
    </footer>
  );
}
