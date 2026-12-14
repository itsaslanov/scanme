import "server-only";
import { headers } from "next/headers";
import { prisma } from "@/lib/db";

/**
 * Rate limits for sign-in and password forms.
 *
 * Better Auth's own rate limiter only runs on requests to its HTTP route, and
 * this app calls `auth.api.*` straight from server actions, so it never runs.
 * These limits take its place.
 *
 * Counters live in Postgres (RateLimit table), so they hold across server
 * instances and restarts. Each limit is a fixed window: up to `max` hits per
 * `windowSeconds`, counted per subject (an email, an IP address, a user id).
 * Every update is one atomic SQL statement, so parallel requests can't slip
 * past the count.
 *
 * Two ways to use a limit:
 * - Failures only (sign-in): `retryAfter` before the attempt, `hit` when it
 *   fails, `clear` on success, so a guest who types the right password isn't
 *   slowed down by earlier typos.
 * - Every attempt (sign-up, reset email): `consume`.
 */

export interface Limit {
  /** Short name, the first part of the key: "login-email". */
  name: string;
  max: number;
  windowSeconds: number;
}

const MIN = 60;

export const LIMITS = {
  /** Wrong passwords for one account, from anywhere. Also stops slow guessing spread over many IPs. */
  loginEmail: { name: "login-email", max: 10, windowSeconds: 15 * MIN },
  /** Wrong passwords from one IP address, across all accounts. */
  loginIp: { name: "login-ip", max: 30, windowSeconds: 15 * MIN },
  /** Wrong 2-step codes from one IP. Better Auth also locks the account after 10 wrong codes. */
  twoFactorIp: { name: "2fa-ip", max: 15, windowSeconds: 15 * MIN },
  /** Sign-ups from one IP. */
  signupIp: { name: "signup-ip", max: 5, windowSeconds: 60 * MIN },
  /** Reset-link requests from one IP. */
  resetRequestIp: { name: "reset-ip", max: 10, windowSeconds: 15 * MIN },
  /** Reset links for one email: no more than this many in the hour, whoever asks. */
  resetRequestEmail: { name: "reset-email", max: 3, windowSeconds: 60 * MIN },
  /** Invalid reset tokens from one IP. */
  resetTokenIp: { name: "reset-token-ip", max: 10, windowSeconds: 15 * MIN },
  /** Wrong "current password" from a signed-in user (change password, 2-step setup). */
  passwordUser: { name: "password-user", max: 5, windowSeconds: 15 * MIN },
  /** Guest menu events (analytics) from one IP. A real guest sends a few dozen at most. */
  menuEventsIp: { name: "events-ip", max: 300, windowSeconds: 10 * MIN },
} as const satisfies Record<string, Limit>;

const key = (limit: Limit, subject: string) => `${limit.name}:${subject.toLowerCase()}`;

/**
 * Seconds until this subject may try again, or null if it is under the limit.
 * Doesn't count anything itself.
 */
export async function retryAfter(limit: Limit, subject: string): Promise<number | null> {
  const rows = await prisma.$queryRaw<{ count: number; wait: number }[]>`
    SELECT "count", CEIL(EXTRACT(EPOCH FROM ("resetAt" - now())))::int AS "wait"
    FROM "RateLimit"
    WHERE "key" = ${key(limit, subject)} AND "resetAt" > now()`;
  const row = rows[0];
  return row && row.count >= limit.max ? Math.max(1, row.wait) : null;
}

/** Count one hit. Returns the count in the current window and the seconds left in it. */
export async function hit(limit: Limit, subject: string): Promise<{ count: number; wait: number }> {
  const rows = await prisma.$queryRaw<{ count: number; wait: number }[]>`
    INSERT INTO "RateLimit" ("key", "count", "resetAt")
    VALUES (${key(limit, subject)}, 1, now() + make_interval(secs => ${limit.windowSeconds}))
    ON CONFLICT ("key") DO UPDATE SET
      "count"   = CASE WHEN "RateLimit"."resetAt" <= now() THEN 1 ELSE "RateLimit"."count" + 1 END,
      "resetAt" = CASE WHEN "RateLimit"."resetAt" <= now() THEN EXCLUDED."resetAt" ELSE "RateLimit"."resetAt" END
    RETURNING "count", CEIL(EXTRACT(EPOCH FROM ("resetAt" - now())))::int AS "wait"`;
  maybeSweep();
  return rows[0];
}

/** Count this attempt; seconds to wait if it went over the limit, else null. */
export async function consume(limit: Limit, subject: string): Promise<number | null> {
  const { count, wait } = await hit(limit, subject);
  return count > limit.max ? Math.max(1, wait) : null;
}

/** Forget a subject's count (after a successful sign-in). */
export async function clear(limit: Limit, subject: string): Promise<void> {
  await prisma.rateLimit.deleteMany({ where: { key: key(limit, subject) } });
}

/** The first that blocks, as seconds to wait; null if none does. */
export async function firstBlocked(checks: [Limit, string][]): Promise<number | null> {
  const waits = await Promise.all(checks.map(([l, s]) => retryAfter(l, s)));
  return waits.find((w) => w !== null) ?? null;
}

/** Count a failure against every given subject. */
export async function hitAll(checks: [Limit, string][]): Promise<void> {
  await Promise.all(checks.map(([l, s]) => hit(l, s)));
}

/** "Try again in N minutes" rounds up: 61 s → 2. */
export const minutes = (seconds: number) => Math.max(1, Math.ceil(seconds / 60));

/**
 * The visitor's IP address. Behind Vercel or another proxy it is the first
 * x-forwarded-for entry, which the platform sets. Run with no proxy in front,
 * that header could be sent by anyone, so the per-email limits are what really
 * hold there. Locally every request shares one "unknown" bucket.
 */
export async function clientIp(): Promise<string> {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip")?.trim() || "unknown";
}

/** Now and then, delete windows that ended over a day ago. Best effort, never awaited. */
function maybeSweep() {
  if (Math.random() > 0.01) return;
  prisma.rateLimit
    .deleteMany({ where: { resetAt: { lt: new Date(Date.now() - 24 * 60 * 60 * 1000) } } })
    .catch((e) => console.warn("[rate-limit] sweep failed:", e instanceof Error ? e.message : e));
}
