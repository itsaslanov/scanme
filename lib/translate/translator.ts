import type { LanguageCode } from "@/lib/domain/types";

/**
 * What the app needs from a translation service. One implementation per
 * service (Gemini today: gemini.ts); getTranslator() in index.ts picks it, so
 * switching to Google Translate, DeepL or Claude later touches nothing else.
 */

export interface DishSource {
  name: string;
  description: string;
  ingredients: string[];
}

/** A dish as a guest reads it in one language. */
export interface DishText {
  /** How guests call it, in their script: "Samgyeopsal", "Самгёпсаль". */
  name: string;
  /** Short meaning under the name: "Grilled pork belly". Empty when the name already says it. */
  gloss: string;
  description: string;
  ingredients: string[];
}

export interface MenuContext {
  /** "Korean BBQ": helps with dish names. Empty when the owner hasn't set it. */
  cuisine: string;
}

export interface Translator {
  /** Display name, for logs. */
  readonly name: string;
  dish(source: DishSource, from: LanguageCode, to: LanguageCode[], ctx: MenuContext): Promise<Map<LanguageCode, DishText>>;
  category(name: string, from: LanguageCode, to: LanguageCode[], ctx: MenuContext): Promise<Map<LanguageCode, string>>;
  /** Restaurant name and area in Latin letters, for guests who don't read the menu language. */
  latin(input: { name: string; areaLabel: string }, from: LanguageCode): Promise<{ name: string; areaLabel: string }>;
}
