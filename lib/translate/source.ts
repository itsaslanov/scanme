import { TRANSLATION_LANGUAGES, type TranslationLanguage } from "./translator";

/**
 * Which language an item was written in, and so which languages it still
 * needs. The restaurant's menuLanguage is only a default: owners often write
 * a dish in English or Russian on a Korean menu, and that dish still needs a
 * Korean translation.
 *
 * Detection is by script (no network, deterministic). Latin letters turn up
 * in every language's menu ("치즈 Burger 세트"), so any other script present
 * decides, the most frequent one if there are several:
 *   Hangul → ko · Cyrillic → ru · Han → zh · Latin only → the menu language
 *   when that is en or uz, otherwise en.
 * Uzbek written in Cyrillic counts as Russian (the scripts can't tell them apart).
 */
export function detectSourceLanguage(text: string, menuLanguage: string): TranslationLanguage {
  const count = { ko: 0, ru: 0, zh: 0, latin: 0 };
  for (const ch of text) {
    if (/\p{Script=Hangul}/u.test(ch)) count.ko++;
    else if (/\p{Script=Cyrillic}/u.test(ch)) count.ru++;
    else if (/\p{Script=Han}/u.test(ch)) count.zh++;
    else if (/\p{Script=Latin}/u.test(ch)) count.latin++;
  }
  const other = Math.max(count.ko, count.ru, count.zh);
  if (other === 0) return count.latin === 0 ? asLanguage(menuLanguage) : menuLanguage === "uz" ? "uz" : "en";
  if (count.ko === other) return "ko";
  if (count.ru === other) return "ru";
  return "zh";
}

function asLanguage(code: string): TranslationLanguage {
  return (TRANSLATION_LANGUAGES as readonly string[]).includes(code) ? (code as TranslationLanguage) : "en";
}

/**
 * Languages an item still needs: every guest language except the one it is
 * written in, minus those whose stored translation matches the current text.
 */
export function pendingLanguages(
  source: TranslationLanguage,
  existing: readonly { language: string; sourceHash: string }[],
  hash: string,
): TranslationLanguage[] {
  const fresh = new Set(existing.filter((e) => e.sourceHash === hash).map((e) => e.language));
  return TRANSLATION_LANGUAGES.filter((language) => language !== source && !fresh.has(language));
}
