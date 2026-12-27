import type { Language } from "../types/menu";
import translations from "../../translations.json";

/** Her dil kendi adıyla yazılır; sıra her dilde aynıdır. */
export const LANGUAGES: { code: Language; label: string }[] = [
  { code: "tr", label: "Türkçe" },
  { code: "en", label: "English" },
  { code: "ar", label: "العربية" },
];

/** Menünün dilini okuyamayan misafir de anlasın diye üç dilde birden. */
export const CHANGE_LANGUAGE = LANGUAGES.map(
  ({ code }) => translations.language_change[code]
).join(" · ");
