// /** Temporal + Verification + Cross-dimensional + Platform (Sections 6, 7 & 11) */

import { Request, Response } from 'express';
import { query as dbQuery } from '../config/prisma.js';

const e = (error: unknown, msg: string, res: Response) =>
  res.status(500).json({ success: false, message: msg, error: (error as Error).message });

// ── SECTION 6: TEMPORAL ANALYTICS ────────────────────────────────────────────

/** 6.1.1 Platform Growth Trends — GET /api/analytics/temporal/platform-growth */
export const getPlatformGrowthTrends = async (req: Request, res: Response) => {
  try {
    const { months = '12' } = req.query as Record<string, string>;
    const sql = `
      WITH monthly_metrics AS (
        SELECT DATE_TRUNC('month', "createdAt") AS month, 'Users' AS metric_type,
               COUNT(*) AS value, SUM(COUNT(*)) OVER (ORDER BY DATE_TRUNC('month', "createdAt")) AS cumulative_value
        FROM "User" WHERE "createdAt" >= NOW() - make_interval(months => $1::int) GROUP BY DATE_TRUNC('month', "createdAt")
        UNION ALL
        SELECT DATE_TRUNC('month', "joinedAt"), 'Challenge Participations', COUNT(*),
               SUM(COUNT(*)) OVER (ORDER BY DATE_TRUNC('month', "joinedAt"))
        FROM "UserChallenge" WHERE "joinedAt" >= NOW() - make_interval(months => $1::int) GROUP BY DATE_TRUNC('month', "joinedAt")
        UNION ALL
        SELECT DATE_TRUNC('month', "completedAt"), 'Challenge Completions', COUNT(*),
               SUM(COUNT(*)) OVER (ORDER BY DATE_TRUNC('month', "completedAt"))
        FROM "UserChallenge" WHERE "completed" = true AND "completedAt" >= NOW() - make_interval(months => $1::int) GROUP BY DATE_TRUNC('month', "completedAt")
        UNION ALL
        SELECT DATE_TRUNC('month', "createdAt"), 'Posts', COUNT(*),
               SUM(COUNT(*)) OVER (ORDER BY DATE_TRUNC('month', "createdAt"))
        FROM "Post" WHERE "createdAt" >= NOW() - make_interval(months => $1::int) GROUP BY DATE_TRUNC('month', "createdAt")
        UNION ALL
        SELECT DATE_TRUNC('month', "createdAt"), 'Social Interactions', COUNT(*),
               SUM(COUNT(*)) OVER (ORDER BY DATE_TRUNC('month', "createdAt"))
        FROM (SELECT "createdAt" FROM "Like" UNION ALL SELECT "createdAt" FROM "Comment") social
        WHERE "createdAt" >= NOW() - make_interval(months => $1::int) GROUP BY DATE_TRUNC('month', "createdAt")
      )
      SELECT month, metric_type, value AS monthly_count, cumulative_value,
        LAG(value,1) OVER (PARTITION BY metric_type ORDER BY month) AS previous_month_value,
        value - LAG(value,1) OVER (PARTITION BY metric_type ORDER BY month) AS mom_absolute_growth,
        ROUND(100.0::numeric*(value - LAG(value,1) OVER (PARTITION BY metric_type ORDER BY month))/NULLIF(LAG(value,1) OVER (PARTITION BY metric_type ORDER BY month),0),2) AS mom_growth_pct,
        ROUND((AVG(value) OVER (PARTITION BY metric_type ORDER BY month ROWS BETWEEN 2 PRECEDING AND CURRENT ROW))::numeric,2) AS ma_3_month
      FROM monthly_metrics ORDER BY month DESC, metric_type
    `;
    const result = await (dbQuery as (s: string, p?: unknown[]) => Promise<Record<string, any>[]>)(
      sql,
      [parseInt(months)],
    );
    res.json({ success: true, data: result, params: { months } });
  } catch (error: unknown) {
    e(error, 'Error fetching platform growth trends', res);
  }
};

