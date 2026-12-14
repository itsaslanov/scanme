// Prisma CLI config (schema, migrations, seed, database URL from .env).
// Migrations need a direct (session) connection. On Supabase, DATABASE_URL can be
// the transaction pooler (port 6543) for the app, with DIRECT_URL for the CLI.
// Without DIRECT_URL the CLI uses DATABASE_URL.
import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    url: process.env["DIRECT_URL"] || process.env["DATABASE_URL"],
  },
});
