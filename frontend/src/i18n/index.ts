import { id, type Dictionary } from "./dictionaries/id";
import { en } from "./dictionaries/en";

export type Locale = "id" | "en";

export const DEFAULT_LOCALE: Locale = "id";

export const dictionaries: Record<Locale, Dictionary> = {
  id,
  en,
};

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale] ?? dictionaries[DEFAULT_LOCALE];
}

export type { Dictionary };
