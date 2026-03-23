/**
 * UserChallenge Model — hybrid ORM + $queryRaw
 * @author Nishitha Thatha Anil
 *
 * ⚠️ BREAKING CHANGE (ORM migration):
 *   All response fields are now camelCase:
 *     user_id              → userId
 *     challenge_id         → challengeId
 *     completed_at         → completedAt
 *     joined_at            → joinedAt
 *     verification_status  → verificationStatus
 *     verified_by          → verifiedBy
 *     rejection_reason     → rejectionReason
 *     proof_url            → proofUrl
 *     impact_description   → impactDescription
 *   etc.
 *
 *   ORM methods: join, complete, verify, reject, update, delete,
 *                hasUserJoined, getUserActiveChallenges, getUserCompletedChallenges, count
 *   $queryRaw:   findAll, findById (complex join + JSON agg),
 *                getTimeline, getByLocation, getRecent, getStatistics
 */

import { prisma } from '../config/prisma.js';
import { VerificationStatus, Prisma } from '@prisma/client';

// ── Complex row types (from $queryRaw queries) ────────────────────────────────
interface UCDetailRow {
  id: string;
  userId: string;
  challengeId: string;
  completed: boolean;
  completedAt: Date | null;
  joinedAt: Date;
  updatedAt: Date;
  quantity: number | null;
  unit: string | null;
  location: string | null;
  latitude: number | null;
  longitude: number | null;
  impactDescription: string | null;
  notes: string | null;
  proofUrl: string | null;
  proofFileHash: string | null;
  proofHash: string | null;
  verificationStatus: VerificationStatus;
  verifiedBy: string | null;
  verifiedAt: Date | null;
  verificationNotes: string | null;
  rejectionReason: string | null;
  rejectedAt: Date | null;
  rejectedBy: string | null;
  username: string;
  user_name: string | null;
  user_avatar: string | null;
  challengeNumber: number;
  challenge_title: string;
  challenge_description: string | null;
  difficulty: string | null;
  points: number;
  impactUnit: string | null;
  sdgs: unknown | null;
}

// =============================================================================

