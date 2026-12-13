import type { DayHours, TimeOfDay, Weekday } from "@/lib/domain/types";

/** Restaurants are in Korea; opening hours and order times use Seoul time. */
export const RESTAURANT_TIME_ZONE = "Asia/Seoul";

const wonFormatter = new Intl.NumberFormat("ko-KR");

/** 16000 → "₩16,000". Prices are always won, never converted. */
export function formatWon(amount: number): string {
  return `₩${wonFormatter.format(amount)}`;
}

/** Plain grouped number: 48210 → "48,210". */
export function formatNumber(n: number): string {
  return wonFormatter.format(n);
}

/** Staff view time, e.g. "오후 7:42". */
export function formatKoreanTime(date: Date): string {
  return new Intl.DateTimeFormat("ko-KR", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: RESTAURANT_TIME_ZONE,
  }).format(date);
}

/** "11 Dec 2026" (admin detail panel). */
export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: RESTAURANT_TIME_ZONE,
  }).format(new Date(iso));
}

/** "Samarkand Plov" → "SP", "Hanok Kitchen" → "HK", "김 사장님" → "김". */
export function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "";
  const latin = /^[A-Za-z]/;
  if (!latin.test(words[0])) return words[0][0];
  return words
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");
}

// ── Opening hours ────────────────────────────────────────────────────────

export type OpenStatus =
  | { open: true; closesAt: TimeOfDay }
  | { open: false; opensAt: TimeOfDay | null };

const WEEKDAY_BY_SHORT: Record<string, Weekday> = {
  Mon: "mon",
  Tue: "tue",
  Wed: "wed",
  Thu: "thu",
  Fri: "fri",
  Sat: "sat",
  Sun: "sun",
};
const ORDER: Weekday[] = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];

function seoulNow(now: Date): { day: Weekday; time: TimeOfDay } {
  const parts = new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone: RESTAURANT_TIME_ZONE,
  }).formatToParts(now);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return { day: WEEKDAY_BY_SHORT[get("weekday")], time: `${get("hour")}:${get("minute")}` };
}

/**
 * "Open until 22:00" / "Closed · Opens 11:00". Pass `now` explicitly: call it
 * on the client, or on the server after the request has started.
 * Assumes closing time is the same day (no past-midnight hours yet).
 */
export function getOpenStatus(
  hours: DayHours[],
  now: Date,
  breakTime: { start: TimeOfDay; end: TimeOfDay } | null = null,
): OpenStatus {
  const { day, time } = seoulNow(now);
  const byDay = new Map(hours.map((h) => [h.day, h]));
  const today = byDay.get(day);

  if (today?.isOpen && time >= today.opens && time < today.closes) {
    if (breakTime && time >= breakTime.start && time < breakTime.end) {
      return { open: false, opensAt: breakTime.end };
    }
    // Open until the break starts, if one is still ahead today.
    const closesAt =
      breakTime && time < breakTime.start && breakTime.start < today.closes
        ? breakTime.start
        : today.closes;
    return { open: true, closesAt };
  }
  if (today?.isOpen && time < today.opens) {
    return { open: false, opensAt: today.opens };
  }
  // Next open day.
  const start = ORDER.indexOf(day);
  for (let i = 1; i <= 7; i++) {
    const next = byDay.get(ORDER[(start + i) % 7]);
    if (next?.isOpen) return { open: false, opensAt: next.opens };
  }
  return { open: false, opensAt: null };
}

/** "just now" / "5 min ago" / "2 hours ago" / "Yesterday" / "3 days ago" / "11 Dec 2026" (admin lists). */
export function relativeTimeEn(iso: string, now: Date): string {
  const minutes = Math.max(0, Math.floor((now.getTime() - new Date(iso).getTime()) / 60_000));
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} days ago`;
  return formatDate(iso);
}

/** "today" / "12 days ago" / "3 months ago" (how long since something changed). */
export function agoEn(iso: string, now: Date): string {
  const days = Math.max(0, Math.floor((now.getTime() - new Date(iso).getTime()) / 86_400_000));
  if (days < 1) return "today";
  if (days < 60) return `${days} day${days === 1 ? "" : "s"} ago`;
  const months = Math.floor(days / 30);
  if (months < 24) return `${months} months ago`;
  return `${Math.floor(months / 12)} years ago`;
}

/** "Good morning / afternoon / evening" by Seoul time. */
export function greetingEn(now: Date): string {
  const hour = Number(
    new Intl.DateTimeFormat("en-US", { hour: "numeric", hourCycle: "h23", timeZone: RESTAURANT_TIME_ZONE }).format(now),
  );
  return hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
}
