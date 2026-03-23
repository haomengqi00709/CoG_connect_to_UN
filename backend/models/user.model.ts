/**
 * User Model — Prisma ORM
 * @author Nishitha Thatha Anil
 *
 * ⚠️ BREAKING CHANGE (ORM migration):
 *   All response fields are now camelCase to match the Prisma schema.
 *   Routes/controllers that access user fields must update:
 *     avatar_url         → avatarUrl
 *     sdg_points         → sdgPoints
 *     is_verified        → isVerified
 *     user_type          → userType
 *     password_setup_required → passwordSetupRequired
 *     google_id          → googleId
 *     created_at         → createdAt
 *     updated_at         → updatedAt
 */

import { prisma } from '../config/prisma.js';
import crypto from 'crypto';
import { Prisma, UserType } from '@prisma/client';

// ── Token hashing ─────────────────────────────────────────────────────────────
const hashToken = (token: string): string =>
  crypto.createHash('sha256').update(token).digest('hex');

// ── Reusable select — public-safe fields only (no password / tokens) ──────────
const SELECT_PROFILE = {
  id: true,
  email: true,
  username: true,
  name: true,
  avatarUrl: true,
  bio: true,
  sdgPoints: true,
  assignedSdg: true,
  isVerified: true,
  userType: true,
  passwordSetupRequired: true,
  googleId: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.UserSelect;

// ── Follow select ─────────────────────────────────────────────────────────────
const SELECT_FOLLOW_USER = {
  id: true,
  username: true,
  name: true,
  avatarUrl: true,
  sdgPoints: true,
} satisfies Prisma.UserSelect;

// ── Leaderboard row type (from vw_user_leaderboard view) ─────────────────────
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
}

// =============================================================================

