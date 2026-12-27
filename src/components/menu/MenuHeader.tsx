import clsx from "clsx";
import type { Language } from "../../types/menu";
import translations from "../../../translations.json";
import logo from "../../assets/logo/zeyrek-cafe-logo-kirpik.png";
import valley from "../../assets/uzungol-vadi.svg";

const LANGUAGES: { code: Language; label: string }[] = [
  { code: "tr", label: "Türkçe" },
  { code: "en", label: "English" },
  { code: "ar", label: "العربية" },
];

interface MenuHeaderProps {
  language: Language;
  onLanguageChange: (language: Language) => void;
}

/** Uzungöl vadisi: iki yamaç, ladinler ve altında keşan dokuma şeridi. */
export function MenuHeader({ language, onLanguageChange }: MenuHeaderProps) {
  return (
    <header className="bg-valley text-cream">
      <div
        className="bg-cover bg-bottom bg-no-repeat"
        style={{ backgroundImage: `url("${valley}")` }}
      >
        <div className="mx-auto flex max-w-6xl flex-col items-center px-4 pb-1 pt-4">
          <h1>
            <img
              src={logo}
              alt="Zeyrek Cafe, Uzungöl"
              width={312}
              height={236}
              className="h-auto w-36 lg:w-44"
            />
          </h1>
          <div
            role="group"
            aria-label={translations.language_label[language]}
            className="mt-2 flex"
          >
            {LANGUAGES.map(({ code, label }) => (
              <button
                key={code}
                type="button"
                lang={code}
                aria-pressed={code === language}
                onClick={() => onLanguageChange(code)}
                className={clsx(
                  "h-11 px-4 text-lg text-cream",
                  code === language
                    ? "font-extrabold underline decoration-2 underline-offset-[6px]"
                    : "font-medium"
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="kesan-band" aria-hidden="true" />
    </header>
  );
}
