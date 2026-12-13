import type { LanguageCode } from "@/lib/domain/types";
import { en, type MessageKey, type Messages } from "./messages/en";
import { ko } from "./messages/ko";
import { ru } from "./messages/ru";
import { uz } from "./messages/uz";
import { zh } from "./messages/zh";
import { getLanguage } from "./languages";

export type { MessageKey, Messages };

/**
 * Guest dictionaries by language: one for each guest language. A language
 * without one falls back to English. To add one: create messages/<code>.ts with
 * `export const xx = {...} satisfies Messages` and register it here.
 */
const DICTIONARIES: Partial<Record<LanguageCode, Messages>> = { en, ko, uz, ru, zh };

export function getMessages(lang: LanguageCode): Messages {
  return DICTIONARIES[lang] ?? en;
}

export type Vars = Record<string, string | number>;

/** Replace {name} placeholders. Unknown placeholders are left as-is. */
export function format(template: string, vars?: Vars): string {
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (m, k: string) =>
    k in vars ? String(vars[k]) : m,
  );
}

/** Look up a guest UI string. `t(messages, "menu.openUntil", { time: "22:00" })` */
export function t(messages: Messages, key: MessageKey, vars?: Vars): string {
  return format(messages[key] ?? en[key], vars);
}

/** Simple plural for keys with `.one` / `.other` variants. */
export function tCount(
  messages: Messages,
  base: "order.itemCount",
  count: number,
): string {
  return t(messages, `${base}.${count === 1 ? "one" : "other"}`, { count });
}

/** A language's name in the guest's language ("koreys" for Uzbek guests), for "order.serverLanguage". */
export function languageName(messages: Messages, code: LanguageCode): string {
  const key = `langName.${code}`;
  return key in messages ? messages[key as MessageKey] : (getLanguage(code)?.englishName ?? code);
}
