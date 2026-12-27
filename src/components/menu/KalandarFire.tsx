import type { Language } from "../../types/menu";
import translations from "../../../translations.json";
import { MANI } from "../../lib/kalandar";
import { Ihtiyar, KadinKiligi, Karakoncilo } from "./KalandarFigures";

/** Gecenin sonu: oyuncular ateşin başında; mani ve Kalandar'ın ne olduğu. */
export function KalandarFire({ language }: { language: Language }) {
  const text = translations.kalandar;
  return (
    <footer className="bg-[#0a141c] text-cream">
      <svg
        viewBox="0 0 420 170"
        aria-hidden="true"
        className="mx-auto block h-auto w-full max-w-xl"
      >
        <ellipse cx="210" cy="146" rx="205" ry="20" fill="#cfdde4" />
        <ellipse cx="210" cy="146" rx="112" ry="12" fill="#f6dfa6" />
        <g transform="translate(-212 8)">
          <Karakoncilo />
        </g>
        <g transform="translate(-226 8)">
          <KadinKiligi />
        </g>
        <g transform="translate(748 8) scale(-1 1)">
          <Ihtiyar />
        </g>
        <path
          stroke="#5f3c23"
          strokeWidth="9"
          strokeLinecap="round"
          d="M186 148l48-10M186 138l48 10"
        />
        <path
          fill="#d9622b"
          d="M184 138q-10-24 8-42 2 10 8 12-4-24 14-42 0 20 12 30 4-6 4-12 14 26 2 54z"
        />
        <path
          fill="#f2c766"
          d="M196 138q-6-16 6-28 2 8 6 8 0-14 6-22 4 16 10 24 4 10-2 18z"
        />
      </svg>
      <div className="mx-auto grid max-w-4xl gap-6 px-4 pb-16 pt-6 lg:grid-cols-2 lg:gap-8">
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
