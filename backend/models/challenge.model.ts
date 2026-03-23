/**
 * Challenge Model — hybrid ORM + $queryRaw
 * @author Nishitha Thatha Anil
 *
 * ORM methods:  create, update, delete
 * $queryRaw:    everything that queries a view (vw_challenge_multi_sdg,
 *               vw_challenge_performance) or needs multi-table aggregation
 *
 * ⚠️ BREAKING CHANGE (ORM migration):
 *   create/update/delete return camelCase fields.
 *   All other methods return view/join results with mixed naming.
 */

import { prisma } from '../config/prisma.js';
import { Difficulty, AgeGroup, RepetitionPeriod, Prisma } from '@prisma/client';

// ── View row types ────────────────────────────────────────────────────────────
interface ChallengeMultiSdgRow {
  challenge_id: string;
  challengeNumber: number;
  title: string;
  description: string;
  difficulty: string | null;
  points: number;
  impactUnit: string | null;
  isRepeatable: boolean;
  repetitionPeriod: string;
  isActive: boolean;
  sdg_numbers: number[];
  sdg_names: string[];
  challenge_codes: string[];
  sdg_count: number;
  createdAt: Date;
  updatedAt: Date;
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

// =============================================================================

const Challenge = {
  /** Active challenges with SDG arrays — uses vw_challenge_multi_sdg. */
  findAll: async (filters: Record<string, unknown> = {}) => {
    const isActive = filters.is_active !== undefined ? filters.is_active : true;
    const conditions: Prisma.Sql[] = [Prisma.sql`"isActive" = ${isActive}`];
    if (filters.difficulty)
      conditions.push(Prisma.sql`"difficulty" = ${filters.difficulty}::"Difficulty"`);
    if (filters.age_group)
      conditions.push(Prisma.sql`"ageGroup"   = ${filters.age_group}::"AgeGroup"`);
    if (filters.is_repeatable !== undefined)
      conditions.push(Prisma.sql`"isRepeatable" = ${filters.is_repeatable}`);
    // Filter by SDG — sdgId is the CUID of the SDG; subquery into ChallengeSdgMapping
    if (filters.sdgId) {
      conditions.push(Prisma.sql`challenge_id IN (
        SELECT "challengeId" FROM "ChallengeSdgMapping" WHERE "sdgId" = ${filters.sdgId as string}
      )`);
    }

    return prisma.$queryRaw<ChallengeMultiSdgRow[]>`
      SELECT * FROM vw_challenge_multi_sdg
      WHERE ${Prisma.join(conditions, ' AND ')}
      ORDER BY "challengeNumber"
    `;
  },

  /** Challenge detail from vw_challenge_multi_sdg + SDG mapping detail + stats. */
  findById: async (id: string) => {
    const rows = await prisma.$queryRaw<ChallengeMultiSdgRow[]>`
      SELECT * FROM vw_challenge_multi_sdg WHERE challenge_id = ${id}
    `;
    if (!rows[0]) return null;

    const [mappings, stats] = await Promise.all([
      prisma.$queryRaw<Record<string, unknown>[]>`
        SELECT m."id", m."challengeId", m."sdgId", m."challengeCode", m."isPrimary",
               s."name" AS sdg_name, s."sdgNumber", s."color" AS sdg_color, s."description" AS sdg_description,
               t."id" AS target_id, t."targetNumber", t."description" AS target_description,
               i."id" AS indicator_id, i."indicatorNumber", i."description" AS indicator_description,
               i."measurementUnit"
        FROM "ChallengeSdgMapping" m
        JOIN "SDG" s ON s."id" = m."sdgId"
        LEFT JOIN "Target" t ON t."id" = m."targetId"
        LEFT JOIN "Indicator" i ON i."id" = m."indicatorId"
        WHERE m."challengeId" = ${id}
        ORDER BY m."isPrimary" DESC, s."sdgNumber"
      `,
      prisma.$queryRawUnsafe<
        {
          completion_count: bigint;
          unique_users: bigint;
          total_impact: number;
          last_completed: Date | null;
        }[]
      >(
        `
        SELECT COUNT(CASE WHEN "completed" = true THEN 1 END)              AS completion_count,
               COUNT(DISTINCT CASE WHEN "completed" = true THEN "userId" END) AS unique_users,
               COALESCE(SUM(CASE WHEN "completed" = true THEN "quantity" END), 0) AS total_impact,
               MAX("completedAt")                                             AS last_completed
        FROM "UserChallenge"
        WHERE "challengeId" = $1
      `,
        id,
      ),
    ]);
    return { ...rows[0], sdg_mappings: mappings, ...stats[0] };
  },

  /** Challenge by challengeNumber — uses vw_challenge_multi_sdg. */
  findByNumber: async (challengeNumber: number) => {
    const rows = await prisma.$queryRaw<ChallengeMultiSdgRow[]>`
      SELECT * FROM vw_challenge_multi_sdg WHERE "challengeNumber" = ${challengeNumber}
    `;
    return rows[0] ?? null;
  },

  /** Challenge by challengeCode (specific SDG context). $queryRaw */
  findByCode: async (code: string) => {
    const rows = await prisma.$queryRaw<Record<string, unknown>[]>`
      SELECT c.*, m."sdgId", m."challengeCode", m."isPrimary",
             s."name" AS sdg_name, s."sdgNumber", s."color" AS sdg_color,
             COALESCE(uc_agg.completion_count, 0) AS completion_count,
             uc_agg.total_impact
      FROM "ChallengeSdgMapping" m
      JOIN "Challenge" c ON c."id" = m."challengeId"
      JOIN "SDG" s ON s."id" = m."sdgId"
      LEFT JOIN (
        SELECT "challengeId", COUNT(*) AS completion_count, SUM("quantity") AS total_impact
        FROM "UserChallenge" WHERE "completed" = true GROUP BY "challengeId"
      ) uc_agg ON uc_agg."challengeId" = c."id"
      WHERE m."challengeCode" = ${code}
    `;
    return rows[0] ?? null;
  },

  /** Active challenges for an SDG (primary mappings only). $queryRaw */
  findBySDG: async (sdgId: string) =>
    prisma.$queryRaw<Record<string, unknown>[]>`
      SELECT c.*, m."challengeCode", m."isPrimary",
             COALESCE(uc_agg.completion_count, 0) AS completion_count,
             uc_agg.total_impact
      FROM "Challenge" c
      JOIN "ChallengeSdgMapping" m ON m."challengeId" = c."id"
      LEFT JOIN (
        SELECT "challengeId", COUNT(*) AS completion_count, SUM("quantity") AS total_impact
        FROM "UserChallenge" WHERE "completed" = true GROUP BY "challengeId"
      ) uc_agg ON uc_agg."challengeId" = c."id"
      WHERE m."sdgId" = ${sdgId} AND m."isPrimary" = true AND c."isActive" = true
      ORDER BY completion_count DESC
    `,

  /** Top challenges by completion count — uses vw_challenge_performance. */
  getTop: async (limit: number = 10) =>
    prisma.$queryRaw<ChallengePerformanceRow[]>`
      SELECT * FROM vw_challenge_performance
      WHERE "isActive" = true
      ORDER BY completion_count DESC, total_impact DESC
      LIMIT ${limit}
    `,

  /** Challenges by difficulty — uses vw_challenge_multi_sdg. */
  getByDifficulty: async (difficulty: string) =>
    prisma.$queryRaw<ChallengeMultiSdgRow[]>`
      SELECT * FROM vw_challenge_multi_sdg
      WHERE "difficulty" = ${difficulty}::"Difficulty" AND "isActive" = true
      ORDER BY "challengeNumber"
    `,

  /** Full-text search on title/description — uses vw_challenge_multi_sdg. */
  search: async (searchTerm: string) =>
    prisma.$queryRaw<ChallengeMultiSdgRow[]>`
      SELECT * FROM vw_challenge_multi_sdg
      WHERE ("title" ILIKE ${'%' + searchTerm + '%'} OR "description" ILIKE ${'%' + searchTerm + '%'})
        AND "isActive" = true
      ORDER BY "challengeNumber"
    `,

  /** User progress rows for a specific challenge. */
  getUserProgress: async (userId: string, challengeId: string) =>
    prisma.userChallenge.findMany({
      where: { userId, challengeId },
      include: {
        challenge: {
          select: {
            title: true,
            difficulty: true,
            points: true,
            isRepeatable: true,
            repetitionPeriod: true,
          },
        },
      },
      orderBy: { joinedAt: 'desc' },
    }),

  /** Recent completions for a challenge with user info. $queryRaw */
  getRecentCompletions: async (challengeId: string, limit: number = 10) =>
    prisma.$queryRaw<Record<string, unknown>[]>`
      SELECT uc."id", uc."completedAt", uc."quantity", uc."unit",
             uc."location", uc."impactDescription",
             u."id" AS user_id, u."username", u."name" AS user_name, u."avatarUrl" AS user_avatar
      FROM "UserChallenge" uc
      JOIN "User" u ON u."id" = uc."userId"
      WHERE uc."challengeId" = ${challengeId} AND uc."completed" = true
      ORDER BY uc."completedAt" DESC
      LIMIT ${limit}
    `,

  /** Aggregate stats across all challenges. $queryRaw */
  getStatistics: async () =>
    prisma.$queryRawUnsafe<Record<string, unknown>[]>(`
      SELECT COUNT(*)                                                          AS total_challenges,
             COUNT(CASE WHEN "isActive" = true THEN 1 END)                    AS active_challenges,
             COUNT(CASE WHEN "difficulty" = 'VERY_EASY' THEN 1 END)           AS very_easy_count,
             COUNT(CASE WHEN "difficulty" = 'EASY' THEN 1 END)                AS easy_count,
             COUNT(CASE WHEN "difficulty" = 'MEDIUM' THEN 1 END)              AS medium_count,
             COUNT(CASE WHEN "difficulty" = 'HARD' THEN 1 END)                AS hard_count,
             COUNT(CASE WHEN "difficulty" = 'VERY_HARD' THEN 1 END)           AS very_hard_count,
             COUNT(CASE WHEN "isRepeatable" = true THEN 1 END)                AS repeatable_count,
             AVG("points")                                                     AS avg_points,
             AVG("estimatedTime")                                              AS avg_time_minutes
      FROM "Challenge"
    `),

  /** Difficulty vs completion rate analysis. $queryRaw */
  getPerformanceAnalysis: async () =>
    prisma.$queryRawUnsafe<Record<string, unknown>[]>(`
      SELECT c."id", c."title", c."challengeNumber", c."difficulty", c."points",
             CASE c."difficulty"
               WHEN 'VERY_EASY' THEN 1 WHEN 'EASY' THEN 2 WHEN 'MEDIUM' THEN 3
               WHEN 'HARD' THEN 4 WHEN 'VERY_HARD' THEN 5 ELSE 3
             END AS difficulty_level,
             COUNT(CASE WHEN uc."completed" = true THEN uc."id" END)              AS completion_count,
             COALESCE(SUM(CASE WHEN uc."completed" = true THEN uc."quantity" END), 0) AS total_impact,
             COUNT(DISTINCT CASE WHEN uc."completed" = true THEN uc."userId" END) AS unique_users
      FROM "Challenge" c
      LEFT JOIN "UserChallenge" uc ON uc."challengeId" = c."id"
      WHERE c."isActive" = true
      GROUP BY c."id", c."title", c."challengeNumber", c."difficulty", c."points"
      ORDER BY completion_count DESC
    `),

  // ── ORM CRUD ───────────────────────────────────────────────────────────────

  /** Create a new challenge. Returns the full created challenge. */
  create: async (challengeData: {
    title: string;
    description: string;
    points?: number;
    deadline: Date;
    createdById: string;
    difficulty?: Difficulty;
    estimatedTime?: number;
    estimatedCost?: number;
    isRepeatable?: boolean;
    repetitionPeriod?: RepetitionPeriod;
    maxCompletionsPerUser?: number;
    minParticipants?: number;
    maxParticipants?: number;
    ageGroup?: AgeGroup;
    impactUnit?: string;
    isActive?: boolean;
    startDate?: Date | null;
    featuredUntil?: Date | null;
    imageUrl?: string | null;
  }) => prisma.challenge.create({ data: challengeData }),

  /** Update allowed challenge fields. */
  update: async (
    id: string,
    updates: Partial<{
      title: string;
      description: string;
      difficulty: Difficulty;
      ageGroup: AgeGroup;
      estimatedTime: number;
      impactUnit: string;
      points: number;
      isRepeatable: boolean;
      repetitionPeriod: RepetitionPeriod;
      isActive: boolean;
      featuredUntil: Date | null;
      startDate: Date | null;
      imageUrl: string | null;
    }>,
  ) => prisma.challenge.update({ where: { id }, data: updates }),

  /** Hard delete a challenge (cascades to mappings via schema). */
  delete: async (id: string) => prisma.challenge.delete({ where: { id }, select: { id: true } }),
};

export default Challenge;
