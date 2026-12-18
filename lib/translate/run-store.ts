import "server-only";
import { Prisma } from "@/lib/generated/prisma/client";
import { prisma } from "@/lib/db";
import type { RunReport, RunStore } from "./run-guard";

/** Postgres-backed RunStore: the TranslationRun row is the lock. Every step is one atomic statement. */

const ACQUIRE_TRIES = 3;

const isCode = (e: unknown, code: string) => e instanceof Prisma.PrismaClientKnownRequestError && e.code === code;

function released(report: RunReport, now: Date, status: RunReport["status"]) {
  return {
    status,
    lockedUntil: null,
    rerun: false,
    finishedAt: now,
    lastError: report.error,
    lastErrorAt: report.error ? now : null,
    translated: report.translated,
    failedItems: report.failed,
  };
}

export const prismaRunStore: RunStore = {
  async acquire(restaurantId, leaseUntil, now) {
    const running = { status: "running" as const, lockedUntil: leaseUntil, rerun: false, startedAt: now };
    for (let attempt = 0; attempt < ACQUIRE_TRIES; attempt++) {
      // First run for this restaurant.
      try {
        await prisma.translationRun.create({ data: { restaurantId, ...running } });
        return true;
      } catch (e) {
        if (isCode(e, "P2003")) return false; // restaurant is gone
        if (!isCode(e, "P2002")) throw e;
      }
      // The lock is free (not running) or lapsed.
      const taken = await prisma.translationRun.updateMany({
        where: { restaurantId, OR: [{ status: { not: "running" } }, { lockedUntil: null }, { lockedUntil: { lt: now } }] },
        data: running,
      });
      if (taken.count === 1) return true;
      // Held by another run: ask it for a follow-up pass. If it finished in between, try again.
      const asked = await prisma.translationRun.updateMany({
        where: { restaurantId, status: "running", lockedUntil: { gte: now } },
        data: { rerun: true },
      });
      if (asked.count === 1) return false;
    }
    return false;
  },

  async finish(restaurantId, report, { leaseUntil, now, allowAgain }) {
    for (;;) {
      if (allowAgain) {
        const again = await prisma.translationRun.updateMany({
          where: { restaurantId, rerun: true },
          data: { rerun: false, lockedUntil: leaseUntil },
        });
        if (again.count === 1) return "again";
      }
      // Release only if nobody asked for a follow-up since the check above.
      const done = await prisma.translationRun.updateMany({
        where: { restaurantId, rerun: false },
        data: released(report, now, report.status),
      });
      if (done.count === 1) return "released";
      const row = await prisma.translationRun.findUnique({ where: { restaurantId }, select: { rerun: true } });
      if (!row) return "released"; // restaurant deleted mid-run
      if (!allowAgain) {
        // Out of passes with a request still waiting: release as pending, so the next save or `npm run translate` finishes it.
        await prisma.translationRun.updateMany({ where: { restaurantId }, data: released(report, now, "pending") });
        return "released";
      }
    }
  },
};
