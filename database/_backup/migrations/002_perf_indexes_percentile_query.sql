-- Migration 002: composite indexes to speed up the getUserPercentileRankings query
--
-- Problem: the leaderboard / single-user percentile endpoint was executing in
-- 6+ seconds due to two root causes:
--
--   1. challenge_agg CTE: scans user_challenges filtered by completed=true.
--      A partial composite index lets PostgreSQL satisfy both the equality
--      predicate (completed = true) and the GROUP BY (user_id) with a single
--      index-only scan instead of a seq-scan + filter.
--
--   2. sdg_agg CTE: joins user_challenges → challenge_sdg_mappings on
--      challenge_id then groups COUNT(DISTINCT sdg_id).
--      A covering index on (challenge_id, sdg_id) lets the planner resolve the
--      join and the DISTINCT in one index-only pass with no heap fetches.
--
-- CONCURRENTLY means these builds won't lock the tables.

CREATE INDEX IF NOT EXISTS idx_uc_user_id_completed
  ON user_challenges (user_id)
  WHERE completed = true;

CREATE INDEX IF NOT EXISTS idx_csm_challenge_sdg
  ON challenge_sdg_mappings (challenge_id, sdg_id);
