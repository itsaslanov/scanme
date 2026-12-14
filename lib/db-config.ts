import { readFileSync } from "node:fs";
import type { PoolConfig } from "pg";

/**
 * Postgres connection settings for the app (lib/db.ts) and the seed. Not
 * server-only, so prisma/seed.ts can use it too.
 *
 *   DATABASE_URL     the connection string (Supabase: the pooler URL)
 *   DATABASE_SSL_CA  optional path to the server's CA certificate. Supabase
 *                    signs database certificates with its own root CA, which
 *                    Node doesn't trust out of the box; with this set the
 *                    connection is encrypted and the certificate is verified.
 *
 * Without DATABASE_SSL_CA the connection string decides about SSL as usual
 * (none for the local `prisma dev` database).
 */
export function pgConfig(): PoolConfig {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL is not set (see .env.example)");
  const caPath = process.env.DATABASE_SSL_CA;
  if (!caPath) return { connectionString };
  if (/[?&]sslmode=/.test(connectionString)) {
    // pg lets the URL's sslmode replace the ssl object below, which would drop the CA.
    throw new Error("Remove sslmode from DATABASE_URL when DATABASE_SSL_CA is set: the CA file turns on verified SSL.");
  }
  return { connectionString, ssl: { ca: readFileSync(caPath, "utf8"), rejectUnauthorized: true } };
}
