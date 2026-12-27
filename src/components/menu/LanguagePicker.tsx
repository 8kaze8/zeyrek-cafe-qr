import clsx from "clsx";
import type { Language } from "../../types/menu";
import { CHANGE_LANGUAGE, LANGUAGES } from "../../lib/languages";

/** Tek dil seçici: sayfanın başında, Kategoriler penceresinde ve ürün
 *  ayrıntısında aynıdır. Parçalar sağdan sola dilde de yer değiştirmez. */
export function LanguagePicker({
  language,
  onChange,
}: {
  language: Language;
  onChange: (language: Language) => void;
}) {
  return (
    <div
      role="group"
      aria-label={CHANGE_LANGUAGE}
      dir="ltr"
      className="grid max-w-[min(28rem,100%)] flex-[1_1_10.5rem] grid-cols-[repeat(auto-fit,minmax(3.3rem,1fr))] rounded-md bg-[#0e1b26] p-[3px] lg:max-w-[22rem]"
    >
      {LANGUAGES.map(({ code, label }) => (
        <button
          key={code}
          type="button"
          lang={code}
          aria-pressed={code === language}
          onClick={() => onChange(code)}
          className={clsx(
            "min-h-[2.75rem] min-w-0 rounded-md text-center text-base leading-normal lg:text-lg",
            code === language ? "bg-cream text-[#0e1b26]" : "text-cream"
          )}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
