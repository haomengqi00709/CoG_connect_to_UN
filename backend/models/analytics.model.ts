/**
 * Analytics Model (Core) — $queryRaw tagged templates
 * Dashboard summary, leaderboard, SDG stats, challenge performance,
 * timeline data, and recent-activity queries.
 * @author Nishitha Thatha Anil
 *
 * All SQL updated for new schema:
 *   Tables: PascalCase + quoted  → "User", "Challenge", "UserChallenge", …
 *   Columns: camelCase + quoted  → "userId", "sdgPoints", "completedAt", …
 *   $queryRaw tagged templates prevent SQL injection at the template level.
 */

import { prisma } from '../config/prisma.js';
import { Prisma } from '@prisma/client';

// ── Leaderboard row type (from vw_user_leaderboard) ───────────────────────────
interface LeaderboardRow {
  id: string;
  username: string;
  name: string | null;
  avatarUrl: string | null;
  total_points: number;
  total_completions: number;
  total_impact: number;
  unique_challenges_completed: number;
  sdgs_contributed_to: number;
  total_posts: number;
  follower_count: number;
  following_count: number;
  last_completion_date: Date | null;
  joined_date: Date;
  rank?: number;
}

interface SdgSummaryRow {
  id: string;
  sdgNumber: number;
  name: string;
  description: string;
  color: string;
  total_challenges: number;
  total_completions: number;
  total_impact: number;
  total_posts: number;
}

interface ChallengePerformanceRow {
  id: string;
  challengeNumber: number;
  challengeCode: string | null;
  title: string;
  difficulty: string | null;
  points: number;
  sdg_name: string | null;
  has_sdg_mapping: boolean;
  completion_count: number;
  total_impact: number;
  impactUnit: string | null;
  last_completed: Date | null;
  verified_count: number;
  blockchain_confirmed_count: number;
  isActive: boolean;
}

interface TimelineRow {
  time_period: Date;
  completion_count: number;
  total_impact: number;
}

// =============================================================================

