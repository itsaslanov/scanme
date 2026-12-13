import type { LanguageCode } from "@/lib/domain/types";
import { en, type MessageKey, type Messages } from "./messages/en";

export type { MessageKey, Messages };

/**
 * Guest dictionaries by language. Demo ships English only; every other
 * language falls back to it. To add one: create messages/<code>.ts with
 * `export const xx = {...} satisfies Messages` and register it here.
 */
const DICTIONARIES: Partial<Record<LanguageCode, Messages>> = { en };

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