const User = {
  /** Public profile — no password or tokens returned. */
  findById: async (id: string) =>
    prisma.user.findFirst({ where: { id, deletedAt: null }, select: SELECT_PROFILE }),

  /** Full row including password — for auth only. */
  findByEmail: async (email: string) =>
    prisma.user.findFirst({ where: { email, deletedAt: null } }),

  /** Full row including password — for auth only. */
  findByUsername: async (username: string) =>
    prisma.user.findFirst({ where: { username, deletedAt: null } }),

  /** Full row — for Google OAuth linking. */
  findByGoogleId: async (googleId: string) =>
    prisma.user.findFirst({ where: { googleId, deletedAt: null } }),

  /** Create a new user. Returns public profile fields. */
  create: async (userData: {
    email: string;
    username: string;
    password?: string | null;
    name?: string | null;
    avatarUrl?: string | null;
    bio?: string | null;
    userType?: UserType;
    googleId?: string | null;
    passwordSetupRequired?: boolean;
    assignedSdg?: number[];
  }) =>
    prisma.user.create({
      data: {
        email: userData.email,
        username: userData.username,
        password: userData.password ?? null,
        name: userData.name ?? null,
        avatarUrl: userData.avatarUrl ?? null,
        bio: userData.bio ?? null,
        userType: userData.userType ?? UserType.USER,
        googleId: userData.googleId ?? null,
        passwordSetupRequired: userData.passwordSetupRequired ?? false,
        assignedSdg: userData.assignedSdg ?? [],
      },
      select: SELECT_PROFILE,
    }),

  /** Update name, avatarUrl, bio, or password. Returns public profile. */
  update: async (
    id: string,
    updates: {
      name?: string;
      avatarUrl?: string;
      bio?: string;
      password?: string;
    },
  ) => {
    const data: Prisma.UserUpdateInput = {};
    if (updates.name !== undefined) data.name = updates.name;
    if (updates.avatarUrl !== undefined) data.avatarUrl = updates.avatarUrl;
    if (updates.bio !== undefined) data.bio = updates.bio;
    if (updates.password !== undefined) data.password = updates.password;

    if (Object.keys(data).length === 0) throw new Error('No valid fields to update');

    return prisma.user.update({ where: { id }, data, select: SELECT_PROFILE });
  },

  /**
   * Increment sdgPoints.
   * ⚠️  Normally sdgPoints is managed solely by the sync_sdg_points DB trigger
   * (fired on UserChallenge completion). Use this only for admin corrections.
   */
  addPoints: async (userId: string, points: number) =>
    prisma.user.update({
      where: { id: userId },
      data: { sdgPoints: { increment: points } },
      select: { sdgPoints: true },
    }),

  /**
   * Profile enriched with leaderboard stats.
   * Uses vw_user_leaderboard — stays as $queryRaw (materialized view).
   * Falls back to a live aggregate query when the view is stale (e.g. before first refresh).
   */
  getProfileWithStats: async (userId: string) => {
    // Fast path: materialized view (refreshed every 5 min at runtime)
    const viewRows = await prisma.$queryRaw<LeaderboardRow[]>`
      SELECT * FROM vw_user_leaderboard WHERE id = ${userId}
    `;
    if (viewRows[0]) return viewRows[0];

    // Fallback: live aggregate for the case where the view is stale
    // (e.g. immediately after DB reset before first REFRESH runs)
    const rows = await prisma.$queryRawUnsafe<LeaderboardRow[]>(
      `
      SELECT
        u."id",
        u."username",
        u."name",
        u."avatarUrl",
        u."sdgPoints"                                               AS total_points,
        COALESCE(COUNT(CASE WHEN uc."completed" THEN uc."id" END), 0)::int  AS total_completions,
        ROUND(COALESCE(SUM(CASE WHEN uc."completed" THEN uc."quantity" END), 0)::numeric, 2) AS total_impact,
        COALESCE(COUNT(DISTINCT CASE WHEN uc."completed" THEN uc."challengeId" END), 0)::int AS unique_challenges_completed,
        0::int                                                      AS sdgs_contributed_to,
        COALESCE((SELECT COUNT(*) FROM "Post" p WHERE p."userId" = u."id" AND p."visibility" = 'PUBLIC'::"PostVisibility" AND NOT p."isFlagged" AND NOT p."isHidden"), 0)::int AS total_posts,
        COALESCE((SELECT COUNT(*) FROM "Follow" f WHERE f."followingId" = u."id"), 0)::int AS follower_count,
        COALESCE((SELECT COUNT(*) FROM "Follow" f WHERE f."followerId"  = u."id"), 0)::int AS following_count,
        MAX(uc."completedAt")                                       AS last_completion_date,
        u."createdAt"                                               AS joined_date
      FROM "User" u
      LEFT JOIN "UserChallenge" uc ON uc."userId" = u."id"
      WHERE u."id" = $1 AND u."deletedAt" IS NULL
      GROUP BY u."id", u."username", u."name", u."avatarUrl", u."sdgPoints", u."createdAt"
    `,
      userId,
    );
    return rows[0] ?? null;
  },

  /** Follow a user. Idempotent — no error if already following. */
  follow: async (followerId: string, followingId: string) =>
    prisma.follow.upsert({
      where: { followerId_followingId: { followerId, followingId } },
      update: {},
      create: { followerId, followingId },
      select: { id: true },
    }),

  /** Unfollow a user. No error if not following. */
  unfollow: async (followerId: string, followingId: string) => {
    const { count } = await prisma.follow.deleteMany({ where: { followerId, followingId } });
    return count > 0 ? { id: `${followerId}|${followingId}` } : null;
  },

  /** Flat list of followers with followedAt timestamp. */
  getFollowers: async (userId: string, limit: number = 50) => {
    const rows = await prisma.follow.findMany({
      where: { followingId: userId },
      include: { follower: { select: SELECT_FOLLOW_USER } },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });
    return rows.map((r) => ({ ...r.follower, followedAt: r.createdAt }));
  },

  /** Flat list of users this user is following with followedAt timestamp. */
  getFollowing: async (userId: string, limit: number = 50) => {
    const rows = await prisma.follow.findMany({
      where: { followerId: userId },
      include: { following: { select: SELECT_FOLLOW_USER } },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });
    return rows.map((r) => ({ ...r.following, followedAt: r.createdAt }));
  },

  /** Returns true if followerId is following followingId. */
  isFollowing: async (followerId: string, followingId: string) => {
    const row = await prisma.follow.findFirst({
      where: { followerId, followingId },
      select: { id: true },
    });
    return row !== null;
  },

  /** Paginated user list — admin / leaderboard use. */
  findAll: async (
    filters: { userType?: string; search?: string } = {},
    pagination: { limit?: number; offset?: number } = {},
  ) => {
    const { limit = 50, offset = 0 } = pagination;
    const { userType, search } = filters;

    return prisma.user.findMany({
      where: {
        deletedAt: null,
        ...(userType ? { userType: userType as UserType } : {}),
        ...(search
          ? {
              OR: [
                { username: { contains: search, mode: 'insensitive' } },
                { name: { contains: search, mode: 'insensitive' } },
                { email: { contains: search, mode: 'insensitive' } },
              ],
            }
          : {}),
      },
      select: SELECT_PROFILE,
      orderBy: { sdgPoints: 'desc' },
      take: limit,
      skip: offset,
    });
  },

  /** Mark email as verified, clear verification code. */
  verifyEmail: async (userId: string) =>
    prisma.user.update({
      where: { id: userId },
      data: { isVerified: true, verificationCodeHash: null, verificationCodeExpiresAt: null },
      select: { id: true, isVerified: true },
    }),

  /** Store a verification code hash + expiry. */
  setVerificationCode: async (userId: string, codeHash: string, expiresAt: Date) =>
    prisma.user.update({
      where: { id: userId },
      data: { verificationCodeHash: codeHash, verificationCodeExpiresAt: expiresAt },
    }),

  /** Find a user by verification code hash (must not be expired). */
  findByVerificationCode: async (codeHash: string) =>
    prisma.user.findFirst({
      where: {
        verificationCodeHash: codeHash,
        verificationCodeExpiresAt: { gt: new Date() },
        deletedAt: null,
      },
    }),

  /** Store a password-reset token hash + expiry. */
  setPasswordResetToken: async (userId: string, tokenHash: string, expiresAt: Date) =>
    prisma.user.update({
      where: { id: userId },
      data: { passwordResetToken: tokenHash, passwordResetExpiresAt: expiresAt },
    }),

  /** Find user by a valid (non-expired) password reset token hash. */
  findByPasswordResetToken: async (tokenHash: string) =>
    prisma.user.findFirst({
      where: {
        passwordResetToken: tokenHash,
        passwordResetExpiresAt: { gt: new Date() },
        deletedAt: null,
      },
    }),

  /** Clear password-reset token after use. */
  clearPasswordResetToken: async (userId: string) =>
    prisma.user.update({
      where: { id: userId },
      data: { passwordResetToken: null, passwordResetExpiresAt: null },
    }),

  /** Set a new hashed password (used by reset and setup-password flows). */
  setPassword: async (userId: string, hashedPassword: string) =>
    prisma.user.update({
      where: { id: userId },
      data: { password: hashedPassword, passwordSetupRequired: false },
      select: SELECT_PROFILE,
    }),

  /** Store a SHA-256 hash of the refresh token. Never stores the raw value. */
  setRefreshToken: async (userId: string, token: string) => {
    await prisma.user.update({
      where: { id: userId },
      data: { refreshToken: hashToken(token) },
    });
  },

  /** Returns true if the supplied raw token matches the stored hash. */
  verifyRefreshToken: async (userId: string, token: string) => {
    const user = await prisma.user.findFirst({
      where: { id: userId, deletedAt: null },
      select: { refreshToken: true },
    });
    return !!user?.refreshToken && user.refreshToken === hashToken(token);
  },

  /** Revoke the refresh token (logout / security invalidation). */
  clearRefreshToken: async (userId: string) => {
    await prisma.user.update({ where: { id: userId }, data: { refreshToken: null } });
  },

  /** Soft delete — sets deletedAt, preserves all associated data. */
  delete: async (userId: string) =>
    prisma.user.update({
      where: { id: userId, deletedAt: null },
      data: { deletedAt: new Date() },
      select: { id: true },
    }),
};

export default User;