const Analytics = {
  // ── USER LEADERBOARD ────────────────────────────────────────────────────────

  getUserLeaderboard: async (pagination: { limit?: number; offset?: number } = {}) => {
    const { limit = 50, offset = 0 } = pagination;
    return prisma.$queryRaw<LeaderboardRow[]>`
      SELECT * FROM vw_user_leaderboard
      ORDER BY total_points DESC, total_completions DESC
      LIMIT ${limit} OFFSET ${offset}
    `;
  },

  /** Rank is computed against the indexed "sdgPoints" column — O(log n). */
  getUserRank: async (userId: string) => {
    const rows = await prisma.$queryRaw<LeaderboardRow[]>`
      SELECT v.*,
        (SELECT COUNT(*) + 1
         FROM "User"
         WHERE "deletedAt" IS NULL AND "sdgPoints" > v.total_points) AS rank
      FROM vw_user_leaderboard v
      WHERE v.id = ${userId}
    `;
    return rows[0] ?? null;
  },

  // ── SDG STATISTICS ──────────────────────────────────────────────────────────

  getSDGSummary: async () =>
    prisma.$queryRaw<SdgSummaryRow[]>`
      SELECT * FROM vw_sdg_summary ORDER BY "sdgNumber"
    `,

  getTopSDGs: async (limit: number = 10) =>
    prisma.$queryRaw<SdgSummaryRow[]>`
      SELECT * FROM vw_sdg_summary
      ORDER BY total_completions DESC, total_challenges DESC
      LIMIT ${limit}
    `,

  getSDGStats: async (sdgId: string) => {
    const rows = await prisma.$queryRaw<SdgSummaryRow[]>`
      SELECT * FROM vw_sdg_summary WHERE id = ${sdgId}
    `;
    return rows[0] ?? null;
  },

  // ── CHALLENGE PERFORMANCE ───────────────────────────────────────────────────

  getChallengePerformance: async (pagination: { limit?: number; offset?: number } = {}) => {
    const { limit = 50, offset = 0 } = pagination;
    return prisma.$queryRaw<ChallengePerformanceRow[]>`
      SELECT * FROM vw_challenge_performance
      WHERE "isActive" = true
      ORDER BY completion_count DESC, total_impact DESC
      LIMIT ${limit} OFFSET ${offset}
    `;
  },

  getTopChallenges: async (limit: number = 10) =>
    prisma.$queryRaw<ChallengePerformanceRow[]>`
      SELECT * FROM vw_challenge_performance
      WHERE "isActive" = true
      ORDER BY completion_count DESC
      LIMIT ${limit}
    `,

  getChallengeStats: async (challengeId: string) => {
    const rows = await prisma.$queryRaw<ChallengePerformanceRow[]>`
      SELECT * FROM vw_challenge_performance WHERE id = ${challengeId}
    `;
    return rows[0] ?? null;
  },

  // ── CHALLENGE MULTI-SDG ─────────────────────────────────────────────────────

  getChallengesWithSDGs: async (filters: Record<string, unknown> = {}) => {
    const isActive = filters.is_active !== undefined ? filters.is_active : true;
    return prisma.$queryRaw<Record<string, unknown>[]>`
      SELECT * FROM vw_challenge_multi_sdg
      WHERE "isActive" = ${isActive}
      ORDER BY "challengeNumber"
    `;
  },

  getChallengeWithSDGs: async (challengeId: string) => {
    const rows = await prisma.$queryRaw<Record<string, unknown>[]>`
      SELECT * FROM vw_challenge_multi_sdg WHERE challenge_id = ${challengeId}
    `;
    return rows[0] ?? null;
  },

  // ── DASHBOARD SUMMARY ───────────────────────────────────────────────────────

  /** Consolidates four UserChallenge scans into one CTE (~600–800ms). */
  getDashboardSummary: async () => {
    const rows = await prisma.$queryRawUnsafe<Record<string, unknown>[]>(`
      WITH uc_stats AS (
        SELECT
          COUNT(CASE WHEN "completed" = true THEN 1 END)::int                                     AS total_completions,
          COUNT(DISTINCT CASE WHEN "completed" = true THEN "challengeId" END)::int                AS active_challenges,
          ROUND(COALESCE(SUM(CASE WHEN "completed" = true THEN "quantity" END), 0)::numeric, 2)   AS total_impact,
          COUNT(CASE WHEN "completedAt" >= NOW() - INTERVAL '7 days' THEN 1 END)::int             AS completions_last_7_days,
          COUNT(CASE WHEN "completedAt" >= NOW() - INTERVAL '30 days' THEN 1 END)::int            AS completions_last_30_days
        FROM "UserChallenge"
      )
      SELECT
        (SELECT COUNT(*) FROM "SDG")::int                                   AS total_sdgs,
        (SELECT COUNT(*) FROM "Challenge" WHERE "isActive" = true)::int     AS total_challenges,
        uc.total_completions,
        uc.active_challenges,
        uc.total_impact,
        uc.completions_last_7_days,
        uc.completions_last_30_days,
        (SELECT COUNT(*) FROM "User")::int                                  AS total_users,
        (SELECT COUNT(DISTINCT "userId") FROM (
          SELECT "userId" FROM "Post"          WHERE "createdAt"   >= NOW() - INTERVAL '30 days'
          UNION
          SELECT "userId" FROM "UserChallenge" WHERE "completedAt" >= NOW() - INTERVAL '30 days' AND "completed" = true
          UNION
          SELECT "userId" FROM "Like"          WHERE "createdAt"   >= NOW() - INTERVAL '30 days'
          UNION
          SELECT "userId" FROM "Comment"       WHERE "createdAt"   >= NOW() - INTERVAL '30 days' AND "deletedAt" IS NULL
        ) active_sub)::int                                                  AS total_active_users,
        (SELECT COUNT(*) FROM "Post")::int                                  AS total_posts,
        (SELECT COUNT(*) FROM "Follow")::int                                AS total_follows,
        (SELECT COUNT(*) FROM "Like")::int                                  AS total_likes,
        (SELECT COUNT(*) FROM "Comment" WHERE "deletedAt" IS NULL)::int     AS total_comments
      FROM uc_stats uc
    `);
    return rows[0] ?? null;
  },

  /** Refresh both materialized views (CONCURRENTLY — non-blocking). */
  refreshMaterializedViews: async () => {
    await prisma.$executeRaw`REFRESH MATERIALIZED VIEW CONCURRENTLY vw_user_leaderboard`;
    await prisma.$executeRaw`REFRESH MATERIALIZED VIEW CONCURRENTLY vw_sdg_summary`;
  },

  // ── TIMELINE DATA ───────────────────────────────────────────────────────────

  getCompletionsTimeline: async (
    interval: string = 'day',
    limit: number = 30,
    startDate: string | null = null,
    endDate: string | null = null,
  ) => {
    if (startDate && endDate) {
      return prisma.$queryRaw<TimelineRow[]>`
        SELECT
          DATE_TRUNC(${interval}, "completedAt")            AS time_period,
          COUNT(*)::int                                      AS completion_count,
          ROUND(COALESCE(SUM("quantity"), 0)::numeric, 2)   AS total_impact
        FROM "UserChallenge"
        WHERE "completed" = true
          AND "completedAt" >= ${new Date(startDate)}
          AND "completedAt" <= ${new Date(endDate)}
        GROUP BY time_period
        ORDER BY time_period ASC
      `;
    }
    const rows = await prisma.$queryRaw<TimelineRow[]>`
      SELECT
        DATE_TRUNC(${interval}, "completedAt")            AS time_period,
        COUNT(*)::int                                      AS completion_count,
        ROUND(COALESCE(SUM("quantity"), 0)::numeric, 2)   AS total_impact
      FROM "UserChallenge"
      WHERE "completed" = true
      GROUP BY time_period
      ORDER BY time_period DESC
      LIMIT ${limit}
    `;
    return [...rows].reverse();
  },

  getUserActivityTimeline: async (
    userId: string,
    interval: string = 'week',
    limit: number = 12,
  ) => {
    const rows = await prisma.$queryRaw<TimelineRow[]>`
      SELECT
        DATE_TRUNC(${interval}, "completedAt")            AS time_period,
        COUNT(*)::int                                      AS completion_count,
        ROUND(COALESCE(SUM("quantity"), 0)::numeric, 2)   AS total_impact
      FROM "UserChallenge"
      WHERE "completed" = true AND "userId" = ${userId}
      GROUP BY time_period
      ORDER BY time_period DESC
      LIMIT ${limit}
    `;
    return [...rows].reverse();
  },

  /** SDG distribution — pre-aggregated to avoid JOIN fan-out. */
  getSDGDistribution: async () =>
    prisma.$queryRaw<
      {
        id: string;
        sdgNumber: number;
        name: string;
        color: string;
        completion_count: number;
        total_impact: number;
      }[]
    >`
      WITH challenge_completions AS (
        SELECT "challengeId",
               COUNT(*)::int                       AS completion_count,
               ROUND(COALESCE(SUM("quantity"), 0)::numeric, 2) AS total_impact
        FROM "UserChallenge"
        WHERE "completed" = true
        GROUP BY "challengeId"
      )
      SELECT
        s."id", s."sdgNumber", s."name", s."color",
        COALESCE(SUM(cc.completion_count), 0)::int          AS completion_count,
        ROUND(COALESCE(SUM(cc.total_impact), 0)::numeric, 2) AS total_impact
      FROM "SDG" s
      LEFT JOIN "ChallengeSdgMapping" m  ON m."sdgId"       = s."id" AND m."isPrimary" = true
      LEFT JOIN challenge_completions  cc ON cc."challengeId" = m."challengeId"
      GROUP BY s."id", s."sdgNumber", s."name", s."color"
      ORDER BY completion_count DESC
    `,

  // ── RECENT ACTIVITY ─────────────────────────────────────────────────────────

  getRecentCompletions: async (limit: number = 20) =>
    prisma.$queryRaw<
      {
        id: string;
        completedAt: Date;
        userId: string;
        challengeId: string;
        username: string;
        user_name: string | null;
        user_avatar: string | null;
        challenge_title: string;
        challengeNumber: number;
        difficulty: string | null;
        impactUnit: string | null;
      }[]
    >`
      SELECT
        uc."id", uc."completedAt", uc."userId", uc."challengeId",
        u."username", u."name" AS user_name, u."avatarUrl" AS user_avatar,
        c."title" AS challenge_title, c."challengeNumber", c."difficulty", c."impactUnit"
      FROM "UserChallenge" uc
      JOIN "User"      u ON u."id" = uc."userId"
      JOIN "Challenge" c ON c."id" = uc."challengeId"
      WHERE uc."completed" = true
      ORDER BY uc."completedAt" DESC
      LIMIT ${limit}
    `,

  getRecentUsers: async (limit: number = 10) =>
    prisma.$queryRaw<
      {
        id: string;
        username: string;
        name: string | null;
        avatarUrl: string | null;
        sdgPoints: number;
        createdAt: Date;
      }[]
    >`
      SELECT "id", "username", "name", "avatarUrl", "sdgPoints", "createdAt"
      FROM "User"
      ORDER BY "createdAt" DESC
      LIMIT ${limit}
    `,

  // ── USER PERCENTILE ─────────────────────────────────────────────────────────

  getUserPercentileRankings: async () =>
    prisma.$queryRawUnsafe<
      {
        id: string;
        username: string;
        sdgPoints: number;
        completions: bigint;
        percentile: number;
      }[]
    >(`
      SELECT
        u."id", u."username", u."sdgPoints",
        COUNT(CASE WHEN uc."completed" = true THEN uc."id" END) AS completions,
        ROUND(
          100.0 * PERCENT_RANK() OVER (ORDER BY u."sdgPoints" ASC),
          1
        ) AS percentile
      FROM "User" u
      LEFT JOIN "UserChallenge" uc ON uc."userId" = u."id"
      WHERE u."deletedAt" IS NULL
      GROUP BY u."id", u."username", u."sdgPoints"
      ORDER BY u."sdgPoints" DESC
    `),
};

export default Analytics;
