/**
 * Analytics Extended Model — $queryRaw via query() helper
 * @author Nishitha Thatha Anil
 *
 * All SQL updated for the new PascalCase schema:
 *   Tables : quoted PascalCase  → "User", "Challenge", "UserChallenge", "SDG", …
 *   Columns: quoted camelCase   → "userId", "completedAt", "challengeId", "sdgPoints", …
 *
 * Geographic queries (F1-F4) corrected: location data lives on "UserChallenge"
 * (completion location), not on "User" (no location column on User model).
 */

import { query } from '../config/prisma.js';

const AnalyticsExtended = {
  // ============================================
  // GROUP A: ENGAGEMENT & ACTIVITY METRICS
  // ============================================

  /** A1 - User registration trends over time */
  getUserGrowthTimeline: async (interval = 'day', limit = 90) => {
    const sql = `
      SELECT
        DATE_TRUNC($1, "createdAt") AS period,
        COUNT(*) FILTER (WHERE "userType" = 'USER')   AS new_users,
        COUNT(*) FILTER (WHERE "userType" = 'EXPERT') AS new_experts,
        COUNT(*) AS total_new,
        SUM(COUNT(*)) OVER (ORDER BY DATE_TRUNC($1, "createdAt")) AS cumulative_total
      FROM "User"
      WHERE "createdAt" >= CURRENT_DATE - make_interval(days => $2::int)
      GROUP BY period
      ORDER BY period ASC
    `;
    return query(sql, [interval, limit]);
  },

  /** A3 - Daily social activity (posts, likes, comments) */
  getSocialEngagementTimeline: async (days = 30) => {
    const sql = `
      WITH daily_stats AS (
        SELECT DATE_TRUNC('day', "createdAt") AS period, 'posts'    AS metric, COUNT(*) AS count
        FROM "Post"
        WHERE "createdAt" >= CURRENT_DATE - make_interval(days => $1::int)
        GROUP BY period

        UNION ALL

        SELECT DATE_TRUNC('day', "createdAt"), 'likes', COUNT(*)
        FROM "Like"
        WHERE "createdAt" >= CURRENT_DATE - make_interval(days => $1::int)
        GROUP BY DATE_TRUNC('day', "createdAt")

        UNION ALL

        SELECT DATE_TRUNC('day', "createdAt"), 'comments', COUNT(*)
        FROM "Comment"
        WHERE "createdAt" >= CURRENT_DATE - make_interval(days => $1::int)
        GROUP BY DATE_TRUNC('day', "createdAt")
      )
      SELECT * FROM daily_stats ORDER BY period, metric
    `;
    return query(sql, [days]);
  },

  // ============================================
  // GROUP B: PERFORMANCE & COMPLETION METRICS
  // ============================================

  /** B1 - Completion rates per challenge (completed / total joined) */
  getChallengeCompletionRates: async (limit = 15) => {
    const sql = `
      SELECT
        c."id",
        c."title",
        c."difficulty",
        c."challengeNumber",
        COUNT(*) AS total_joined,
        COUNT(*) FILTER (WHERE uc."completed" = true) AS completed,
        ROUND(
          COUNT(*) FILTER (WHERE uc."completed" = true) * 100.0 / NULLIF(COUNT(*), 0),
          1
        ) AS completion_rate_pct
      FROM "UserChallenge" uc
      JOIN "Challenge" c ON uc."challengeId" = c."id"
      WHERE c."isActive" = true
      GROUP BY c."id", c."title", c."difficulty", c."challengeNumber"
      HAVING COUNT(*) >= 3
      ORDER BY completion_rate_pct DESC
      LIMIT $1
    `;
    return query(sql, [limit]);
  },

  /** B3 - Verification status breakdown for all completions */
  getVerificationStatusBreakdown: async () => {
    const sql = `
      SELECT
        CASE
          WHEN "verifiedBy" IS NOT NULL AND "verifiedAt" IS NOT NULL THEN 'VERIFIED'
          WHEN "completed" = true AND "verifiedBy" IS NULL THEN 'PENDING'
          ELSE 'NOT_REQUIRED'
        END AS verification_status,
        COUNT(*) AS count,
        ROUND(COUNT(*) * 100.0 / SUM(COUNT(*)) OVER (), 1) AS percentage
      FROM "UserChallenge"
      WHERE "completed" = true
      GROUP BY
        CASE
          WHEN "verifiedBy" IS NOT NULL AND "verifiedAt" IS NOT NULL THEN 'VERIFIED'
          WHEN "completed" = true AND "verifiedBy" IS NULL THEN 'PENDING'
          ELSE 'NOT_REQUIRED'
        END
      ORDER BY count DESC
    `;
    return query(sql);
  },

  /** B4 - Average completion time vs estimated time for top challenges */
  getAverageCompletionTime: async (limit: number = 10) => {
    const sql = `
      SELECT
        c."id",
        c."title",
        c."challengeNumber",
        c."estimatedTime" AS estimated_hours,
        COUNT(uc."id") AS completion_count,
        AVG(EXTRACT(EPOCH FROM (uc."completedAt" - uc."joinedAt")) / 3600) AS avg_completion_hours,
        CASE
          WHEN c."estimatedTime" > 0 THEN
            ROUND((AVG(EXTRACT(EPOCH FROM (uc."completedAt" - uc."joinedAt")) / 3600)
              / c."estimatedTime" * 100), 1)
          ELSE NULL
        END AS time_accuracy_pct
      FROM "UserChallenge" uc
      JOIN "Challenge" c ON uc."challengeId" = c."id"
      WHERE uc."completed" = true
        AND uc."completedAt" IS NOT NULL
        AND c."estimatedTime" > 0
      GROUP BY c."id", c."title", c."challengeNumber", c."estimatedTime"
      HAVING COUNT(uc."id") >= 3
      ORDER BY completion_count DESC
      LIMIT $1
    `;
    return query(sql, [limit]);
  },

  /** Completion patterns by day of week and hour */
  getCompletionTimeHeatmap: async (days = 90) => {
    const sql = `
      SELECT
        EXTRACT(DOW  FROM "completedAt") AS day_of_week,
        EXTRACT(HOUR FROM "completedAt") AS hour_of_day,
        COUNT(*) AS completion_count
      FROM "UserChallenge"
      WHERE "completed" = true
        AND "completedAt" >= CURRENT_DATE - make_interval(days => $1::int)
      GROUP BY day_of_week, hour_of_day
      ORDER BY day_of_week, hour_of_day
    `;
    return query(sql, [days]);
  },

  // ============================================
  // GROUP C: SDG IMPACT ANALYSIS
  // ============================================

  /** C2 - Monthly completions per SDG (stacked area chart) */
  getSDGImpactTimeline: async (months = 12) => {
    const sql = `
      SELECT
        DATE_TRUNC('month', uc."completedAt") AS month,
        s."id"        AS sdg_id,
        s."sdgNumber",
        s."name"      AS sdg_name,
        s."color"     AS sdg_color,
        COUNT(*)      AS completions,
        SUM(uc."quantity") AS total_impact
      FROM "UserChallenge" uc
      JOIN "ChallengeSdgMapping" csm ON uc."challengeId" = csm."challengeId"
      JOIN "SDG" s ON csm."sdgId" = s."id"
      WHERE uc."completed" = true
        AND uc."completedAt" >= CURRENT_DATE - make_interval(months => $1::int)
      GROUP BY month, s."id", s."sdgNumber", s."name", s."color"
      ORDER BY month, s."sdgNumber"
    `;
    return query(sql, [months]);
  },

  /** C1 - SDG co-occurrence network (how often SDGs appear together in challenges) */
  getSDGCoOccurrence: async () => {
    const sql = `
      WITH sdg_pairs AS (
        SELECT
          m1."sdgId" AS sdg1_id,
          m2."sdgId" AS sdg2_id,
          COUNT(DISTINCT m1."challengeId") AS co_occurrence_count
        FROM "ChallengeSdgMapping" m1
        JOIN "ChallengeSdgMapping" m2 ON m1."challengeId" = m2."challengeId"
        WHERE m1."sdgId" < m2."sdgId"
        GROUP BY m1."sdgId", m2."sdgId"
      )
      SELECT
        s1."sdgNumber" AS sdg1_number,
        s1."name"      AS sdg1_name,
        s2."sdgNumber" AS sdg2_number,
        s2."name"      AS sdg2_name,
        sp.co_occurrence_count,
        ROUND(
          sp.co_occurrence_count * 100.0 /
          NULLIF((SELECT COUNT(*) FROM "Challenge" WHERE "isActive" = true), 0),
          1
        ) AS co_occurrence_percentage
      FROM sdg_pairs sp
      JOIN "SDG" s1 ON sp.sdg1_id = s1."id"
      JOIN "SDG" s2 ON sp.sdg2_id = s2."id"
      ORDER BY sp.co_occurrence_count DESC
      LIMIT 50
    `;
    return query(sql);
  },

  /** C5 - Comprehensive target-level progress tracking across all SDGs */
  getSDGTargetAchievement: async () => {
    const sql = `
      WITH uc_agg AS (
        SELECT
          "challengeId",
          COUNT(*)             FILTER (WHERE "completed" = true)                                              AS total_completions,
          COALESCE(SUM("quantity") FILTER (WHERE "completed" = true), 0)                                     AS total_impact_quantity,
          MIN("completedAt")   FILTER (WHERE "completed" = true)                                             AS first_completion_date,
          MAX("completedAt")   FILTER (WHERE "completed" = true)                                             AS latest_completion_date,
          COUNT(*)             FILTER (WHERE "completed" = true AND "completedAt" >= CURRENT_DATE - INTERVAL '30 days') AS completions_last_30_days,
          COUNT(*)             FILTER (WHERE "completed" = true AND "completedAt" >= CURRENT_DATE - INTERVAL '90 days') AS completions_last_90_days
        FROM "UserChallenge"
        GROUP BY "challengeId"
      ),
      target_users AS (
        SELECT m."targetId", COUNT(DISTINCT uc."userId") AS unique_contributors
        FROM "ChallengeSdgMapping" m
        JOIN "UserChallenge" uc ON uc."challengeId" = m."challengeId" AND uc."completed" = true
        WHERE m."targetId" IS NOT NULL
        GROUP BY m."targetId"
      ),
      target_stats AS (
        SELECT
          t."id"                                                        AS target_id,
          t."targetNumber",
          t."description"                                               AS target_description,
          s."id"                                                        AS sdg_id,
          s."sdgNumber",
          s."name"                                                      AS sdg_name,
          s."color"                                                     AS sdg_color,
          COUNT(DISTINCT m."challengeId")                               AS total_challenges,
          COUNT(DISTINCT m."challengeId") FILTER (WHERE c."isActive" = true) AS active_challenges,
          COALESCE(SUM(ua.total_completions),         0)                AS total_completions,
          COALESCE(MAX(tu.unique_contributors),       0)                AS unique_contributors,
          COALESCE(SUM(ua.total_impact_quantity),     0)                AS total_impact_quantity,
          MIN(ua.first_completion_date)                                 AS first_completion_date,
          MAX(ua.latest_completion_date)                                AS latest_completion_date,
          COALESCE(SUM(ua.completions_last_30_days),  0)                AS completions_last_30_days,
          COALESCE(SUM(ua.completions_last_90_days),  0)                AS completions_last_90_days
        FROM "Target" t
        JOIN "SDG" s                  ON t."sdgId"       = s."id"
        LEFT JOIN "ChallengeSdgMapping" m ON m."targetId"   = t."id"
        LEFT JOIN "Challenge" c        ON m."challengeId" = c."id"
        LEFT JOIN uc_agg ua            ON ua."challengeId" = m."challengeId"
        LEFT JOIN target_users tu      ON tu."targetId"   = t."id"
        GROUP BY t."id", t."targetNumber", t."description", s."id", s."sdgNumber", s."name", s."color"
      )
      SELECT *,
        CASE
          WHEN total_challenges = 0                           THEN 0
          WHEN total_completions >= total_challenges * 100    THEN 100
          WHEN total_completions >= total_challenges * 50     THEN 75
          WHEN total_completions >= total_challenges * 20     THEN 50
          WHEN total_completions >= total_challenges * 5      THEN 25
          ELSE 10
        END AS progress_percentage,
        CASE
          WHEN total_challenges = 0                           THEN 'Not Started'
          WHEN total_completions >= total_challenges * 100    THEN 'Achieved'
          WHEN total_completions >= total_challenges * 50     THEN 'On Track'
          WHEN total_completions >= total_challenges * 20     THEN 'In Progress'
          WHEN total_completions > 0                          THEN 'Started'
          ELSE 'Not Started'
        END AS status
      FROM target_stats
      ORDER BY "sdgNumber", "targetNumber"
    `;
    return query(sql);
  },

  /**
   * C5b: SDG INDICATOR Achievement — indicator-level rollup of citizen actions.
   * Same shape as target achievement but grouped by the specific UN indicator
   * each challenge is mapped to (ChallengeSdgMapping.indicatorId). This is what
   * makes "actions → measurable UN indicator impact" visible.
   */
  getSDGIndicatorAchievement: async () => {
    const sql = `
      WITH uc_agg AS (
        SELECT
          "challengeId",
          COUNT(*)             FILTER (WHERE "completed" = true)                                              AS total_completions,
          COALESCE(SUM("quantity") FILTER (WHERE "completed" = true), 0)                                     AS total_impact_quantity,
          MAX("completedAt")   FILTER (WHERE "completed" = true)                                             AS latest_completion_date,
          COUNT(*)             FILTER (WHERE "completed" = true AND "completedAt" >= CURRENT_DATE - INTERVAL '30 days') AS completions_last_30_days
        FROM "UserChallenge"
        GROUP BY "challengeId"
      ),
      ind_users AS (
        SELECT m."indicatorId", COUNT(DISTINCT uc."userId") AS unique_contributors
        FROM "ChallengeSdgMapping" m
        JOIN "UserChallenge" uc ON uc."challengeId" = m."challengeId" AND uc."completed" = true
        WHERE m."indicatorId" IS NOT NULL
        GROUP BY m."indicatorId"
      ),
      ind_stats AS (
        SELECT
          i."id"                                                        AS indicator_id,
          i."indicatorNumber",
          i."description"                                               AS indicator_description,
          t."targetNumber",
          s."id"                                                        AS sdg_id,
          s."sdgNumber",
          s."name"                                                      AS sdg_name,
          s."color"                                                     AS sdg_color,
          COUNT(DISTINCT m."challengeId")                               AS total_challenges,
          COUNT(DISTINCT m."challengeId") FILTER (WHERE c."isActive" = true) AS active_challenges,
          COALESCE(SUM(ua.total_completions),     0)                    AS total_completions,
          COALESCE(MAX(iu.unique_contributors),   0)                    AS unique_contributors,
          COALESCE(SUM(ua.total_impact_quantity), 0)                    AS total_impact_quantity,
          MAX(ua.latest_completion_date)                                AS latest_completion_date,
          COALESCE(SUM(ua.completions_last_30_days), 0)                 AS completions_last_30_days,
          BOOL_OR(m."indicatorSource" = 'AI')                           AS has_ai_mapping,
          BOOL_OR(m."indicatorSource" = 'EDITOR')                       AS has_expert_mapping
        FROM "Indicator" i
        JOIN "SDG" s                       ON i."sdgId"       = s."id"
        LEFT JOIN "Target" t               ON i."targetId"    = t."id"
        LEFT JOIN "ChallengeSdgMapping" m  ON m."indicatorId" = i."id"
        LEFT JOIN "Challenge" c            ON m."challengeId" = c."id"
        LEFT JOIN uc_agg ua                ON ua."challengeId" = m."challengeId"
        LEFT JOIN ind_users iu             ON iu."indicatorId" = i."id"
        GROUP BY i."id", i."indicatorNumber", i."description", t."targetNumber", s."id", s."sdgNumber", s."name", s."color"
      )
      SELECT *,
        CASE
          WHEN total_challenges = 0                        THEN 0
          WHEN total_completions >= total_challenges * 100 THEN 100
          WHEN total_completions >= total_challenges * 50  THEN 75
          WHEN total_completions >= total_challenges * 20  THEN 50
          WHEN total_completions >= total_challenges * 5   THEN 25
          WHEN total_completions > 0                       THEN 10
          ELSE 0
        END AS progress_percentage,
        CASE
          WHEN total_challenges = 0                        THEN 'Unmapped'
          WHEN total_completions >= total_challenges * 50  THEN 'On Track'
          WHEN total_completions >= total_challenges * 20  THEN 'In Progress'
          WHEN total_completions > 0                       THEN 'Started'
          ELSE 'Mapped'
        END AS status
      FROM ind_stats
      WHERE total_challenges > 0
      ORDER BY "sdgNumber", "indicatorNumber"
    `;
    return query(sql);
  },

  // ============================================
  // GROUP D: USER & COMMUNITY INSIGHTS
  // ============================================

  /** D1 - Top user contributions across all 17 SDGs (radar chart data) */
  getTopContributorsBySDG: async (topUsers = 5) => {
    const sql = `
      WITH top_users AS (
        SELECT "id", "username", "name", "sdgPoints"
        FROM "User"
        ORDER BY "sdgPoints" DESC
        LIMIT $1
      ),
      user_sdg_contributions AS (
        SELECT
          u."id", u."username", u."name", u."sdgPoints",
          s."sdgNumber", s."name" AS sdg_name,
          COUNT(*) AS contributions
        FROM top_users u
        JOIN "UserChallenge" uc  ON u."id"          = uc."userId"
        JOIN "ChallengeSdgMapping" csm ON uc."challengeId" = csm."challengeId"
        JOIN "SDG" s             ON csm."sdgId"     = s."id"
        WHERE uc."completed" = true
        GROUP BY u."id", u."username", u."name", u."sdgPoints", s."sdgNumber", s."name"
      )
      SELECT * FROM user_sdg_contributions
      ORDER BY "sdgPoints" DESC, "username", "sdgNumber"
    `;
    return query(sql, [topUsers]);
  },

  /** D2 - Follow network social metrics */
  getFollowNetworkMetrics: async () => {
    const sql = `
      WITH network_stats AS (
        SELECT "followerId" AS user_id, COUNT(*) AS following_count
        FROM "Follow"
        GROUP BY "followerId"
      ),
      follower_stats AS (
        SELECT "followingId" AS user_id, COUNT(*) AS follower_count
        FROM "Follow"
        GROUP BY "followingId"
      ),
      combined_stats AS (
        SELECT
          COALESCE(n.user_id, f.user_id) AS user_id,
          COALESCE(n.following_count, 0)  AS following_count,
          COALESCE(f.follower_count, 0)   AS follower_count
        FROM network_stats n
        FULL OUTER JOIN follower_stats f ON n.user_id = f.user_id
      )
      SELECT
        u."id", u."username", u."name",
        COALESCE(cs.following_count, 0) AS following_count,
        COALESCE(cs.follower_count, 0)  AS follower_count,
        COALESCE(cs.following_count, 0) + COALESCE(cs.follower_count, 0) AS total_connections,
        CASE
          WHEN COALESCE(cs.follower_count, 0) > 0
          THEN ROUND(COALESCE(cs.following_count, 0)::numeric / cs.follower_count, 2)
          ELSE 0
        END AS follow_ratio
      FROM "User" u
      LEFT JOIN combined_stats cs ON u."id" = cs.user_id
      ORDER BY follower_count DESC, following_count DESC
      LIMIT 50
    `;
    return query(sql);
  },

  /** D3 - User retention cohort analysis (signup cohort → activity month) */
  getCohortRetention: async (months = 6) => {
    const sql = `
      WITH user_cohorts AS (
        SELECT "id" AS user_id, DATE_TRUNC('month', "createdAt") AS cohort_month
        FROM "User"
        WHERE "createdAt" >= CURRENT_DATE - make_interval(months => $1::int)
      ),
      cohort_sizes AS (
        SELECT cohort_month, COUNT(*) AS cohort_size
        FROM user_cohorts
        GROUP BY cohort_month
      ),
      cohort_activity AS (
        SELECT
          uc.cohort_month,
          DATE_TRUNC('month', ucr."completedAt")                                            AS activity_month,
          EXTRACT(MONTH FROM AGE(ucr."completedAt", uc.cohort_month))                       AS months_since_signup,
          COUNT(DISTINCT ucr."userId")                                                       AS active_users
        FROM user_cohorts uc
        LEFT JOIN "UserChallenge" ucr ON uc.user_id = ucr."userId" AND ucr."completed" = true
        GROUP BY uc.cohort_month, activity_month, months_since_signup
      )
      SELECT
        ca.cohort_month,
        ca.months_since_signup,
        ca.active_users,
        cs.cohort_size,
        ROUND(ca.active_users * 100.0 / NULLIF(cs.cohort_size, 0), 1) AS retention_rate
      FROM cohort_activity ca
      JOIN cohort_sizes cs ON cs.cohort_month = ca.cohort_month
      WHERE ca.cohort_month IS NOT NULL
      ORDER BY ca.cohort_month DESC, ca.months_since_signup ASC
    `;
    return query(sql, [months]);
  },

  /** D4 - USER vs EXPERT activity comparison */
  getUserTypeComparison: async () => {
    const sql = `
      WITH uc_agg AS (
        SELECT "userId", COUNT(*) AS completions
        FROM "UserChallenge" WHERE "completed" = true
        GROUP BY "userId"
      )
      SELECT
        "userType",
        COUNT(*)                                   AS user_count,
        ROUND(AVG(u."sdgPoints"), 0)               AS avg_points,
        SUM(u."sdgPoints")                         AS total_points,
        ROUND(AVG(COALESCE(ua.completions, 0)), 1) AS avg_completions,
        ROUND(COUNT(*) * 100.0 / SUM(COUNT(*)) OVER (), 1) AS percentage
      FROM "User" u
      LEFT JOIN uc_agg ua ON ua."userId" = u."id"
      GROUP BY "userType"
      ORDER BY user_count DESC
    `;
    return query(sql);
  },

  // ============================================
  // GROUP E: CHALLENGE INSIGHTS
  // ============================================

  /** E1 - Challenge popularity trends over time */
  getChallengePopularityTrends: async (
    challengeIds: string[] | null = null,
    months: number = 6,
  ) => {
    let sql: string, params: unknown[];

    if (challengeIds && challengeIds.length > 0) {
      sql = `
        SELECT
          c."id", c."title", c."challengeNumber",
          DATE_TRUNC('month', uc."joinedAt") AS month,
          COUNT(*) AS new_participants,
          COUNT(*) FILTER (WHERE uc."completed" = true) AS completions
        FROM "Challenge" c
        LEFT JOIN "UserChallenge" uc ON c."id" = uc."challengeId"
        WHERE c."id" = ANY($1)
          AND uc."joinedAt" >= CURRENT_DATE - make_interval(months => $2::int)
        GROUP BY c."id", c."title", c."challengeNumber", month
        ORDER BY c."challengeNumber", month
      `;
      params = [challengeIds, months];
    } else {
      sql = `
        SELECT
          c."id", c."title", c."challengeNumber",
          DATE_TRUNC('month', uc."joinedAt") AS month,
          COUNT(*) AS new_participants,
          COUNT(*) FILTER (WHERE uc."completed" = true) AS completions
        FROM "Challenge" c
        LEFT JOIN "UserChallenge" uc ON c."id" = uc."challengeId"
        WHERE c."isActive" = true
          AND uc."joinedAt" >= CURRENT_DATE - make_interval(months => $1::int)
        GROUP BY c."id", c."title", c."challengeNumber", month
        HAVING COUNT(*) >= 5
        ORDER BY COUNT(*) DESC, c."challengeNumber", month
        LIMIT 10
      `;
      params = [months];
    }

    return query(sql, params);
  },

  /** Completion rates and engagement per difficulty level */
  getChallengeDifficultyDistribution: async () => {
    const sql = `
      SELECT
        c."difficulty",
        COUNT(DISTINCT c."id")  AS challenge_count,
        COUNT(DISTINCT uc."userId") AS unique_users,
        COUNT(uc."id") FILTER (WHERE uc."completed" = true) AS total_completions,
        COUNT(uc."id") AS total_attempts,
        ROUND(
          COUNT(uc."id") FILTER (WHERE uc."completed" = true) * 100.0 / NULLIF(COUNT(uc."id"), 0),
          1
        ) AS completion_rate,
        ROUND(AVG(EXTRACT(EPOCH FROM (uc."completedAt" - uc."joinedAt")) / 3600), 1) AS avg_completion_hours
      FROM "Challenge" c
      LEFT JOIN "UserChallenge" uc ON c."id" = uc."challengeId"
      WHERE c."isActive" = true
      GROUP BY c."difficulty"
      ORDER BY
        CASE c."difficulty"
          WHEN 'VERY_EASY' THEN 1
          WHEN 'EASY'      THEN 2
          WHEN 'MEDIUM'    THEN 3
          WHEN 'HARD'      THEN 4
          WHEN 'VERY_HARD' THEN 5
        END
    `;
    return query(sql);
  },

  // ── GROUP F: GEOGRAPHIC & LOCATION ────────────────────────────────────────
  // NOTE: Location data lives on "UserChallenge"."location" (where a challenge
  // was completed), not on "User" (the User model has no location field).
  // These queries aggregate by completion location, not user registration city.

  /** F1 - Completion impact by location (for choropleth map) */
  getGlobalImpactMapData: async () => {
    const sql = `
      SELECT
        COALESCE(TRIM(uc."location"), 'Unknown') AS location,
        COUNT(DISTINCT uc."userId")              AS user_count,
        COUNT(uc."id")                           AS total_completions,
        COALESCE(SUM(uc."quantity"), 0)          AS total_impact,
        COUNT(DISTINCT csm."sdgId")              AS sdgs_covered,
        ROUND(AVG(u."sdgPoints"), 0)             AS avg_points_per_user
      FROM "UserChallenge" uc
      JOIN "User" u ON u."id" = uc."userId"
      LEFT JOIN "ChallengeSdgMapping" csm ON uc."challengeId" = csm."challengeId"
      WHERE uc."completed" = true
        AND uc."location" IS NOT NULL
        AND TRIM(uc."location") != ''
      GROUP BY location
      ORDER BY total_completions DESC
    `;
    return query(sql);
  },

  /** F2 - Top completion locations by activity */
  getTopLocationsByActivity: async (limit: number = 20) => {
    const sql = `
      SELECT
        COALESCE(TRIM(uc."location"), 'Unknown') AS location,
        COUNT(DISTINCT uc."userId")              AS user_count,
        COUNT(uc."id")                           AS total_completions,
        COALESCE(SUM(uc."quantity"), 0)          AS total_impact,
        ROUND(AVG(u."sdgPoints"), 0)             AS avg_points_per_user
      FROM "UserChallenge" uc
      JOIN "User" u ON u."id" = uc."userId"
      WHERE uc."completed" = true
        AND uc."location" IS NOT NULL
        AND TRIM(uc."location") != ''
      GROUP BY location
      HAVING COUNT(DISTINCT uc."userId") >= 2
      ORDER BY total_completions DESC, user_count DESC
      LIMIT $1
    `;
    return query(sql, [limit]);
  },

  /** F3 - Urban vs Rural completions (classified by location string keywords) */
  getUrbanRuralParticipation: async () => {
    const sql = `
      WITH classified AS (
        SELECT
          uc."userId",
          uc."quantity",
          CASE
            WHEN uc."location" ILIKE '%city%' OR uc."location" ILIKE '%urban%' THEN 'Urban'
            WHEN uc."location" ILIKE '%rural%' OR uc."location" ILIKE '%village%' THEN 'Rural'
            ELSE 'Unknown'
          END AS location_type
        FROM "UserChallenge" uc
        WHERE uc."completed" = true
          AND uc."location" IS NOT NULL
      )
      SELECT
        location_type,
        COUNT(DISTINCT "userId")         AS user_count,
        COUNT(*)                         AS total_completions,
        COALESCE(SUM("quantity"), 0)     AS total_impact,
        ROUND(COUNT(*) * 100.0 / SUM(COUNT(*)) OVER (), 1) AS percentage
      FROM classified
      GROUP BY location_type
      ORDER BY user_count DESC
    `;
    return query(sql);
  },

  /** F5 - SDG completions by location (regional SDG distribution) */
  getRegionalSDGDistribution: async () => {
    const sql = `
      SELECT
        COALESCE(TRIM(uc."location"), 'Unknown') AS region,
        s."sdgNumber",
        s."name"  AS sdg_name,
        s."color" AS sdg_color,
        COUNT(DISTINCT uc."id")     AS completions,
        COUNT(DISTINCT uc."userId") AS unique_users
      FROM "UserChallenge" uc
      JOIN "ChallengeSdgMapping" csm ON uc."challengeId" = csm."challengeId"
      JOIN "SDG" s ON csm."sdgId" = s."id"
      WHERE uc."completed" = true
        AND uc."location" IS NOT NULL
        AND TRIM(uc."location") != ''
      GROUP BY region, s."sdgNumber", s."name", s."color"
      HAVING COUNT(DISTINCT uc."userId") >= 2
      ORDER BY region, completions DESC
    `;
    return query(sql);
  },

  // ============================================
  // GROUP G: GAMIFICATION & ACHIEVEMENTS
  // ============================================

  /** G1 - Distribution of users across sdgPoints bins */
  getPointsDistribution: async () => {
    const sql = `
      WITH user_bins AS (
        SELECT
          CASE
            WHEN "sdgPoints" < 100                                THEN '0-100'
            WHEN "sdgPoints" >= 100  AND "sdgPoints" < 500        THEN '100-500'
            WHEN "sdgPoints" >= 500  AND "sdgPoints" < 1000       THEN '500-1000'
            WHEN "sdgPoints" >= 1000 AND "sdgPoints" < 2500       THEN '1000-2500'
            WHEN "sdgPoints" >= 2500 AND "sdgPoints" < 5000       THEN '2500-5000'
            WHEN "sdgPoints" >= 5000                              THEN '5000+'
          END AS points_bin,
          "sdgPoints"
        FROM "User"
      )
      SELECT
        points_bin,
        COUNT(*) AS user_count,
        ROUND(COUNT(*) * 100.0 / SUM(COUNT(*)) OVER (), 1) AS percentage,
        MIN("sdgPoints") AS min_points,
        MAX("sdgPoints") AS max_points,
        ROUND(AVG("sdgPoints"), 0) AS avg_points
      FROM user_bins
      GROUP BY points_bin
      ORDER BY
        CASE points_bin
          WHEN '0-100'     THEN 1
          WHEN '100-500'   THEN 2
          WHEN '500-1000'  THEN 3
          WHEN '1000-2500' THEN 4
          WHEN '2500-5000' THEN 5
          WHEN '5000+'     THEN 6
        END
    `;
    return query(sql);
  },

  /** G2 - User activity levels by completion frequency */
  getStreakAnalysis: async () => {
    const sql = `
      WITH user_activity AS (
        SELECT
          "userId",
          COUNT(*) FILTER (WHERE "completedAt" >= NOW() - INTERVAL '7 days')  AS weekly_completions,
          COUNT(*) FILTER (WHERE "completedAt" >= NOW() - INTERVAL '30 days') AS monthly_completions,
          MAX("completedAt") AS last_completion,
          EXTRACT(DAY FROM NOW() - MAX("completedAt")) AS days_since_last
        FROM "UserChallenge"
        WHERE "completed" = true
        GROUP BY "userId"
      )
      SELECT
        CASE
          WHEN weekly_completions  >= 5 THEN 'Highly Active (5+ weekly)'
          WHEN weekly_completions  >= 2 THEN 'Active (2-4 weekly)'
          WHEN monthly_completions >= 2 THEN 'Moderate (2+ monthly)'
          WHEN days_since_last    <= 60 THEN 'Occasional (< 2 months)'
          ELSE 'Inactive (> 2 months)'
        END AS activity_level,
        COUNT(*) AS user_count,
        ROUND(AVG(weekly_completions), 1)  AS avg_weekly_completions,
        ROUND(AVG(monthly_completions), 1) AS avg_monthly_completions,
        ROUND(COUNT(*) * 100.0 / SUM(COUNT(*)) OVER (), 1) AS percentage
      FROM user_activity
      GROUP BY activity_level
      ORDER BY
        CASE activity_level
          WHEN 'Highly Active (5+ weekly)'  THEN 1
          WHEN 'Active (2-4 weekly)'         THEN 2
          WHEN 'Moderate (2+ monthly)'       THEN 3
          WHEN 'Occasional (< 2 months)'     THEN 4
          ELSE 5
        END
    `;
    return query(sql);
  },

  /** Comment analytics — daily timeline + top commenters */
  getCommentAnalytics: async (days = 30) => {
    const sql = `
      WITH comment_stats AS (
        SELECT
          DATE_TRUNC('day', c."createdAt") AS period,
          COUNT(*) AS comment_count,
          COUNT(DISTINCT c."userId")   AS unique_commenters,
          COUNT(DISTINCT c."postId")   AS posts_with_comments,
          ROUND(AVG(LENGTH(c."content")), 0) AS avg_comment_length
        FROM "Comment" c
        WHERE c."deletedAt" IS NULL
          AND c."createdAt" >= CURRENT_DATE - make_interval(days => $1::int)
        GROUP BY period
      ),
      top_commenters AS (
        SELECT
          u."id", u."username", u."name",
          COUNT(c."id") AS comment_count
        FROM "User" u
        JOIN "Comment" c ON u."id" = c."userId"
        WHERE c."deletedAt" IS NULL
          AND c."createdAt" >= CURRENT_DATE - make_interval(days => $1::int)
        GROUP BY u."id", u."username", u."name"
        ORDER BY comment_count DESC
        LIMIT 10
      )
      SELECT 'timeline'      AS data_type, json_agg(comment_stats  ORDER BY period) AS data FROM comment_stats
      UNION ALL
      SELECT 'top_commenters',              json_agg(top_commenters ORDER BY comment_count DESC) FROM top_commenters
    `;
    const result = await query(sql, [days]);

    const analytics: Record<string, unknown> = {};
    result.forEach((row) => {
      analytics[row.data_type as string] = row.data;
    });
    return analytics;
  },
};

export default AnalyticsExtended;
