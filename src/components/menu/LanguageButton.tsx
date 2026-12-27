import { Languages } from "lucide-react";
import type { Language } from "../../types/menu";
import translations from "../../../translations.json";
import { LANGUAGES } from "../../lib/languages";
import { Sheet } from "./Sheet";

export function LanguageButton({
  language,
  open,
  onOpen,
  onClose,
  onChange,
}: {
  language: Language;
  open: boolean;
  onOpen: () => void;
  onClose: () => void;
  onChange: (l: Language) => void;
}) {
  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={onOpen}
        className="flex min-h-[2.75rem] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md border border-reed bg-surface px-1.5 text-[0.9375rem] min-[360px]:px-2 font-medium leading-5 text-ink"
      >
        <Languages
          className="hidden h-5 w-5 shrink-0 min-[380px]:block"
          aria-hidden="true"
        />
        <span className="sr-only">
          {translations.language_change[language]}
        </span>
        <span aria-hidden="true" dir="ltr">
          Dil · Language · <bdi>اللغة</bdi>
        </span>
      </button>
      {open && (
        <Sheet
          label={translations.language_change[language]}
          closeLabel={translations.close_button[language]}
          onClose={onClose}
        >
          <div className="sheet-ic">
            <h2 className="pe-14 text-lg leading-snug text-moss">
              {LANGUAGES.map(({ code }) => (
                <span key={code} lang={code} className="block">
                  <bdi>{translations.language_change[code]}</bdi>
                </span>
              ))}
            </h2>
            <ul className="mt-4">
              {LANGUAGES.map(({ code, label }) => (
                <li key={code} className="border-t border-line">
                  <button
                    type="button"
                    lang={code}
                    aria-pressed={code === language}
                    onClick={() => onChange(code)}
                    className={
                      "flex min-h-[4rem] w-full items-center justify-between gap-4 text-start text-2xl " +
                      (code === language
                        ? "font-extrabold text-fiyat"
                        : "font-medium")
                    }
                  >
                    {label}
                    {code === language && (
                      <svg
                        viewBox="0 0 24 24"
                        className="h-6 w-6"
                        aria-hidden="true"
                      >
                        <path
                          d="M4 12l6 6L20 6"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="3"
                        />
                      </svg>
                    )}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </Sheet>
      )}
    </>
  );
}
