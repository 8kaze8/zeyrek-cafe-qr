import { useRef } from "react";
import { Minus, Plus } from "lucide-react";
import type { Language, Product } from "../../types/menu";
import translations from "../../../translations.json";
import { localName } from "../../lib/menu";
import {
  MAX_COUNT,
  clearWaiterList,
  setCount,
  useWaiterList,
} from "../../lib/waiterList";
import { Sheet } from "./Sheet";

const text = translations.waiter;
const STEP =
  "flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-reed text-ink aria-disabled:opacity-50";
const FILLED =
  "min-h-[3rem] rounded-md bg-cream px-4 py-2 text-lg font-extrabold leading-tight text-[#0e1b26]";

const number = (value: number, language: Language) =>
  value.toLocaleString(language === "ar" ? "ar-EG" : language);

export interface WaiterItem {
  product: Product;
  count: number;
}

/** Azalt, adet, çoğalt. Adet 0 iken tek düğme: listeye ekle. */
function Counter({
  product,
  count,
  language,
  showCount,
}: {
  product: Product;
  count: number;
  language: Language;
  showCount?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const change = (next: number) => {
    setCount(product.id, next);
    // Dokunulan düğme yerini başkasına bıraktı: odak "Çoğalt"a ya da "Ekle"ye
    // geçer. Chrome kendi haline bırakılınca "Azalt"ı seçiyor.
    if (count === 0 || next === 0)
      requestAnimationFrame(() =>
        ref.current?.querySelector<HTMLElement>("button:last-of-type")?.focus()
      );
  };
  const name = localName(product, language);
  return (
    <div ref={ref} className="flex items-center gap-2">
      {count === 0 ? (
        <button type="button" onClick={() => change(1)} className={FILLED}>
          {text.add[language]}
        </button>
      ) : (
        <>
          <button
            type="button"
            aria-label={`${text.less[language]}: ${name}`}
            onClick={() => change(count - 1)}
            className={STEP}
          >
            <Minus className="h-5 w-5" aria-hidden="true" />
          </button>
          {showCount && (
            <span
              role="status"
              className="min-w-[2rem] text-center text-xl font-extrabold"
            >
              {number(count, language)}
            </span>
          )}
          <button
            type="button"
            aria-label={`${text.more[language]}: ${name}`}
            aria-disabled={count >= MAX_COUNT}
            onClick={() => change(count + 1)}
            className={STEP}
          >
            <Plus className="h-5 w-5" aria-hidden="true" />
          </button>
        </>
      )}
    </div>
  );
}

/** Ürün ayrıntısındaki satır. */
export function AddToWaiterList({
  product,
  language,
  onOpen,
}: {
  product: Product;
  language: Language;
  onOpen: () => void;
}) {
  const count = useWaiterList()[product.id] ?? 0;
  return (
    <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
      <Counter product={product} count={count} language={language} showCount />
      {count > 0 && (
        <button type="button" onClick={onOpen} className={FILLED}>
          {text.show[language]}
        </button>
      )}
    </div>
  );
}

/** Sayfanın altındaki düğme; yalnız listede ürün varken çizilir. */
export function WaiterBar({
  count,
  language,
  onOpen,
}: {
  count: number;
  language: Language;
  onOpen: () => void;
}) {
  return (
    <div className="garson-cubugu fixed inset-x-0 bottom-0 z-20 border-t border-line bg-mist kenar pb-[calc(0.5rem+env(safe-area-inset-bottom))] pt-2">
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={onOpen}
        className={`${FILLED} mx-auto block w-full max-w-md`}
      >
        {text.show[language]} ({number(count, language)})
      </button>
    </div>
  );
}

/** Garson Türkçe adı ve adedi okur, misafir altında kendi dilindeki adı görür. */
export function WaiterSheet({
  items,
  language,
  onClose,
}: {
  items: WaiterItem[];
  language: Language;
  onClose: () => void;
}) {
  return (
    <Sheet
      label={text.show[language]}
      closeLabel={translations.close_button[language]}
      onClose={onClose}
    >
      <div className="sheet-ic">
        <h2 className="pe-14 text-2xl font-extrabold leading-tight">
          {text.show[language]}
        </h2>
        <p className="mt-2 pe-14 text-base leading-relaxed text-ink">
          {text.note[language]}
        </p>
        <ul className="mt-4">
          {items.map(({ product, count }) => {
            const name = localName(product, language);
            return (
              <li key={product.id} className="border-t border-line py-3">
                <p
                  lang="tr"
                  dir="ltr"
                  className="flex gap-3 text-2xl font-extrabold leading-tight"
                >
                  <span className="shrink-0 text-fiyat">{count} ×</span>
                  <span className="min-w-0 [overflow-wrap:anywhere]">
                    {(product.name_tr ?? "").toLocaleUpperCase("tr")}
                  </span>
                </p>
                <div className="mt-2 flex items-center justify-between gap-3">
                  <span className="min-w-0 text-lg text-moss [overflow-wrap:anywhere]">
                    {language !== "tr" && name}
                  </span>
                  <Counter
                    product={product}
                    count={count}
                    language={language}
                  />
                </div>
              </li>
            );
          })}
        </ul>
        <button
          type="button"
          onClick={clearWaiterList}
          className="mt-2 min-h-[3rem] w-full rounded-md border border-reed px-4 text-lg font-extrabold"
        >
          {text.clear[language]}
        </button>
      </div>
    </Sheet>
  );
}
