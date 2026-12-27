import { useEffect, useState } from "react";
import clsx from "clsx";
import { Check, Languages } from "lucide-react";
import type { Language } from "../../types/menu";
import translations from "../../../translations.json";
import { CHANGE_LANGUAGE, LANGUAGES } from "../../lib/languages";
import { Sheet } from "./Sheet";

const PICKER_ID = "dil-secici";

/** Sayfanın başındaki üç parçalı seçici. Parçalar sağdan sola dilde de yer değiştirmez. */
export function LanguagePicker({
  language,
  onChange,
}: {
  language: Language;
  onChange: (language: Language) => void;
}) {
  return (
    <div
      id={PICKER_ID}
      role="group"
      aria-label={CHANGE_LANGUAGE}
      dir="ltr"
      className="grid max-w-[min(28rem,100%)] flex-[1_1_14.25rem] grid-cols-[repeat(auto-fit,minmax(4.6rem,1fr))] rounded-md bg-[#0e1b26] p-[3px] lg:max-w-[22rem]"
    >
      {LANGUAGES.map(({ code, label }) => (
        <button
          key={code}
          type="button"
          lang={code}
          aria-pressed={code === language}
          onClick={() => onChange(code)}
          className={clsx(
            "min-h-[2.75rem] min-w-0 rounded-[4px] text-center text-base leading-normal lg:text-lg",
            code === language
              ? "bg-cream font-extrabold text-[#0e1b26]"
              : "font-medium text-cream"
          )}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

/** Dil penceresini açan küçük düğme: simge ve geçerli dil. */
export function LanguageButton({
  language,
  onOpen,
  className,
}: {
  language: Language;
  onOpen: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      aria-haspopup="dialog"
      onClick={onOpen}
      className={clsx(
        "flex min-h-[2.75rem] min-w-[4rem] items-center justify-center gap-1.5 rounded-md border border-reed bg-surface px-2 text-base font-extrabold text-ink",
        className
      )}
    >
      <Languages className="h-5 w-5 shrink-0" aria-hidden="true" />
      <span className="sr-only">{CHANGE_LANGUAGE}: </span>
      <span lang={language}>
        {LANGUAGES.find(({ code }) => code === language)!.short}
      </span>
    </button>
  );
}

/** Arama satırındaki düğme: yalnız baştaki seçici ekrandan çıkınca görünür. */
export function BarLanguageButton(props: {
  language: Language;
  onOpen: () => void;
}) {
  const [needed, setNeeded] = useState(false);
  useEffect(() => {
    const picker = document.getElementById(PICKER_ID);
    if (!picker) return;
    const observer = new IntersectionObserver(([entry]) =>
      setNeeded(!entry.isIntersecting)
    );
    observer.observe(picker);
    return () => observer.disconnect();
  }, []);
  return needed ? <LanguageButton {...props} className="shrink-0" /> : null;
}

export function LanguageSheet({
  language,
  onClose,
  onChange,
}: {
  language: Language;
  onClose: () => void;
  onChange: (language: Language) => void;
}) {
  return (
    <Sheet
      label={CHANGE_LANGUAGE}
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
                className={clsx(
                  "flex min-h-[4rem] w-full items-center justify-between gap-4 text-start text-2xl",
                  code === language
                    ? "font-extrabold text-fiyat"
                    : "font-medium"
                )}
              >
                {label}
                {code === language && (
                  <Check
                    className="h-6 w-6"
                    strokeWidth={3}
                    aria-hidden="true"
                  />
                )}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </Sheet>
  );
}