/** 6.2 Activity Heatmap — GET /api/analytics/temporal/activity-heatmap */
export const getActivityHeatmap = async (req: Request, res: Response) => {
  try {
    const sql = `
      WITH all_activity AS (
        SELECT "joinedAt" AS activity_time FROM "UserChallenge"
        UNION ALL SELECT "createdAt" FROM "Post"
        UNION ALL SELECT "createdAt" FROM "Like"
        UNION ALL SELECT "createdAt" FROM "Comment"
      )
      SELECT EXTRACT(DOW FROM activity_time) AS day_of_week,
             TO_CHAR(activity_time, 'Day') AS day_name,
             EXTRACT(HOUR FROM activity_time) AS hour_of_day,
             COUNT(*) AS activity_count,
             ROUND(100.0::numeric*COUNT(*)/SUM(COUNT(*)) OVER(),3) AS pct_of_total
      FROM all_activity WHERE activity_time IS NOT NULL
      GROUP BY day_of_week, day_name, hour_of_day ORDER BY day_of_week, hour_of_day
    `;
    const result = await (dbQuery as (s: string, p?: unknown[]) => Promise<Record<string, any>[]>)(
      sql,
    );
    res.json({ success: true, data: result });
  } catch (error: unknown) {
    e(error, 'Error fetching activity heatmap', res);
  }
};

/** 6.3 Week-over-Week Trends — GET /api/analytics/temporal/wow-trends */
export const getWoWTrends = async (req: Request, res: Response) => {
  try {
    const { weeks = '12' } = req.query as Record<string, string>;
    const sql = `
      WITH uc_weekly AS (
        SELECT DATE_TRUNC('week', uc."joinedAt") AS week,
               COUNT(*) AS participations, COUNT(*) FILTER (WHERE uc."completed") AS completions,
               COUNT(DISTINCT uc."userId") AS active_users
        FROM "UserChallenge" uc WHERE uc."joinedAt" >= NOW() - make_interval(weeks => $1::int)
        GROUP BY DATE_TRUNC('week', uc."joinedAt")
      ),
      posts_weekly AS (SELECT DATE_TRUNC('week', "createdAt") AS week, COUNT(*) AS posts FROM "Post" WHERE "createdAt" >= NOW() - make_interval(weeks => $1::int) GROUP BY DATE_TRUNC('week', "createdAt")),
      likes_weekly AS (SELECT DATE_TRUNC('week', "createdAt") AS week, COUNT(*) AS likes FROM "Like" WHERE "createdAt" >= NOW() - make_interval(weeks => $1::int) GROUP BY DATE_TRUNC('week', "createdAt")),
      weekly AS (
        SELECT u.week, u.participations, u.completions, u.active_users,
               COALESCE(p.posts,0) AS posts, COALESCE(l.likes,0) AS likes
        FROM uc_weekly u LEFT JOIN posts_weekly p ON p.week = u.week LEFT JOIN likes_weekly l ON l.week = u.week
      )
      SELECT week, participations, completions, active_users, posts, likes,
        ROUND((100.0*completions/NULLIF(participations,0))::numeric,2) AS completion_rate,
        LAG(participations) OVER (ORDER BY week) AS prev_participations,
        ROUND(100.0::numeric*(participations-LAG(participations) OVER (ORDER BY week))/NULLIF(LAG(participations) OVER (ORDER BY week),0),2) AS wow_participation_growth,
        LAG(active_users) OVER (ORDER BY week) AS prev_active_users,
        ROUND(100.0::numeric*(active_users-LAG(active_users) OVER (ORDER BY week))/NULLIF(LAG(active_users) OVER (ORDER BY week),0),2) AS wow_user_growth
      FROM weekly ORDER BY week DESC
    `;
    const result = await (dbQuery as (s: string, p?: unknown[]) => Promise<Record<string, any>[]>)(
      sql,
      [parseInt(weeks)],
    );
    res.json({ success: true, data: result, params: { weeks } });
  } catch (error: unknown) {
    e(error, 'Error fetching WoW trends', res);
  }
};

// ── SECTION 7: VERIFICATION & QUALITY ANALYTICS ──────────────────────────────

