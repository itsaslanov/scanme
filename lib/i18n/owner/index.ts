import { en } from "./en";
import { ko, type OwnerKey } from "./ko";

/**
 * Owner panel UI language: Korean (default) or English. Only the owner panel
 * (/owner) uses this; the super admin is English and guests have their own
 * dictionaries (lib/i18n/messages). The choice is a cookie, read on the server
 * (server.ts) and switched by setOwnerLocale (actions.ts). Safe to import anywhere.
 */

export type { OwnerKey };
export const OWNER_LOCALES = ["ko", "en"] as const;
export type OwnerLocale = (typeof OWNER_LOCALES)[number];
export const DEFAULT_OWNER_LOCALE: OwnerLocale = "ko";
export const OWNER_LOCALE_COOKIE = "oaziz_owner_lang";

export function isOwnerLocale(v: unknown): v is OwnerLocale {
  return typeof v === "string" && (OWNER_LOCALES as readonly string[]).includes(v);
}

const DICTIONARIES: Record<OwnerLocale, Record<OwnerKey, string>> = { ko, en };

export type OwnerVars = Record<string, string | number>;
export type OwnerT = (key: OwnerKey, vars?: OwnerVars) => string;

/** t(key, vars) for one language. With a numeric `n` of 1, a "<key>.one" entry wins if there is one. */
export function ownerT(locale: OwnerLocale): OwnerT {
  const dict = DICTIONARIES[locale] ?? ko;
  return (key, vars) => {
    const one = `${key}.one` as OwnerKey;
    const template = vars?.n === 1 && one in dict ? dict[one] : (dict[key] ?? ko[key]);
    return vars ? template.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m)) : template;
  };
}

/** "Saved just now" / "Saved 5 min ago" … (menu editor header). */
export function savedAgo(t: OwnerT, iso: string, now: Date): string {
  const minutes = Math.max(0, Math.floor((now.getTime() - new Date(iso).getTime()) / 60_000));
  if (minutes < 1) return t("ago.savedNow");
  if (minutes < 60) return t("ago.savedMinutes", { n: minutes });
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return t("ago.savedHours", { n: hours });
  return t("ago.savedDays", { n: Math.floor(hours / 24) });
}

/** "Changed 3 months ago" for password age (settings). */
export function changedAgo(t: OwnerT, iso: string, now: Date): string {
  const days = Math.max(0, Math.floor((now.getTime() - new Date(iso).getTime()) / 86_400_000));
  if (days < 1) return t("ago.changedToday");
  if (days < 30) return t("ago.changedDays", { n: days });
  const months = Math.floor(days / 30);
  if (months < 12) return t("ago.changedMonths", { n: months });
  return t("ago.changedYears", { n: Math.floor(months / 12) });
}

/** Guest language name in the owner's UI language ("영어" / "English"), or the code if unknown. */
export function languageLabel(t: OwnerT, code: string): string {
  const key = `lang.${code}` as OwnerKey;
  return key in ko ? t(key) : code;
}
