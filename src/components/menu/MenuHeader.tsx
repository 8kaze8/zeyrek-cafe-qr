import clsx from "clsx";
import type { Language } from "../../types/menu";
import logo from "../../assets/logo/zeyrek-cafe-logo-kirpik.webp";
import valley from "../../assets/uzungol-vadi.svg";
import { KalandarHero } from "./KalandarHero";
import { LanguagePicker } from "./LanguagePicker";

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
    <LanguagePicker language={language} onChange={onLanguageChange} />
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
          <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 kenar pb-4 pt-4">
            {logoImage}
            <div className="flex w-full justify-center">{languages}</div>
          </div>
        </header>
      )}
      <div className="kesan-band" aria-hidden="true" />
    </>
  );
}