/** 7.1 Verification Performance — GET /api/analytics/verification/performance */
export const getVerificationPerformance = async (req: Request, res: Response) => {
  try {
    const sql = `
      WITH verification_stats AS (
        SELECT uc."verifiedBy", u."username" AS verifier_username, u."userType",
          COUNT(*) AS total_verifications,
          COUNT(*) FILTER (WHERE uc."completedAt" IS NOT NULL) AS successful_completions,
          AVG(EXTRACT(DAYS FROM uc."verifiedAt" - uc."completedAt")) FILTER (WHERE uc."verifiedAt" IS NOT NULL AND uc."completedAt" IS NOT NULL) AS avg_days_to_verify,
          MIN(uc."verifiedAt") AS first_verification, MAX(uc."verifiedAt") AS latest_verification,
          COUNT(DISTINCT uc."challengeId") AS unique_challenges_verified,
          COUNT(DISTINCT DATE_TRUNC('month', uc."verifiedAt")) AS active_months
        FROM "UserChallenge" uc JOIN "User" u ON uc."verifiedBy" = u."id"
        WHERE uc."verifiedAt" IS NOT NULL GROUP BY uc."verifiedBy", u."username", u."userType"
      )
      SELECT *, ROUND(total_verifications::numeric/NULLIF(active_months,0),1) AS avg_verifications_per_month
      FROM verification_stats ORDER BY total_verifications DESC
    `;
    const result = await (dbQuery as (s: string, p?: unknown[]) => Promise<Record<string, any>[]>)(
      sql,
    );
    const totals = await (dbQuery as (s: string, p?: unknown[]) => Promise<Record<string, any>[]>)(`
      SELECT COUNT(*) AS total_completed,
             COUNT(*) FILTER (WHERE "verifiedAt" IS NOT NULL) AS total_verified,
             ROUND(100.0::numeric*COUNT(*) FILTER (WHERE "verifiedAt" IS NOT NULL)/NULLIF(COUNT(*) FILTER (WHERE "completed" = true),0),2) AS overall_verification_rate,
             ROUND(AVG(EXTRACT(DAYS FROM "verifiedAt" - "completedAt")) FILTER (WHERE "verifiedAt" IS NOT NULL AND "completedAt" IS NOT NULL)::numeric,1) AS avg_days_to_verify
      FROM "UserChallenge" WHERE "completed" = true
    `);
    res.json({ success: true, data: result, summary: totals[0] });
  } catch (error: unknown) {
    e(error, 'Error fetching verification performance', res);
  }
};

/** 7.2 Data Quality Metrics — GET /api/analytics/verification/data-quality */
export const getDataQualityMetrics = async (req: Request, res: Response) => {
  try {
    const sql = `
      SELECT 'UserChallenge' AS table_name, COUNT(*) AS total_rows,
        COUNT(*) FILTER (WHERE "completed" = true) AS completed_rows,
        COUNT(*) FILTER (WHERE "completed" = true AND "completedAt" IS NULL) AS missing_completed_at,
        COUNT(*) FILTER (WHERE "completed" = true AND "verifiedAt" IS NULL) AS unverified_completions,
        COUNT(*) FILTER (WHERE "location" IS NOT NULL) AS has_location,
        COUNT(*) FILTER (WHERE "impactDescription" IS NOT NULL AND "impactDescription" != '') AS has_impact_description,
        COUNT(*) FILTER (WHERE "quantity" IS NOT NULL) AS has_quantity,
        ROUND(100.0::numeric*COUNT(*) FILTER (WHERE "location" IS NOT NULL)/NULLIF(COUNT(*),0),2) AS location_completeness_pct,
        ROUND(100.0::numeric*COUNT(*) FILTER (WHERE "impactDescription" IS NOT NULL)/NULLIF(COUNT(*),0),2) AS description_completeness_pct
      FROM "UserChallenge"
      UNION ALL
      SELECT 'Post', COUNT(*), COUNT(*) FILTER (WHERE "visibility" = 'PUBLIC'::"PostVisibility"), 0, 0, 0,
        COUNT(*) FILTER (WHERE "caption" IS NOT NULL AND "caption" != ''), 0, 0,
        ROUND(100.0::numeric*COUNT(*) FILTER (WHERE "caption" IS NOT NULL AND "caption" != '')/NULLIF(COUNT(*),0),2)
      FROM "Post"
    `;
    const result = await (dbQuery as (s: string, p?: unknown[]) => Promise<Record<string, any>[]>)(
      sql,
    );
    res.json({ success: true, data: result });
  } catch (error: unknown) {
    e(error, 'Error fetching data quality metrics', res);
  }
};

// ── SECTION 11: CROSS-DIMENSIONAL ANALYTICS ──────────────────────────────────

