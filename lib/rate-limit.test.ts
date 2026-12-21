import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/**
 * The limits with an in-memory RateLimit table in place of Postgres. The fake
 * answers the two SQL statements rate-limit.ts sends (count a hit, read a
 * window) with the same fixed-window rules, so these tests check the limits
 * and the helpers built on them, not the SQL itself.
 */
const table = vi.hoisted(() => new Map<string, { count: number; resetAt: number }>());

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ headers: async () => new Headers() }));
vi.mock("@/lib/db", () => {
  const live = (key: string) => {
    const row = table.get(key);
    return row && row.resetAt > Date.now() ? row : undefined;
  };
  const wait = (resetAt: number) => Math.ceil((resetAt - Date.now()) / 1000);
  return {
    prisma: {
      async $queryRaw(sql: TemplateStringsArray, ...values: unknown[]) {
        const key = values[0] as string;
        if (sql.join("?").includes("INSERT")) {
          const windowSeconds = values[1] as number;
          const row = live(key) ?? { count: 0, resetAt: Date.now() + windowSeconds * 1000 };
          row.count++;
          table.set(key, row);
          return [{ count: row.count, wait: wait(row.resetAt) }];
        }
        const row = live(key);
        return row ? [{ count: row.count, wait: wait(row.resetAt) }] : [];
      },
      rateLimit: { deleteMany: async () => ({ count: 0 }) },
    },
  };
});

const { consume, consumeTranslationRun, LIMITS, translationBlocked } = await import("./rate-limit");

const HOUR = 60 * 60 * 1000;

beforeEach(() => {
  table.clear();
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-12-21T09:00:00Z"));
});

afterEach(() => {
  vi.useRealTimers();
});

/** Run `n` translation runs for this owner and restaurant; the last result. */
async function runs(n: number, userId: string, restaurantId: string) {
  let last: number | null = null;
  for (let i = 0; i < n; i++) last = await consumeTranslationRun(userId, restaurantId);
  return last;
}

describe("translation limits", () => {
  it("are 30 runs an hour per owner, 60 a day per restaurant, 10 romanizes an hour per IP", () => {
    expect(LIMITS.translateUser).toMatchObject({ max: 30, windowSeconds: 3600 });
    expect(LIMITS.translateRestaurant).toMatchObject({ max: 60, windowSeconds: 86_400 });
    expect(LIMITS.romanizeIp).toMatchObject({ max: 10, windowSeconds: 3600 });
  });

  it("lets an owner start 30 runs in an hour, then says to wait until the hour is over", async () => {
    expect(await runs(30, "owner_1", "rest_1")).toBeNull();
    const wait = await consumeTranslationRun("owner_1", "rest_1");
    expect(wait).toBe(3600);

    vi.advanceTimersByTime(20 * 60 * 1000);
    expect(await translationBlocked("owner_1", "rest_1")).toBe(40 * 60);

    vi.advanceTimersByTime(40 * 60 * 1000 + 1);
    expect(await translationBlocked("owner_1", "rest_1")).toBeNull();
    expect(await consumeTranslationRun("owner_1", "rest_1")).toBeNull();
  });

  it("stops a restaurant after 60 runs in a day, even with the hourly limit free again", async () => {
    expect(await runs(30, "owner_1", "rest_1")).toBeNull();
    vi.advanceTimersByTime(HOUR + 1);
    expect(await runs(30, "owner_1", "rest_1")).toBeNull();
    vi.advanceTimersByTime(HOUR + 1);

    const wait = await consumeTranslationRun("owner_1", "rest_1");
    expect(wait).not.toBeNull();
    // The day's window opened with the first run, two hours ago.
    expect(wait).toBe(22 * 3600);
    expect(await translationBlocked("owner_1", "rest_1")).toBe(22 * 3600);
  });

  it("counts owners and restaurants separately", async () => {
    await runs(31, "owner_1", "rest_1");
    expect(await translationBlocked("owner_1", "rest_1")).not.toBeNull();
    expect(await translationBlocked("owner_2", "rest_2")).toBeNull();
    expect(await consumeTranslationRun("owner_2", "rest_2")).toBeNull();
  });

  it("only counts in consumeTranslationRun, never when the save checks", async () => {
    for (let i = 0; i < 100; i++) expect(await translationBlocked("owner_1", "rest_1")).toBeNull();
    expect(table.size).toBe(0);
    expect(await runs(30, "owner_1", "rest_1")).toBeNull();
  });

  it("doesn't count a run against the restaurant once the owner is blocked", async () => {
    await runs(35, "owner_1", "rest_1");
    expect(table.get("translate-restaurant:rest_1")?.count).toBe(30);
  });

  it("lets one IP romanize 10 names an hour", async () => {
    for (let i = 0; i < 10; i++) expect(await consume(LIMITS.romanizeIp, "203.0.113.7")).toBeNull();
    expect(await consume(LIMITS.romanizeIp, "203.0.113.7")).toBe(3600);
    expect(await consume(LIMITS.romanizeIp, "198.51.100.2")).toBeNull();

    vi.advanceTimersByTime(HOUR + 1);
    expect(await consume(LIMITS.romanizeIp, "203.0.113.7")).toBeNull();
  });
});
