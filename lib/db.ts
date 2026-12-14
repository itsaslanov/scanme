import "server-only";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/lib/generated/prisma/client";
import { pgConfig } from "@/lib/db-config";

/**
 * Prisma Client (Postgres via the pg driver adapter). One instance per
 * server process; reused across hot reloads in development.
 */
function createClient() {
  return new PrismaClient({ adapter: new PrismaPg(pgConfig()) });
}

const g = globalThis as unknown as { __prisma?: PrismaClient };
export const prisma = g.__prisma ?? createClient();
if (process.env.NODE_ENV !== "production") g.__prisma = prisma;
