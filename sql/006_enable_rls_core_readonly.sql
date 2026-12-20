-- N-HIP: enable Row Level Security on the 9 core tables with a read-only
-- SELECT policy for the anon role. Run this in the Supabase SQL Editor.
-- Do NOT run it without the policies below: enabling RLS with no policy
-- blocks all access, including the dashboard.
--
-- The daily ETL connects as `postgres`, which bypasses RLS, so it is unaffected.
-- The audit tables are deliberately NOT exposed here and NOT given an anon policy.
-- Expose schema `core` in Supabase Dashboard > Project Settings > API >
-- Exposed schemas (add `core`), and grant usage/select as below, before
-- the dashboard can read through the REST API.

GRANT USAGE ON SCHEMA core TO anon, authenticated;
GRANT SELECT ON ALL TABLES IN SCHEMA core TO anon, authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA core
  GRANT SELECT ON TABLES TO anon, authenticated;

DO $$
DECLARE
  t text;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'core.dim_location', 'core.dim_admin1', 'core.dim_admin2',
    'core.dim_organization', 'core.dim_sector', 'core.fact_population',
    'core.fact_humanitarian_needs', 'core.fact_idps',
    'core.fact_operational_presence'
  ] LOOP
    EXECUTE format('ALTER TABLE %s ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format(
      'DROP POLICY IF EXISTS "Public read-only" ON %s', t);
    EXECUTE format(
      'CREATE POLICY "Public read-only" ON %s FOR SELECT TO anon USING (true)', t);
  END LOOP;
END $$;

-- Verify with:
-- SELECT schemaname, tablename, rowsecurity FROM pg_tables
-- WHERE schemaname = 'core' ORDER BY tablename;
