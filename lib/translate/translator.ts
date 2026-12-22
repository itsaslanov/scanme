import type { LanguageCode } from "@/lib/domain/types";

/**
 * The five languages menus are translated into. Keys match the guest
 * dictionaries and the restaurant's menuLanguage column ("ko", not "kr").
 */
export const TRANSLATION_LANGUAGES = ["en", "ko", "uz", "ru", "zh"] as const;
export type TranslationLanguage = (typeof TRANSLATION_LANGUAGES)[number];

/** Source text sent to the translation service (only the fields it needs). */
export interface MenuItemInput {
  id: string;
  name: string;
  description: string;
}

/** A translated name and description in one target language. */
export interface ItemText {
  name: string;
  description: string;
}

/** Item id → language → translated text. */
export type BatchTranslationResult = Map<string, Map<TranslationLanguage, ItemText>>;

/**
 * What a batched call produced. Items are independent: `translations` holds
 * every item that came back valid, `failures` maps the id of each item that
 * didn't (missing, malformed, or its chunk's request failed) to the reason.
 */
export interface BatchOutcome {
  translations: BatchTranslationResult;
  failures: Map<string, string>;
}

export interface MenuContext {
  /** "Korean BBQ": helps with dish names. Empty when the owner hasn't set it. */
  cuisine: string;
}

/**
 * What the app needs from a translation service. One implementation per
 * service (Gemini today: gemini.ts); getTranslator() in index.ts picks it, so
 * switching to Google Translate, DeepL or another service later touches nothing else.
 */
export interface Translator {
  /** Display name, for logs. */
  readonly name: string;
  /** Translate many dishes (id, name, description) in one request, chunked if large. */
  dishes(items: MenuItemInput[], ctx: MenuContext): Promise<BatchOutcome>;
  /** Translate many category headings in one request. */
  categories(items: { id: string; name: string }[], ctx: MenuContext): Promise<BatchOutcome>;
  /** Restaurant name and area in Latin letters, for guests who don't read the menu language. */
  latin(input: { name: string; areaLabel: string }, from: LanguageCode): Promise<{ name: string; areaLabel: string }>;
}