const UserChallenge = {
  /**
   * All user challenges with filters and pagination.
   * $queryRaw — complex CTE with JSON aggregation of SDG mappings.
   */
  findAll: async (
    filters: Record<string, unknown> = {},
    pagination: { limit?: number; offset?: number } = {},
  ) => {
    const { limit = 50, offset = 0 } = pagination;
    const conditions: Prisma.Sql[] = [];

    if (filters.user_id) conditions.push(Prisma.sql`uc."userId" = ${filters.user_id}`);
    if (filters.challenge_id)
      conditions.push(Prisma.sql`uc."challengeId" = ${filters.challenge_id}`);
    if (filters.completed !== undefined)
      conditions.push(Prisma.sql`uc."completed" = ${filters.completed}`);
    if (filters.sdg_id)
      conditions.push(
        Prisma.sql`EXISTS (SELECT 1 FROM "ChallengeSdgMapping" m WHERE m."challengeId" = uc."challengeId" AND m."sdgId" = ${filters.sdg_id})`,
      );
    if (filters.start_date) conditions.push(Prisma.sql`uc."completedAt" >= ${filters.start_date}`);
    if (filters.end_date) conditions.push(Prisma.sql`uc."completedAt" <= ${filters.end_date}`);
    if (filters.location)
      conditions.push(Prisma.sql`uc."location" ILIKE ${'%' + filters.location + '%'}`);
    if (filters.verification_status)
      conditions.push(
        Prisma.sql`uc."verificationStatus" = ${filters.verification_status}::"VerificationStatus"`,
      );

    const where = conditions.length
      ? Prisma.sql`WHERE ${Prisma.join(conditions, ' AND ')}`
      : Prisma.empty;

    return prisma.$queryRaw<UCDetailRow[]>`
      WITH sdg_map AS (
        SELECT m."challengeId",
               json_agg(json_build_object(
                 'sdgId', m."sdgId", 'sdgName', s."name",
                 'sdgColor', s."color", 'isPrimary', m."isPrimary"
               )) AS sdgs
        FROM "ChallengeSdgMapping" m
        JOIN "SDG" s ON s."id" = m."sdgId"
        GROUP BY m."challengeId"
      )
      SELECT uc.*, u."username", u."name" AS user_name, u."avatarUrl" AS user_avatar,
             c."challengeNumber", c."title" AS challenge_title, c."description" AS challenge_description,
             c."difficulty", c."points", c."impactUnit",
             sdg_map.sdgs
      FROM "UserChallenge" uc
      JOIN "User" u      ON u."id" = uc."userId"
      JOIN "Challenge" c ON c."id" = uc."challengeId"
      LEFT JOIN sdg_map  ON sdg_map."challengeId" = uc."challengeId"
      ${where}
      ORDER BY uc."completedAt" DESC NULLS LAST, uc."joinedAt" DESC
      LIMIT ${limit} OFFSET ${offset}
    `;
  },

  /** Count matching user challenges (for pagination). */
  count: async (filters: Record<string, unknown> = {}) => {
    const where: Prisma.UserChallengeWhereInput = {};
    if (filters.user_id) where.userId = filters.user_id as string;
    if (filters.challenge_id) where.challengeId = filters.challenge_id as string;
    if (filters.completed !== undefined) where.completed = filters.completed as boolean;
    if (filters.sdg_id) {
      where.challenge = { sdgMappings: { some: { sdgId: filters.sdg_id as string } } };
    }
    return prisma.userChallenge.count({ where });
  },

  /**
   * Single user challenge with full detail including SDG list.
   * $queryRaw — complex join + JSON aggregation.
   */
  findById: async (id: string) => {
    const rows = await prisma.$queryRaw<UCDetailRow[]>`
      SELECT uc.*, u."username", u."name" AS user_name, u."avatarUrl" AS user_avatar,
             c."challengeNumber", c."title" AS challenge_title, c."description" AS challenge_description,
             c."difficulty", c."points", c."impactUnit",
             (SELECT json_agg(json_build_object(
                'sdgId', m."sdgId", 'sdgName', s."name",
                'sdgColor', s."color", 'challengeCode', m."challengeCode",
                'isPrimary', m."isPrimary"
              ))
              FROM "ChallengeSdgMapping" m
              JOIN "SDG" s ON s."id" = m."sdgId"
              WHERE m."challengeId" = uc."challengeId"
             ) AS sdgs
      FROM "UserChallenge" uc
      JOIN "User" u      ON u."id" = uc."userId"
      JOIN "Challenge" c ON c."id" = uc."challengeId"
      WHERE uc."id" = ${id}
    `;
    return rows[0] ?? null;
  },

  /** Join a challenge (creates a PENDING row). */
  join: async (data: { userId: string; challengeId: string }) =>
    prisma.userChallenge.create({
      data: { userId: data.userId, challengeId: data.challengeId },
    }),

  /** Mark a challenge as completed with proof and impact data. */
  complete: async (
    id: string,
    completionData: {
      quantity?: number | null;
      unit?: string | null;
      location?: string | null;
      latitude?: number | null;
      longitude?: number | null;
      impactDescription?: string | null;
      notes?: string | null;
      proofUrl?: string | null;
      proofFileHash?: string | null;
      proofHash?: string | null;
      proofIpfsCid?: string | null;
      proofFileSize?: number | null;
      proofMimeType?: string | null;
    },
  ) =>
    prisma.userChallenge.update({
      where: { id },
      data: {
        completed: true,
        completedAt: new Date(),
        verificationStatus: VerificationStatus.PENDING,
        ...completionData,
      },
    }),

  /** Approve a completed challenge (EXPERT / ADMIN). */
  verify: async (id: string, data: { verifiedBy: string; verificationNotes?: string | null }) =>
    prisma.userChallenge.update({
      where: { id },
      data: {
        verificationStatus: VerificationStatus.VERIFIED,
        verifiedBy: data.verifiedBy,
        verifiedAt: new Date(),
        verificationNotes: data.verificationNotes ?? null,
      },
    }),

  /** Reject a completed challenge (EXPERT / ADMIN). */
  reject: async (id: string, data: { rejectedBy: string; rejectionReason: string }) =>
    prisma.userChallenge.update({
      where: { id },
      data: {
        verificationStatus: VerificationStatus.REJECTED,
        rejectionReason: data.rejectionReason,
        rejectedAt: new Date(),
        rejectedBy: data.rejectedBy,
      },
    }),

  /** Update editable fields (quantity, unit, location, notes, proofUrl). */
  update: async (
    id: string,
    updates: {
      quantity?: number | null;
      unit?: string | null;
      location?: string | null;
      latitude?: number | null;
      longitude?: number | null;
      impactDescription?: string | null;
      notes?: string | null;
      proofUrl?: string | null;
    },
  ) => prisma.userChallenge.update({ where: { id }, data: updates }),

  /** Hard delete a user challenge row. */
  delete: async (id: string) =>
    prisma.userChallenge.delete({ where: { id }, select: { id: true } }),

  /**
   * Completion timeline — grouped by interval.
   * $queryRaw — uses DATE_TRUNC + GROUP BY.
   */
  getTimeline: async (
    interval: string = 'day',
    limit: number = 30,
    filters: Record<string, unknown> = {},
  ) => {
    const conditions: Prisma.Sql[] = [];
    if (filters.userId) conditions.push(Prisma.sql`uc."userId"      = ${filters.userId}`);
    if (filters.challengeId) conditions.push(Prisma.sql`uc."challengeId" = ${filters.challengeId}`);
    if (filters.sdgId)
      conditions.push(
        Prisma.sql`EXISTS (SELECT 1 FROM "ChallengeSdgMapping" m WHERE m."challengeId" = uc."challengeId" AND m."sdgId" = ${filters.sdgId} AND m."isPrimary" = true)`,
      );
    const where = conditions.length
      ? Prisma.sql`AND ${Prisma.join(conditions, ' AND ')}`
      : Prisma.empty;

    const rows = await prisma.$queryRaw<
      {
        time_period: Date;
        completion_count: bigint;
        total_impact: number;
        unique_challenges: bigint;
        unique_users: bigint;
      }[]
    >`
      SELECT DATE_TRUNC(${interval}, uc."completedAt") AS time_period,
             COUNT(uc."id")                   AS completion_count,
             SUM(uc."quantity")               AS total_impact,
             COUNT(DISTINCT uc."challengeId") AS unique_challenges,
             COUNT(DISTINCT uc."userId")      AS unique_users
      FROM "UserChallenge" uc
      WHERE uc."completed" = true ${where}
      GROUP BY time_period
      ORDER BY time_period DESC
      LIMIT ${limit}
    `;
    return [...rows].reverse();
  },

  /** Completions aggregated by location. $queryRaw */
  getByLocation: async () =>
    prisma.$queryRaw<
      {
        location: string;
        completion_count: bigint;
        total_impact: number;
        avg_latitude: number;
        avg_longitude: number;
      }[]
    >`
      SELECT "location",
             COUNT(*)       AS completion_count,
             SUM("quantity") AS total_impact,
             AVG("latitude") AS avg_latitude,
             AVG("longitude") AS avg_longitude
      FROM "UserChallenge"
      WHERE "location" IS NOT NULL AND "completed" = true
      GROUP BY "location"
      ORDER BY completion_count DESC
    `,

  /** Most recent completions across all users. $queryRaw */
  getRecent: async (limit: number = 10) =>
    prisma.$queryRaw<
      {
        id: string;
        completedAt: Date;
        userId: string;
        challengeId: string;
        username: string;
        user_name: string | null;
        user_avatar: string | null;
        challengeNumber: number;
        challenge_title: string;
        impactUnit: string | null;
      }[]
    >`
      SELECT uc."id", uc."completedAt", uc."userId", uc."challengeId",
             u."username", u."name" AS user_name, u."avatarUrl" AS user_avatar,
             c."challengeNumber", c."title" AS challenge_title, c."impactUnit"
      FROM "UserChallenge" uc
      JOIN "User" u ON u."id" = uc."userId"
      JOIN "Challenge" c ON c."id" = uc."challengeId"
      WHERE uc."completed" = true
      ORDER BY uc."completedAt" DESC
      LIMIT ${limit}
    `,

  /** Aggregate stats for a user/challenge/SDG slice. $queryRaw */
  getStatistics: async (filters: Record<string, unknown> = {}) => {
    const conditions: Prisma.Sql[] = [];
    if (filters.userId) conditions.push(Prisma.sql`uc."userId"      = ${filters.userId}`);
    if (filters.challengeId) conditions.push(Prisma.sql`uc."challengeId" = ${filters.challengeId}`);
    if (filters.sdgId)
      conditions.push(
        Prisma.sql`EXISTS (SELECT 1 FROM "ChallengeSdgMapping" m WHERE m."challengeId" = uc."challengeId" AND m."sdgId" = ${filters.sdgId} AND m."isPrimary" = true)`,
      );
    if (filters.start_date) conditions.push(Prisma.sql`uc."completedAt" >= ${filters.start_date}`);
    if (filters.end_date) conditions.push(Prisma.sql`uc."completedAt" <= ${filters.end_date}`);
    const where = conditions.length
      ? Prisma.sql`AND ${Prisma.join(conditions, ' AND ')}`
      : Prisma.empty;

    const rows = await prisma.$queryRaw<Record<string, unknown>[]>`
      SELECT
        COUNT(CASE WHEN uc."completed" = true THEN 1 END)                                   AS total_completions,
        COUNT(CASE WHEN uc."completed" = false THEN 1 END)                                  AS pending_count,
        COUNT(DISTINCT CASE WHEN uc."completed" = true THEN uc."challengeId" END)           AS unique_challenges,
        COUNT(DISTINCT CASE WHEN uc."completed" = true THEN uc."userId" END)                AS unique_users,
        SUM(CASE WHEN uc."completed" = true THEN uc."quantity" END)                         AS total_impact,
        MIN(uc."completedAt")                                                               AS first_completion,
        MAX(uc."completedAt")                                                               AS last_completion,
        COUNT(CASE WHEN uc."verificationStatus" = 'VERIFIED'::"VerificationStatus"          THEN 1 END) AS verified_count,
        COUNT(CASE WHEN uc."verificationStatus" = 'PENDING'::"VerificationStatus"           THEN 1 END) AS verification_pending_count,
        COUNT(CASE WHEN uc."verificationStatus" = 'REJECTED'::"VerificationStatus"          THEN 1 END) AS rejected_count,
        COUNT(CASE WHEN uc."verificationStatus" = 'BLOCKCHAIN_CONFIRMED'::"VerificationStatus" THEN 1 END) AS blockchain_confirmed_count
      FROM "UserChallenge" uc
      WHERE 1=1 ${where}
    `;
    return rows[0] ?? null;
  },

  /** Active (not yet completed) challenges for a user with challenge details. */
  getUserActiveChallenges: async (userId: string) => {
    return prisma.userChallenge.findMany({
      where: { userId, completed: false },
      include: {
        challenge: {
          select: {
            title: true,
            challengeNumber: true,
            difficulty: true,
            points: true,
            estimatedTime: true,
            impactUnit: true,
          },
        },
      },
      orderBy: { joinedAt: 'desc' },
    });
  },

  /** Completed challenges for a user, most recent first. */
  getUserCompletedChallenges: async (
    userId: string,
    pagination: { limit?: number; offset?: number } = {},
  ) => {
    const { limit = 50, offset = 0 } = pagination;
    return prisma.userChallenge.findMany({
      where: { userId, completed: true },
      include: {
        challenge: {
          select: {
            title: true,
            challengeNumber: true,
            difficulty: true,
            points: true,
            impactUnit: true,
          },
        },
      },
      orderBy: { completedAt: 'desc' },
      take: limit,
      skip: offset,
    });
  },

  /** Returns true if the user has already joined the challenge. */
  hasUserJoined: async (userId: string, challengeId: string) => {
    const row = await prisma.userChallenge.findFirst({
      where: { userId, challengeId },
      select: { id: true },
    });
    return row !== null;
  },
};

export default UserChallenge;
