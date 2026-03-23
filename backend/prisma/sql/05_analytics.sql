-- 05_analytics.sql — analytics materialized views (retention + RFM)
-- Applied by: prisma/sql/apply.sql


-- ── mv_cohort_retention ───────────────────────────────────────────────────────
-- Pre-computes the full 24-month × 12-period retention triangle for all cohorts.
-- Controller queries this with WHERE filters for cohortMonths and periods.
-- Refresh: REFRESH MATERIALIZED VIEW CONCURRENTLY mv_cohort_retention;
DROP INDEX IF EXISTS idx_mv_cohort_retention;
DROP MATERIALIZED VIEW IF EXISTS mv_cohort_retention;
CREATE MATERIALIZED VIEW mv_cohort_retention AS
WITH cohorts AS (
  SELECT DATE_TRUNC('month', "createdAt") AS cohort_month, "id" AS user_id
  FROM "User" WHERE "deletedAt" IS NULL
),
activity AS (
  SELECT user_id, active_month FROM (
    SELECT "userId" AS user_id, DATE_TRUNC('month', "completedAt") AS active_month
    FROM "UserChallenge" WHERE "completed" = true AND "completedAt" IS NOT NULL
    UNION ALL
    SELECT "userId" AS user_id, DATE_TRUNC('month', "createdAt") AS active_month
    FROM "Post" WHERE "visibility" = 'PUBLIC'::"PostVisibility" AND NOT "isFlagged" AND NOT "isHidden"
  ) sub WHERE active_month IS NOT NULL
),
cohort_sizes AS (
  SELECT cohort_month, COUNT(DISTINCT user_id) AS cohort_size
  FROM cohorts GROUP BY cohort_month
),
cohort_activity AS (
  SELECT
    c.cohort_month,
    (EXTRACT('year' FROM AGE(a.active_month, c.cohort_month)) * 12 +
     EXTRACT('month' FROM AGE(a.active_month, c.cohort_month)))::int AS period,
    COUNT(DISTINCT c.user_id) AS active_users
  FROM cohorts c
  JOIN activity a ON a.user_id = c.user_id
  WHERE a.active_month >= c.cohort_month
    AND (EXTRACT('year' FROM AGE(a.active_month, c.cohort_month)) * 12 +
         EXTRACT('month' FROM AGE(a.active_month, c.cohort_month))) <= 12
  GROUP BY c.cohort_month, period
)
SELECT
  ca.cohort_month, cs.cohort_size, ca.period, ca.active_users,
  ROUND(ca.active_users::numeric / cs.cohort_size * 100, 1) AS retention_rate
FROM cohort_activity ca
JOIN cohort_sizes cs ON cs.cohort_month = ca.cohort_month
ORDER BY ca.cohort_month, ca.period;

CREATE UNIQUE INDEX idx_mv_cohort_retention ON mv_cohort_retention (cohort_month, period);


