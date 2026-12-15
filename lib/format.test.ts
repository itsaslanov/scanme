import { describe, expect, it } from "vitest";
import type { DayHours } from "@/lib/domain/types";
import { formatWon, getOpenStatus, initials, relativeTimeEn } from "./format";

describe("formatWon", () => {
  it("adds ₩ and comma grouping", () => {
    expect(formatWon(16000)).toBe("₩16,000");
    expect(formatWon(9000)).toBe("₩9,000");
    expect(formatWon(0)).toBe("₩0");
  });
});

describe("initials", () => {
  it("takes the first letter of the first two Latin words", () => {
    expect(initials("Samarkand Plov")).toBe("SP");
    expect(initials("Hanok Kitchen")).toBe("HK");
    expect(initials("Busan Bulgogi House")).toBe("BB");
  });
  it("uses the first character for Korean names", () => {
    expect(initials("김 사장님")).toBe("김");
  });
  it("returns an empty string for blank input", () => {
    expect(initials("   ")).toBe("");
  });
});

// Hanok Kitchen's hours from the design: Mon–Thu 11–22, Fri 11–23, Sat 12–23, Sun closed.
const hours: DayHours[] = [
  { day: "mon", isOpen: true, opens: "11:00", closes: "22:00" },
  { day: "tue", isOpen: true, opens: "11:00", closes: "22:00" },
  { day: "wed", isOpen: true, opens: "11:00", closes: "22:00" },
  { day: "thu", isOpen: true, opens: "11:00", closes: "22:00" },
  { day: "fri", isOpen: true, opens: "11:00", closes: "23:00" },
  { day: "sat", isOpen: true, opens: "12:00", closes: "23:00" },
  { day: "sun", isOpen: false, opens: "11:00", closes: "22:00" },
];
// Times are written in Seoul time (+09:00). 2026-12-14 is a Monday.
const seoul = (isoLocal: string) => new Date(`${isoLocal}+09:00`);

describe("getOpenStatus", () => {
  it("is open during opening hours", () => {
    expect(getOpenStatus(hours, seoul("2026-12-14T19:42"))).toEqual({ open: true, closesAt: "22:00" });
  });
  it("is closed before opening, and says when it opens", () => {
    expect(getOpenStatus(hours, seoul("2026-12-14T09:00"))).toEqual({ open: false, opensAt: "11:00" });
  });
  it("is closed at closing time exactly", () => {
    expect(getOpenStatus(hours, seoul("2026-12-14T22:00"))).toEqual({ open: false, opensAt: "11:00" });
  });
  it("skips a closed Sunday and points to Monday", () => {
    expect(getOpenStatus(hours, seoul("2026-12-13T15:00"))).toEqual({ open: false, opensAt: "11:00" });
  });
  it("is closed during the break time", () => {
    const breakTime = { start: "15:00", end: "17:00" };
    expect(getOpenStatus(hours, seoul("2026-12-14T16:00"), breakTime)).toEqual({ open: false, opensAt: "17:00" });
  });
  it("shows the break start as closing time before the break", () => {
    const breakTime = { start: "15:00", end: "17:00" };
    expect(getOpenStatus(hours, seoul("2026-12-14T12:00"), breakTime)).toEqual({ open: true, closesAt: "15:00" });
  });
  it("is never open when every day is closed", () => {
    const closed = hours.map((h) => ({ ...h, isOpen: false }));
    expect(getOpenStatus(closed, seoul("2026-12-14T12:00"))).toEqual({ open: false, opensAt: null });
  });
});

describe("relativeTimeEn", () => {
  const now = new Date("2026-12-15T12:00:00Z");
  it("formats recent times like the admin lists", () => {
    expect(relativeTimeEn("2026-12-15T11:59:40Z", now)).toBe("just now");
    expect(relativeTimeEn("2026-12-15T10:00:00Z", now)).toBe("2 hours ago");
    expect(relativeTimeEn("2026-12-14T11:00:00Z", now)).toBe("Yesterday");
    expect(relativeTimeEn("2026-12-12T12:00:00Z", now)).toBe("3 days ago");
  });
});