/** 11.1 User-Challenge-SDG Affinity Matrix — GET /api/analytics/cross/affinity-matrix */
export const getAffinityMatrix = async (req: Request, res: Response) => {
  try {
    const sql = `
      SELECT u."id" AS user_id, u."username",
        s."sdgNumber", s."name" AS sdg_name, s."color" AS sdg_color,
        COUNT(DISTINCT uc."id") AS challenges_joined,
        COUNT(DISTINCT CASE WHEN uc."completed" THEN uc."id" END) AS challenges_completed,
        ROUND(100.0::numeric*COUNT(DISTINCT CASE WHEN uc."completed" THEN uc."id" END)/NULLIF(COUNT(DISTINCT uc."id"),0),2) AS completion_rate,
        SUM(CASE WHEN uc."completed" THEN c."points" ELSE 0 END) AS points_earned,
        ROUND((COUNT(DISTINCT uc."id")*10 + COUNT(DISTINCT CASE WHEN uc."completed" THEN uc."id" END)*20)::numeric,0) AS affinity_score
      FROM "User" u
      JOIN "UserChallenge" uc ON u."id" = uc."userId"
      JOIN "Challenge" c ON uc."challengeId" = c."id"
      JOIN "ChallengeSdgMapping" csm ON c."id" = csm."challengeId"
      JOIN "SDG" s ON csm."sdgId" = s."id"
      WHERE u."deletedAt" IS NULL
      GROUP BY u."id", u."username", s."sdgNumber", s."name", s."color"
      HAVING COUNT(DISTINCT uc."id") >= 1
      ORDER BY u."username", affinity_score DESC
    `;
    const result = await (dbQuery as (s: string, p?: unknown[]) => Promise<Record<string, any>[]>)(
      sql,
    );
    res.json({ success: true, data: result });
  } catch (error: unknown) {
    e(error, 'Error fetching affinity matrix', res);
  }
};

/** 11.3 Success Factor Correlations — GET /api/analytics/cross/success-correlations */
export const getSuccessCorrelations = async (req: Request, res: Response) => {
  try {
    const sql = `
      WITH user_factors AS (
        SELECT u."id", u."username",
          COUNT(DISTINCT uc."id") FILTER (WHERE uc."completed" = true) AS challenges_completed,
          ROUND(100.0::numeric*COUNT(DISTINCT uc."id") FILTER (WHERE uc."completed" = true)/NULLIF(COUNT(DISTINCT uc."id"),0),2) AS completion_rate,
          CASE WHEN u."updatedAt" >= NOW() - INTERVAL '30 days' THEN 1 ELSE 0 END AS is_retained,
          COUNT(DISTINCT p."id") AS posts_created, COUNT(DISTINCT l."id") AS likes_given,
          COUNT(DISTINCT cm."id") AS comments_made, COUNT(DISTINCT f1."id") AS followers,
          COUNT(DISTINCT DATE_TRUNC('day', uc."joinedAt")) AS days_active,
          COUNT(DISTINCT csm."sdgId") AS unique_sdgs_attempted,
          COUNT(DISTINCT c."difficulty") AS difficulty_variety,
          COUNT(DISTINCT uc."id") FILTER (WHERE uc."joinedAt" <= u."createdAt" + INTERVAL '7 days') AS early_challenges,
          COUNT(DISTINCT p."id") FILTER (WHERE p."createdAt" <= u."createdAt" + INTERVAL '7 days') AS early_posts
        FROM "User" u
        LEFT JOIN "UserChallenge" uc ON u."id" = uc."userId"
        LEFT JOIN "Challenge" c ON uc."challengeId" = c."id"
        LEFT JOIN "ChallengeSdgMapping" csm ON c."id" = csm."challengeId"
        LEFT JOIN "Post" p ON u."id" = p."userId"
        LEFT JOIN "Like" l ON u."id" = l."userId"
        LEFT JOIN "Comment" cm ON u."id" = cm."userId"
        LEFT JOIN "Follow" f1 ON u."id" = f1."followingId"
        WHERE u."deletedAt" IS NULL AND EXTRACT(DAYS FROM NOW() - u."createdAt") >= 30
        GROUP BY u."id", u."username", u."createdAt", u."updatedAt"
      )
      SELECT
        ROUND(CORR(posts_created,       completion_rate)::numeric, 3) AS posts_vs_completion,
        ROUND(CORR(likes_given,         completion_rate)::numeric, 3) AS likes_vs_completion,
        ROUND(CORR(comments_made,       completion_rate)::numeric, 3) AS comments_vs_completion,
        ROUND(CORR(followers,           completion_rate)::numeric, 3) AS followers_vs_completion,
        ROUND(CORR(days_active,         completion_rate)::numeric, 3) AS days_active_vs_completion,
        ROUND(CORR(unique_sdgs_attempted, completion_rate)::numeric, 3) AS sdg_diversity_vs_completion,
        ROUND(CORR(difficulty_variety,  completion_rate)::numeric, 3) AS difficulty_variety_vs_completion,
        ROUND(CORR(early_challenges,    is_retained)::numeric, 3) AS early_challenges_vs_retention,
        ROUND(CORR(early_posts,         is_retained)::numeric, 3) AS early_posts_vs_retention,
        COUNT(*) AS users_analyzed
      FROM user_factors
    `;
    const result = await (dbQuery as (s: string, p?: unknown[]) => Promise<Record<string, any>[]>)(
      sql,
    );
    res.json({ success: true, data: result[0] });
  } catch (error: unknown) {
    e(error, 'Error fetching success correlations', res);
  }
};

