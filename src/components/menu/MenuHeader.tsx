import clsx from "clsx";
import type { Language } from "../../types/menu";
import translations from "../../../translations.json";
import logo from "../../assets/logo/zeyrek-cafe-logo-kirpik.webp";
import valley from "../../assets/uzungol-vadi.svg";
import { LANGUAGES } from "../../lib/languages";
import { KalandarHero } from "./KalandarHero";

interface MenuHeaderProps {
  language: Language;
  kalandar: boolean;
  onLanguageChange: (language: Language) => void;
}

/** Gündüz Uzungöl vadisi, Kalandar'da gecesi; altında keşan dokuma şeridi. */
export function MenuHeader({
  language,
  kalandar,
  onLanguageChange,
}: MenuHeaderProps) {
  const logoImage = (
    <h1 className="shrink-0">
      <img
        src={logo}
        alt="Zeyrek Cafe, Uzungöl"
        width={312}
        height={236}
        className={clsx(
          "h-auto",
          kalandar ? "w-[92px] sm:w-28 lg:w-40" : "w-36 lg:w-44"
        )}
      />
    </h1>
  );
  const languages = (
    <div
      role="group"
      aria-label={translations.language_change[language]}
      className="flex max-w-full grow flex-wrap items-start justify-between gap-x-3 sm:grow-0 sm:gap-x-6"
    >
      {LANGUAGES.map(({ code, label }) => (
        <button
          key={code}
          type="button"
          lang={code}
          aria-pressed={code === language}
          onClick={() => onLanguageChange(code)}
          className={clsx(
            "flex min-h-[2.75rem] min-w-[2.75rem] flex-col items-start pb-1 text-start text-cream",
            kalandar ? "text-base lg:text-lg" : "text-lg",
            code === language ? "font-extrabold" : "font-medium"
          )}
        >
          <span className="whitespace-nowrap text-sm font-medium leading-5">
            {translations.language_change[code]}
          </span>
          <span
            className={clsx(
              code === language &&
                "underline decoration-2 underline-offset-[6px]"
            )}
          >
            {label}
          </span>
        </button>
      ))}
    </div>
  );

  return (
    <>
      {kalandar ? (
        <KalandarHero
          language={language}
          logo={logoImage}
          languages={languages}
        />
      ) : (
        <header
          className="bg-valley bg-cover bg-bottom bg-no-repeat text-cream"
          style={{ backgroundImage: `url("${valley}")` }}
        >
          <div className="mx-auto flex max-w-6xl flex-col items-center gap-2 kenar pb-1 pt-4">
            {logoImage}
            {languages}
          </div>
        </header>
      )}
      <div className="kesan-band" aria-hidden="true" />
    </>
  );
}
