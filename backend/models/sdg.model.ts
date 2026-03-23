/**
 * SDG Model — hybrid ORM + $queryRaw
 * @author Nishitha Thatha Anil
 *
 * ⚠️ BREAKING CHANGE (ORM migration):
 *   ORM methods return camelCase: sdgNumber, createdAt, updatedAt.
 *   View-backed methods ($queryRaw) return mixed: sdgNumber (DB col) +
 *   total_challenges, total_completions etc. (view aliases, snake_case).
 */

import { prisma } from '../config/prisma.js';
import { Prisma } from '@prisma/client';

// ── View row types ────────────────────────────────────────────────────────────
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

// =============================================================================

const SDG = {
  /** All 17 SDGs with summary stats — uses vw_sdg_summary. */
  findAll: async () =>
    prisma.$queryRaw<SdgSummaryRow[]>`
      SELECT * FROM vw_sdg_summary ORDER BY "sdgNumber"
    `,

  /** SDG by primary key — raw table row (no stats). */
  findById: async (id: string) => prisma.sDG.findUnique({ where: { id } }),

  /** SDG with stats from vw_sdg_summary. */
  findByIdWithStats: async (id: string) => {
    const rows = await prisma.$queryRaw<SdgSummaryRow[]>`
      SELECT * FROM vw_sdg_summary WHERE id = ${id}
    `;
    return rows[0] ?? null;
  },

  /** SDG with stats + targets + indicators. */
  findByIdWithDetails: async (id: string) => {
    const sdg = await SDG.findByIdWithStats(id);
    if (!sdg) return null;
    const [targets, indicators] = await Promise.all([SDG.getTargets(id), SDG.getIndicators(id)]);
    return { ...sdg, targets, indicators };
  },

  /** Targets for an SDG, ordered by targetNumber. */
  getTargets: async (sdgId: string) =>
    prisma.target.findMany({
      where: { sdgId },
      orderBy: { targetNumber: 'asc' },
    }),

  /** Indicators for an SDG, ordered by indicatorNumber. */
  getIndicators: async (sdgId: string) =>
    prisma.indicator.findMany({
      where: { sdgId },
      orderBy: { indicatorNumber: 'asc' },
    }),

  /** Challenges for an SDG (primary mappings) with completion stats. $queryRaw */
  getChallenges: async (sdgId: string) =>
    prisma.$queryRawUnsafe<Record<string, unknown>[]>(
      `
      SELECT c.*, m."challengeCode", m."isPrimary",
             COUNT(CASE WHEN uc."completed" = true THEN uc."id" END) AS completion_count,
             SUM(CASE WHEN uc."completed" = true THEN uc."quantity" END) AS total_impact
      FROM "ChallengeSdgMapping" m
      JOIN "Challenge" c ON c."id" = m."challengeId"
      LEFT JOIN "UserChallenge" uc ON uc."challengeId" = c."id" AND uc."completed" = true
      WHERE m."sdgId" = $1 AND m."isPrimary" = true AND c."isActive" = true
      GROUP BY c."id", m."challengeCode", m."isPrimary"
      ORDER BY completion_count DESC
    `,
      sdgId,
    ),

  /** All challenges for an SDG including secondary mappings. $queryRaw */
  getAllChallenges: async (sdgId: string) =>
    prisma.$queryRawUnsafe<Record<string, unknown>[]>(
      `
      SELECT c.*, m."challengeCode", m."isPrimary",
             COUNT(CASE WHEN uc."completed" = true THEN uc."id" END) AS completion_count,
             SUM(CASE WHEN uc."completed" = true THEN uc."quantity" END) AS total_impact
      FROM "ChallengeSdgMapping" m
      JOIN "Challenge" c ON c."id" = m."challengeId"
      LEFT JOIN "UserChallenge" uc ON uc."challengeId" = c."id" AND uc."completed" = true
      WHERE m."sdgId" = $1 AND c."isActive" = true
      GROUP BY c."id", m."challengeCode", m."isPrimary"
      ORDER BY m."isPrimary" DESC, completion_count DESC
    `,
      sdgId,
    ),

  /** Completed user challenges for an SDG (primary only). $queryRaw */
  getCompletions: async (sdgId: string, pagination: { limit?: number; offset?: number } = {}) => {
    const { limit = 100, offset = 0 } = pagination;
    return prisma.$queryRaw<Record<string, unknown>[]>`
      SELECT uc.*, u."username", u."name" AS user_name, u."avatarUrl" AS user_avatar,
             c."title" AS challenge_title, c."challengeNumber", c."impactUnit", m."challengeCode"
      FROM "UserChallenge" uc
      JOIN "User" u ON u."id" = uc."userId"
      JOIN "Challenge" c ON c."id" = uc."challengeId"
      JOIN "ChallengeSdgMapping" m ON m."challengeId" = c."id" AND m."isPrimary" = true
      WHERE m."sdgId" = ${sdgId} AND uc."completed" = true
      ORDER BY uc."completedAt" DESC
      LIMIT ${limit} OFFSET ${offset}
    `;
  },

  /** Time-series completion stats. $queryRaw */
  getStatsByPeriod: async (sdgId: string, interval: string = 'month', limit: number = 12) => {
    const rows = await prisma.$queryRaw<Record<string, unknown>[]>`
      SELECT DATE_TRUNC(${interval}, uc."completedAt") AS time_period,
             COUNT(uc."id")               AS completion_count,
             SUM(uc."quantity")           AS total_impact,
             COUNT(DISTINCT uc."userId")  AS unique_users
      FROM "UserChallenge" uc
      JOIN "ChallengeSdgMapping" m ON m."challengeId" = uc."challengeId" AND m."isPrimary" = true
      WHERE m."sdgId" = ${sdgId} AND uc."completed" = true
      GROUP BY time_period
      ORDER BY time_period DESC
      LIMIT ${limit}
    `;
    return [...rows].reverse();
  },

  /** Target progress (completions per target). $queryRaw */
  getTargetProgress: async (sdgId: string) =>
    prisma.$queryRawUnsafe<Record<string, unknown>[]>(
      `
      SELECT t."id" AS target_id, t."targetNumber", t."description" AS target_description,
             COUNT(DISTINCT m."challengeId")                                         AS challenge_count,
             COUNT(DISTINCT CASE WHEN uc."completed" = true THEN uc."id" END)        AS completion_count,
             COALESCE(SUM(CASE WHEN uc."completed" = true THEN uc."quantity" END), 0) AS total_impact,
             COUNT(DISTINCT CASE WHEN uc."completed" = true THEN uc."userId" END)    AS unique_users
      FROM "Target" t
      LEFT JOIN "ChallengeSdgMapping" m ON m."targetId" = t."id"
      LEFT JOIN "UserChallenge" uc ON uc."challengeId" = m."challengeId"
      WHERE t."sdgId" = $1
      GROUP BY t."id", t."targetNumber", t."description"
      ORDER BY t."targetNumber"
    `,
      sdgId,
    ),

  /** Indicator progress. $queryRaw */
  getIndicatorProgress: async (sdgId: string) =>
    prisma.$queryRawUnsafe<Record<string, unknown>[]>(
      `
      SELECT i."id" AS indicator_id, i."indicatorNumber", i."description" AS indicator_description,
             i."measurementUnit",
             COUNT(DISTINCT m."challengeId")                                         AS challenge_count,
             COUNT(DISTINCT CASE WHEN uc."completed" = true THEN uc."id" END)        AS completion_count,
             COALESCE(SUM(CASE WHEN uc."completed" = true THEN uc."quantity" END), 0) AS total_impact
      FROM "Indicator" i
      LEFT JOIN "ChallengeSdgMapping" m ON m."indicatorId" = i."id"
      LEFT JOIN "UserChallenge" uc ON uc."challengeId" = m."challengeId"
      WHERE i."sdgId" = $1
      GROUP BY i."id", i."indicatorNumber", i."description", i."measurementUnit"
      ORDER BY i."indicatorNumber"
    `,
      sdgId,
    ),

  /** Top contributors for an SDG. $queryRaw */
  getTopContributors: async (sdgId: string, limit: number = 10) =>
    prisma.$queryRawUnsafe<Record<string, unknown>[]>(
      `
      SELECT u."id", u."username", u."name", u."avatarUrl",
             COUNT(CASE WHEN uc."completed" = true THEN uc."id" END) AS completion_count,
             SUM(CASE WHEN uc."completed" = true THEN uc."quantity" END) AS total_impact,
             MAX(uc."completedAt") AS last_completion
      FROM "User" u
      JOIN "UserChallenge" uc ON uc."userId" = u."id"
      JOIN "ChallengeSdgMapping" m ON m."challengeId" = uc."challengeId" AND m."isPrimary" = true
      WHERE m."sdgId" = $1 AND uc."completed" = true
      GROUP BY u."id", u."username", u."name", u."avatarUrl"
      ORDER BY completion_count DESC, total_impact DESC
      LIMIT $2
    `,
      sdgId,
      limit,
    ),

  /** All SDGs ranked by completions — uses vw_sdg_summary. */
  getProgressComparison: async () =>
    prisma.$queryRaw<SdgSummaryRow[]>`
      SELECT * FROM vw_sdg_summary ORDER BY total_completions DESC, total_impact DESC
    `,

  /** Search SDGs by name or description — uses vw_sdg_summary. */
  search: async (searchTerm: string) =>
    prisma.$queryRaw<SdgSummaryRow[]>`
      SELECT * FROM vw_sdg_summary
      WHERE "name" ILIKE ${'%' + searchTerm + '%'}
         OR "description" ILIKE ${'%' + searchTerm + '%'}
      ORDER BY "sdgNumber"
    `,
};

export default SDG;