/** Platform-Wide Summary — GET /api/analytics/platform/summary */
export const getPlatformSummary = async (req: Request, res: Response) => {
  try {
    const [users, challenges, social, badges, research, userTypes, sdgContribs] = await Promise.all(
      [
        dbQuery(`SELECT
          COUNT(*)::int                                                             AS total_users,
          COALESCE(SUM("sdgPoints"), 0)::int                                       AS total_sdg_points,
          ROUND(COALESCE(AVG("sdgPoints"), 0)::numeric, 2)                         AS avg_sdg_points
          FROM "User" WHERE "deletedAt" IS NULL`),

        dbQuery(`SELECT
          (SELECT COUNT(*) FROM "UserChallenge" WHERE "completed" = true)::int     AS total_completions,
          COUNT(*)::int                                                             AS total_challenges,
          COUNT(*) FILTER (WHERE "isActive" = true)::int                          AS active_challenges
          FROM "Challenge"`),

        dbQuery(`SELECT
          (SELECT COUNT(*) FROM "Post" WHERE "visibility" = 'PUBLIC'::"PostVisibility")::int AS total_posts,
          (SELECT COUNT(*) FROM "Like")::int                                       AS total_likes,
          (SELECT COUNT(*) FROM "Comment")::int                                    AS total_comments`),

        dbQuery(`SELECT COUNT(*)::int AS badges_awarded FROM "UserBadge"`),

        dbQuery(
          `SELECT COUNT(*)::int AS research_papers FROM "ResearchPaper" WHERE status = 'PUBLISHED'::"ResearchStatus"`,
        ),

        // User type breakdown for doughnut chart
        dbQuery(`SELECT "userType" AS user_type, COUNT(*)::int AS count
          FROM "User" WHERE "deletedAt" IS NULL
          GROUP BY "userType" ORDER BY count DESC`),

        // SDG contribution totals for bar chart
        dbQuery(`SELECT s."sdgNumber"::int AS sdg_number, s."name", s."color",
          COUNT(DISTINCT uc."id")::int     AS total_contributions
          FROM "SDG" s
          LEFT JOIN "ChallengeSdgMapping" csm ON csm."sdgId" = s."id" AND csm."isPrimary" = true
          LEFT JOIN "UserChallenge" uc ON uc."challengeId" = csm."challengeId" AND uc."completed" = true
          GROUP BY s."sdgNumber", s."name", s."color"
          ORDER BY s."sdgNumber"`),
      ],
    );

    const u = users[0] as Record<string, unknown>;
    const c = challenges[0] as Record<string, unknown>;
    const soc = social[0] as Record<string, unknown>;
    const b = badges[0] as Record<string, unknown>;
    const r = research[0] as Record<string, unknown>;

    // Build userTypeCounts object: { USER: 80, EXPERT: 10, ... }
    const userTypeCounts: Record<string, number> = {};
    for (const row of userTypes as { user_type: string; count: number }[]) {
      userTypeCounts[row.user_type] = Number(row.count);
    }

    // Build sdgContributions array for bar chart
    const sdgContributions = (
      sdgContribs as {
        sdg_number: number;
        name: string;
        color: string;
        total_contributions: number;
      }[]
    ).map((s) => ({
      sdgNumber: Number(s.sdg_number),
      name: s.name,
      color: s.color,
      totalContributions: Number(s.total_contributions),
    }));

    res.json({
      success: true,
      data: {
        // Flat camelCase fields the PlatformSummary view expects
        totalUsers: Number(u.total_users ?? 0),
        totalCompletions: Number(c.total_completions ?? 0),
        totalPosts: Number(soc.total_posts ?? 0),
        totalSdgPoints: Number(u.total_sdg_points ?? 0),
        badgesAwarded: Number(b.badges_awarded ?? 0),
        researchPapers: Number(r.research_papers ?? 0),
        totalChallenges: Number(c.total_challenges ?? 0),
        activeChallenges: Number(c.active_challenges ?? 0),
        totalLikes: Number(soc.total_likes ?? 0),
        totalComments: Number(soc.total_comments ?? 0),
        avgSdgPoints: Number(u.avg_sdg_points ?? 0),
        userTypeCounts,
        sdgContributions,
        generatedAt: new Date().toISOString(),
      },
    });
  } catch (error: unknown) {
    e(error, 'Error fetching platform summary', res);
  }
};
