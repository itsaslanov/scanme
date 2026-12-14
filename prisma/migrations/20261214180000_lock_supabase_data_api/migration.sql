-- Supabase publishes every table in the public schema through its Data API
-- (PostgREST), reachable with the project's public anon key. This app only
-- talks to the database through Prisma, so nothing should be reachable there:
-- user emails, password hashes and session tokens live in these tables.
--
-- 1. Row level security on every table, with no policies: the API roles
--    (anon, authenticated) get no rows. Prisma connects as the tables' owner,
--    which RLS doesn't apply to, so the app is unaffected. Plain Postgres
--    (local `prisma dev`) accepts this too.
-- 2. On Supabase only (where those roles exist): take the API roles' access
--    away from the tables, and from tables later migrations create, so a new
--    table is never exposed by default.

DO $$
DECLARE
  t record;
BEGIN
  FOR t IN SELECT tablename FROM pg_tables WHERE schemaname = current_schema() LOOP
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', t.tablename);
  END LOOP;
END $$;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon')
     AND EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
    EXECUTE format('REVOKE ALL ON ALL TABLES IN SCHEMA %I FROM anon, authenticated', current_schema());
    EXECUTE format('REVOKE ALL ON ALL SEQUENCES IN SCHEMA %I FROM anon, authenticated', current_schema());
    EXECUTE format('REVOKE ALL ON ALL FUNCTIONS IN SCHEMA %I FROM anon, authenticated', current_schema());
    EXECUTE format('ALTER DEFAULT PRIVILEGES IN SCHEMA %I REVOKE ALL ON TABLES FROM anon, authenticated', current_schema());
    EXECUTE format('ALTER DEFAULT PRIVILEGES IN SCHEMA %I REVOKE ALL ON SEQUENCES FROM anon, authenticated', current_schema());
    EXECUTE format('ALTER DEFAULT PRIVILEGES IN SCHEMA %I REVOKE ALL ON FUNCTIONS FROM anon, authenticated', current_schema());
  END IF;
END $$;
