import type { LanguageCode } from "@/lib/domain/types";

export interface Language {
  code: LanguageCode;
  nativeName: string;
  englishName: string;
  /** ISO 3166 country code for the round flag on suggested languages. */
  flagCountry?: string;
}

/** Shown as cards on 01 Language and first on 02 Language search, in this order. */
export const SUGGESTED_LANGUAGE_CODES = ["en", "ko", "uz", "ru", "zh"] as const;

/**
 * Guest languages: guests pick one, menus are translated into the others, and
 * owners write their menu in one of them. For now only the five suggested.
 * To add one, move it from PLANNED_LANGUAGES into LANGUAGES (and add a guest
 * UI dictionary in lib/i18n/messages if it should have its own UI text).
 */
export const LANGUAGES: Language[] = [
  { code: "en", nativeName: "English", englishName: "English", flagCountry: "gb" },
  { code: "ko", nativeName: "한국어", englishName: "Korean", flagCountry: "kr" },
  { code: "uz", nativeName: "O‘zbekcha", englishName: "Uzbek", flagCountry: "uz" },
  { code: "ru", nativeName: "Русский", englishName: "Russian", flagCountry: "ru" },
  { code: "zh", nativeName: "中文", englishName: "Chinese", flagCountry: "cn" },
];

/** Ready to switch on later (not offered to guests, owners or translation yet). */
export const PLANNED_LANGUAGES: Language[] = [
  { code: "ar", nativeName: "العربية", englishName: "Arabic" },
  { code: "de", nativeName: "Deutsch", englishName: "German" },
  { code: "es", nativeName: "Español", englishName: "Spanish" },
  { code: "fr", nativeName: "Français", englishName: "French" },
  { code: "hi", nativeName: "हिन्दी", englishName: "Hindi" },
  { code: "id", nativeName: "Bahasa Indonesia", englishName: "Indonesian" },
  { code: "it", nativeName: "Italiano", englishName: "Italian" },
  { code: "ja", nativeName: "日本語", englishName: "Japanese" },
  { code: "kk", nativeName: "Қазақ тілі", englishName: "Kazakh" },
  { code: "mn", nativeName: "Монгол", englishName: "Mongolian" },
  { code: "ne", nativeName: "नेपाली", englishName: "Nepali" },
  { code: "pt", nativeName: "Português", englishName: "Portuguese" },
  { code: "th", nativeName: "ไทย", englishName: "Thai" },
  { code: "tr", nativeName: "Türkçe", englishName: "Turkish" },
  { code: "vi", nativeName: "Tiếng Việt", englishName: "Vietnamese" },
];

const BY_CODE = new Map(LANGUAGES.map((l) => [l.code, l]));

export const DEFAULT_GUEST_LANGUAGE: LanguageCode = "en";

export function isSupportedLanguage(code: string | undefined | null): code is LanguageCode {
  return !!code && BY_CODE.has(code);
}

export function getLanguage(code: LanguageCode): Language | undefined {
  return BY_CODE.get(code);
}

export function suggestedLanguages(): Language[] {
  return SUGGESTED_LANGUAGE_CODES.map((c) => BY_CODE.get(c)!);
}

/** Everything that isn't suggested, A→Z by English name (02 Language search → "ALL LANGUAGES"). Empty while only the suggested languages are on. */
export function otherLanguages(): Language[] {
  const suggested = new Set<string>(SUGGESTED_LANGUAGE_CODES);
  return LANGUAGES.filter((l) => !suggested.has(l.code)).sort((a, b) =>
    a.englishName.localeCompare(b.englishName),
  );
}
