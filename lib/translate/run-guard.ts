/**
 * One translation run per restaurant at a time, across server processes.
 *
 * Owners save dishes in quick succession and each save starts a run through
 * after(). Without a guard, overlapping runs read the same missing items and
 * send the same text to Gemini twice. Here a run takes a lease in the
 * database; a caller that finds the lease taken doesn't start a second run,
 * it sets a `rerun` flag and returns. The lease holder sees the flag when its
 * pass ends and does one more pass, which picks up everything saved meanwhile,
 * however many callers asked.
 *
 * The lease expires (lockedUntil), so a run that died with its process never
 * blocks the restaurant for good. The final state of each run is recorded
 * (status, last error, counts), which is what makes failures visible.
 *
 * Pure logic over a RunStore (run-store.ts is the Prisma one), so it's
 * testable without a database.
 */

export type RunStatus = "pending" | "running" | "done" | "failed";

/** How one pass ended. */
export interface RunReport {
  /** done: nothing left · failed: errors or items that couldn't be translated · pending: work left that wasn't attempted. */
  status: "done" | "failed" | "pending";
  /** Short reason(s); "" when there were no errors. */
  error: string;
  /** Translation rows written. */
  translated: number;
  /** Items (dishes/categories) that could not be translated. */
  failed: number;
}

export interface RunStore {
  /**
   * Take the lease if it's free or expired and return true. If another run
   * holds it, ask that run for a follow-up pass and return false.
   */
  acquire(restaurantId: string, leaseUntil: Date, now: Date): Promise<boolean>;
  /**
   * A pass ended. With allowAgain and a follow-up requested: clear the
   * request, extend the lease and return "again". Otherwise release the lease,
   * recording the report (status "pending" if a follow-up was still requested).
   */
  finish(
    restaurantId: string,
    report: RunReport,
    next: { leaseUntil: Date; now: Date; allowAgain: boolean },
  ): Promise<"again" | "released">;
}

export interface GuardOptions {
  /** How long a lease lasts without being renewed. */
  leaseMs?: number;
  /** Passes in one hold (the first plus follow-ups), so a stream of saves can't keep one run going forever. */
  maxPasses?: number;
  now?: () => Date;
}

export const DEFAULT_LEASE_MS = 10 * 60_000;
export const DEFAULT_MAX_PASSES = 5;

export type GuardedResult = { ran: true; passes: number; report: RunReport } | { ran: false };

export async function runGuarded(
  store: RunStore,
  restaurantId: string,
  pass: () => Promise<RunReport>,
  { leaseMs = DEFAULT_LEASE_MS, maxPasses = DEFAULT_MAX_PASSES, now = () => new Date() }: GuardOptions = {},
): Promise<GuardedResult> {
  const lease = () => new Date(now().getTime() + leaseMs);

  let held: boolean;
  try {
    held = await store.acquire(restaurantId, lease(), now());
  } catch (e) {
    // The guard is an optimisation: if its table can't be reached, translate anyway.
    console.warn("[translate] run guard unavailable, running unguarded:", e instanceof Error ? e.message : e);
    return { ran: true, passes: 1, report: await safely(pass) };
  }
  if (!held) return { ran: false };

  let passes = 0;
  let report: RunReport;
  for (;;) {
    report = await safely(pass);
    passes++;
    let outcome: "again" | "released";
    try {
      outcome = await store.finish(restaurantId, report, {
        leaseUntil: lease(),
        now: now(),
        allowAgain: passes < maxPasses,
      });
    } catch (e) {
      console.warn("[translate] could not record the run:", e instanceof Error ? e.message : e);
      break;
    }
    if (outcome === "released") break;
  }
  return { ran: true, passes, report };
}

/** A pass that throws is a failed run, never an exception inside after(). */
async function safely(pass: () => Promise<RunReport>): Promise<RunReport> {
  try {
    return await pass();
  } catch (e) {
    const error = e instanceof Error ? e.message : String(e);
    return { status: "failed", error: error.slice(0, 500), translated: 0, failed: 0 };
  }
}