-- ── mv_rfm_users ─────────────────────────────────────────────────────────────
-- One row per active user with pre-computed NTILE(1-4) scores and segment label.
-- Controller aggregates per segment with a cheap GROUP BY.
-- Refresh: REFRESH MATERIALIZED VIEW CONCURRENTLY mv_rfm_users;
DROP INDEX IF EXISTS idx_mv_rfm_users_id;
DROP INDEX IF EXISTS idx_mv_rfm_users_segment;
DROP MATERIALIZED VIEW IF EXISTS mv_rfm_users;
CREATE MATERIALIZED VIEW mv_rfm_users AS
WITH completion_stats AS (
  SELECT "userId", COUNT(*) AS completions
  FROM "UserChallenge" WHERE "completed" = true GROUP BY "userId"
),
last_completion AS (
  SELECT "userId", MAX("completedAt") AS last_completed_at
  FROM "UserChallenge" WHERE "completed" = true GROUP BY "userId"
),
last_post AS (
  SELECT "userId", MAX("createdAt") AS last_post_at
  FROM "Post"
  WHERE "visibility" = 'PUBLIC'::"PostVisibility" AND NOT "isFlagged" AND NOT "isHidden"
  GROUP BY "userId"
),
user_metrics AS (
  SELECT
    u."id",
    u."sdgPoints"                                          AS points,
    COALESCE(cs.completions, 0)                           AS completions,
    EXTRACT(EPOCH FROM (
      NOW() - GREATEST(u."lastLoginAt", lc.last_completed_at, lp.last_post_at)
    )) / 86400                                            AS days_since_activity
  FROM "User" u
  LEFT JOIN completion_stats cs ON cs."userId" = u."id"
  LEFT JOIN last_completion  lc ON lc."userId" = u."id"
  LEFT JOIN last_post        lp ON lp."userId" = u."id"
  WHERE u."deletedAt" IS NULL
),
scored AS (
  SELECT *,
    NTILE(4) OVER (ORDER BY days_since_activity DESC NULLS LAST) AS r_score,
    NTILE(4) OVER (ORDER BY completions ASC)                     AS f_score,
    NTILE(4) OVER (ORDER BY points ASC)                          AS m_score
  FROM user_metrics
)
SELECT
  "id", points, completions, days_since_activity, r_score, f_score, m_score,
  CASE
    WHEN r_score = 4 AND f_score >= 3 AND m_score >= 3 THEN 'champion'
    WHEN r_score >= 3 AND f_score >= 3                  THEN 'loyal'
    WHEN r_score = 4 AND f_score = 1                    THEN 'new'
    WHEN r_score = 3 AND f_score <= 2                   THEN 'potential_loyalist'
    WHEN r_score = 2 AND f_score >= 3                   THEN 'at_risk'
    WHEN r_score = 1 AND f_score >= 3                   THEN 'lost_champion'
    WHEN r_score = 1                                     THEN 'lost'
    ELSE 'needs_attention'
  END AS segment
FROM scored;

CREATE UNIQUE INDEX idx_mv_rfm_users_id      ON mv_rfm_users ("id");
CREATE INDEX        idx_mv_rfm_users_segment ON mv_rfm_users (segment);


-- ── mv_sdg_impact_by_target ───────────────────────────────────────────────────
-- Comprehensive community impact aggregated by SDG target.
-- Includes real-world quantity, unique contributors, and geographic spread.
-- Refresh: REFRESH MATERIALIZED VIEW CONCURRENTLY mv_sdg_impact_by_target;
DROP INDEX IF EXISTS idx_mv_sdg_impact_by_target;
DROP MATERIALIZED VIEW IF EXISTS mv_sdg_impact_by_target;
CREATE MATERIALIZED VIEW mv_sdg_impact_by_target AS
SELECT
  s."sdgNumber"                                                              AS sdg_number,
  s."name"                                                                   AS sdg_name,
  s."color"                                                                  AS sdg_color,
  t."id"                                                                     AS target_id,
  t."targetNumber"                                                           AS target_number,
  t."description"                                                            AS target_description,
  c."impactUnit"                                                             AS impact_unit,
  COUNT(DISTINCT m."challengeId")                                            AS mapped_challenges,
  COUNT(uc."id")  FILTER (WHERE uc."completed" = true)                      AS total_completions,
  COUNT(DISTINCT uc."userId") FILTER (WHERE uc."completed" = true)          AS unique_contributors,
  COALESCE(SUM(uc."quantity") FILTER (WHERE uc."completed" = true), 0)      AS total_impact,
  COUNT(DISTINCT uc."location") FILTER (WHERE uc."location" IS NOT NULL
    AND uc."completed" = true)                                               AS unique_locations
FROM "SDG" s
JOIN "Target" t               ON t."sdgId"       = s."id"
JOIN "ChallengeSdgMapping" m  ON m."targetId"    = t."id"
JOIN "Challenge" c            ON c."id"          = m."challengeId"
LEFT JOIN "UserChallenge" uc  ON uc."challengeId" = c."id"
GROUP BY s."sdgNumber", s."name", s."color",
         t."id", t."targetNumber", t."description", c."impactUnit"
ORDER BY s."sdgNumber", t."targetNumber";

CREATE UNIQUE INDEX idx_mv_sdg_impact_by_target
  ON mv_sdg_impact_by_target (target_id, impact_unit);
