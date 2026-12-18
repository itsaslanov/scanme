import { describe, expect, it, vi } from "vitest";
import { runGuarded, type RunReport, type RunStatus, type RunStore } from "./run-guard";

/** In-memory RunStore with the same rules as the Prisma one. */
function memoryStore() {
  const rows = new Map<
    string,
    { status: RunStatus; lockedUntil: Date | null; rerun: boolean; report?: RunReport }
  >();
  const store: RunStore = {
    async acquire(id, leaseUntil, now) {
      const row = rows.get(id);
      if (!row || row.status !== "running" || !row.lockedUntil || row.lockedUntil < now) {
        rows.set(id, { status: "running", lockedUntil: leaseUntil, rerun: false });
        return true;
      }
      row.rerun = true;
      return false;
    },
    async finish(id, report, { leaseUntil, allowAgain }) {
      const row = rows.get(id)!;
      if (allowAgain && row.rerun) {
        row.rerun = false;
        row.lockedUntil = leaseUntil;
        return "again";
      }
      rows.set(id, { status: row.rerun ? "pending" : report.status, lockedUntil: null, rerun: false, report });
      return "released";
    },
  };
  return { store, rows };
}

const done: RunReport = { status: "done", error: "", translated: 0, failed: 0 };

function deferred() {
  let resolve!: () => void;
  const promise = new Promise<void>((r) => (resolve = r));
  return { promise, resolve };
}

describe("runGuarded", () => {
  it("runs one pass and records the outcome", async () => {
    const { store, rows } = memoryStore();
    const pass = vi.fn(async () => ({ ...done, translated: 8 }));
    const result = await runGuarded(store, "r1", pass);
    expect(result).toMatchObject({ ran: true, passes: 1 });
    expect(pass).toHaveBeenCalledTimes(1);
    expect(rows.get("r1")).toMatchObject({ status: "done", lockedUntil: null, report: { translated: 8 } });
  });

  it("does not start a second run while one is active, and coalesces callers into one follow-up pass", async () => {
    const { store } = memoryStore();
    const gate = deferred();
    let calls = 0;
    const pass = vi.fn(async () => {
      if (++calls === 1) await gate.promise; // the first pass is slow (Gemini call in flight)
      return done;
    });

    const first = runGuarded(store, "r1", pass);
    // Three more saves arrive during the first pass.
    const others = await Promise.all([
      runGuarded(store, "r1", pass),
      runGuarded(store, "r1", pass),
      runGuarded(store, "r1", pass),
    ]);
    expect(others).toEqual([{ ran: false }, { ran: false }, { ran: false }]);
    expect(pass).toHaveBeenCalledTimes(1); // nobody started a duplicate run

    gate.resolve();
    const result = await first;
    expect(result).toMatchObject({ ran: true, passes: 2 }); // first pass + exactly one follow-up
    expect(pass).toHaveBeenCalledTimes(2);
  });

  it("runs restaurants independently", async () => {
    const { store } = memoryStore();
    const gate = deferred();
    const slow = runGuarded(store, "r1", async () => {
      await gate.promise;
      return done;
    });
    const other = await runGuarded(store, "r2", async () => done);
    expect(other).toMatchObject({ ran: true });
    gate.resolve();
    await slow;
  });

  it("takes over a lease that has lapsed (the holder died)", async () => {
    const { store, rows } = memoryStore();
    rows.set("r1", { status: "running", lockedUntil: new Date(1_000), rerun: false });
    const result = await runGuarded(store, "r1", async () => done, { now: () => new Date(5_000) });
    expect(result).toMatchObject({ ran: true, passes: 1 });
  });

  it("releases the lock and records failure when a pass throws", async () => {
    const { store, rows } = memoryStore();
    const result = await runGuarded(store, "r1", async () => {
      throw new Error("429 quota");
    });
    expect(result).toMatchObject({ ran: true, report: { status: "failed", error: "429 quota" } });
    expect(rows.get("r1")).toMatchObject({ status: "failed", lockedUntil: null });
    // A later run can start.
    expect(await runGuarded(store, "r1", async () => done)).toMatchObject({ ran: true });
  });

  it("stops after maxPasses and leaves the restaurant pending", async () => {
    const { store, rows } = memoryStore();
    const pass = vi.fn(async () => {
      await runGuarded(store, "r1", pass); // a new save arrives during every pass
      return done;
    });
    const result = await runGuarded(store, "r1", pass, { maxPasses: 3 });
    expect(result).toMatchObject({ ran: true, passes: 3 });
    expect(rows.get("r1")?.status).toBe("pending");
  });

  it("still translates when the guard's table is unavailable", async () => {
    const store: RunStore = {
      acquire: async () => {
        throw new Error('relation "TranslationRun" does not exist');
      },
      finish: async () => "released",
    };
    const pass = vi.fn(async () => done);
    expect(await runGuarded(store, "r1", pass)).toMatchObject({ ran: true, passes: 1 });
    expect(pass).toHaveBeenCalledTimes(1);
  });
});
