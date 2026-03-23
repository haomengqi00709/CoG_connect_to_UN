-- apply.sql — applies all sql feature files in dependency order
-- Usage: psql $DATABASE_URL -f prisma/sql/apply.sql
--
-- Idempotent — safe to re-run on an existing database.
-- Uses \ir (include relative) so paths resolve from this file's location,
-- regardless of where psql is invoked from.

\ir 01_indexes.sql
\ir 02_constraints.sql
\ir 03_triggers.sql
\ir 04_views.sql
\ir 05_analytics.sql
\ir 06_seed.sql

-- Refresh materialized views
-- Fresh DB: non-concurrent (views unpopulated). Use CONCURRENTLY at runtime.
REFRESH MATERIALIZED VIEW vw_sdg_summary;
REFRESH MATERIALIZED VIEW vw_user_leaderboard;
REFRESH MATERIALIZED VIEW mv_cohort_retention;
REFRESH MATERIALIZED VIEW mv_rfm_users;
REFRESH MATERIALIZED VIEW mv_sdg_impact_by_target;
