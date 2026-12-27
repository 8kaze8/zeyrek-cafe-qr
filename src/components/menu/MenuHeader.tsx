import clsx from "clsx";
import type { Language } from "../../types/menu";
import translations from "../../../translations.json";
import logo from "../../assets/logo/zeyrek-cafe-logo-kirpik.png";
import valley from "../../assets/uzungol-vadi.svg";
import { KalandarHero } from "./KalandarHero";

const LANGUAGES: { code: Language; label: string }[] = [
  { code: "tr", label: "Türkçe" },
  { code: "en", label: "English" },
  { code: "ar", label: "العربية" },
];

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
      aria-label={translations.language_label[language]}
      className="flex"
    >
      {LANGUAGES.map(({ code, label }) => (
        <button
          key={code}
          type="button"
          lang={code}
          aria-pressed={code === language}
          onClick={() => onLanguageChange(code)}
          className={clsx(
            "h-11 text-cream",
            kalandar ? "px-2 text-base sm:px-3 lg:text-lg" : "px-4 text-lg",
            code === language
              ? "font-extrabold underline decoration-2 underline-offset-[6px]"
              : "font-medium"
          )}
        >
          {label}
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
          <div className="mx-auto flex max-w-6xl flex-col items-center gap-2 px-4 pb-1 pt-4">
            {logoImage}
            {languages}
          </div>
        </header>
      )}
      <div className="kesan-band" aria-hidden="true" />
    </>
  );
}
