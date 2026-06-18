import type { Language } from "../types/menu";

const ARABIC_DIGITS = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];

/** Latin rakamlarını Arapça-Hint rakamlarına çevirir (ondalık ayraç dahil). */
export function toArabicNumerals(value: string): string {
  return value
    .split("")
    .map((ch) => {
      if (ch === ".") return "٫";
      const d = ch.charCodeAt(0) - 48;
      return d >= 0 && d <= 9 ? ARABIC_DIGITS[d] : ch;
    })
    .join("");
}

/**
 * Fiyatı tutarlı biçimde formatlar.
 * - Tam sayı fiyatlar kuruşsuz gösterilir: 600  → "600 ₺"
 * - Ondalıklı fiyatlar virgülle, iki hane: 12.5 → "12,50 ₺"
 * - Arapça'da rakamlar Arapça-Hint biçimine çevrilir.
 *
 * Tüm bileşenler (kart + detay modalı) bu tek fonksiyonu kullanır;
 * böylece "₺200.00" / "200" tutarsızlığı ortadan kalkar.
 */
export function formatPrice(price: number, language: Language): string {
  const safe = Number.isFinite(price) ? price : 0;
  let base: string;
  if (Number.isInteger(safe)) {
    base = String(safe);
  } else if (language === "ar") {
    // Nokta bırakılır; toArabicNumerals onu Arapça ondalık ayracına (٫) çevirir.
    base = safe.toFixed(2);
  } else {
    base = safe.toFixed(2).replace(".", ",");
  }
  const digits = language === "ar" ? toArabicNumerals(base) : base;
  return `${digits} ₺`;
}
