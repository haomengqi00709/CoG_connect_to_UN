/**
 * Post Model — hybrid ORM + $queryRaw
 * @author Nishitha Thatha Anil
 *
 * ⚠️ BREAKING CHANGE (ORM migration):
 *   ORM methods return camelCase: userId, sdgId, isFlagged, isHidden,
 *   isChallengePost, challengeId, createdAt, updatedAt.
 *
 *   Feed methods (findAll, getUserFeed, findByUser, findByChallengeId) still
 *   return vw_user_feed columns which are mixed-case (camelCase DB fields +
 *   snake_case view aliases like sdg_name, like_count, image_urls).
 */

import { prisma } from '../config/prisma.js';
import { PostVisibility, Prisma } from '@prisma/client';

// ── View row type (vw_user_feed_base) ─────────────────────────────────────────
interface FeedRow {
  id: string;
  userId: string;
  username: string;
  name: string | null;
  avatarUrl: string | null;
  caption: string;
  sdgId: string | null;
  sdg_name: string | null;
  sdg_color: string | null;
  isChallengePost: boolean;
  challengeId: string | null;
  visibility: PostVisibility;
  createdAt: Date;
  like_count: number;
  comment_count: number;
  image_urls: string[] | null;
}

// =============================================================================

const Post = {
  /**
   * Create a post with optional images — wrapped in a transaction.
   * ⚠️ Updated calling convention: camelCase keys.
   */
  create: async (postData: {
    userId: string;
    sdgId?: string | null;
    caption: string;
    visibility?: PostVisibility;
    isChallengePost?: boolean;
    challengeId?: string | null;
    images?: Array<{ key: string; url?: string | null }>;
  }) => {
    const { images = [], ...fields } = postData;
    return prisma.$transaction(async (tx) => {
      const post = await tx.post.create({
        data: {
          userId: fields.userId,
          sdgId: fields.sdgId ?? null,
          caption: fields.caption,
          visibility: fields.visibility ?? PostVisibility.PUBLIC,
          isChallengePost: fields.isChallengePost ?? false,
          challengeId: fields.challengeId ?? null,
        },
        select: { id: true, userId: true, caption: true, visibility: true, createdAt: true },
      });
      if (images.length > 0) {
        await tx.postImage.createMany({
          data: images.map((img, i) => ({
            postId: post.id,
            key: img.key,
            url: img.url ?? null,
            displayOrder: i,
          })),
        });
      }
      return post;
    });
  },

  /**
   * Post detail with author info, SDG, image list, and like/comment counts.
   * Uses Prisma include + _count — no view needed.
   */
  findById: async (id: string) => {
    const row = await prisma.post.findUnique({
      where: { id },
      include: {
        author: { select: { username: true, name: true, avatarUrl: true } },
        sdg: { select: { name: true, color: true } },
        postImages: {
          select: { id: true, url: true, key: true },
          orderBy: { displayOrder: 'asc' },
        },
        _count: { select: { likes: true, comments: true } },
      },
    });
    if (!row) return null;
    const { _count, ...rest } = row;
    return { ...rest, likeCount: _count.likes, commentCount: _count.comments };
  },

  /**
   * Public feed — PUBLIC, non-flagged, non-hidden posts.
   * Uses vw_user_feed ($queryRaw — view not queryable via ORM).
   */
  findAll: async (
    filters: { userId?: string; sdgId?: string; visibility?: string } = {},
    pagination: { limit?: number; offset?: number } = {},
  ) => {
    const { limit = 20, offset = 0 } = pagination;
    const { userId, sdgId } = filters;
    return prisma.$queryRaw<FeedRow[]>`
      SELECT * FROM vw_user_feed
      WHERE 1=1
        ${userId ? Prisma.sql`AND "userId" = ${userId}` : Prisma.empty}
        ${sdgId ? Prisma.sql`AND "sdgId"  = ${sdgId}` : Prisma.empty}
      ORDER BY "createdAt" DESC
      LIMIT ${limit} OFFSET ${offset}
    `;
  },

  /**
   * Feed for a user: their own posts + posts from users they follow.
   * Uses vw_user_feed ($queryRaw).
   */
  getUserFeed: async (userId: string, pagination: { limit?: number; offset?: number } = {}) => {
    const { limit = 20, offset = 0 } = pagination;
    return prisma.$queryRaw<FeedRow[]>`
      SELECT * FROM vw_user_feed
      WHERE "userId" = ${userId}
         OR "userId" IN (
           SELECT "followingId" FROM "Follow" WHERE "followerId" = ${userId}
         )
      ORDER BY "createdAt" DESC
      LIMIT ${limit} OFFSET ${offset}
    `;
  },

  /** All posts (including PRIVATE) for a single user — for the owner's profile feed. */
  findByUser: async (userId: string, pagination: { limit?: number; offset?: number } = {}) => {
    const { limit = 20, offset = 0 } = pagination;
    return prisma.$queryRaw<FeedRow[]>`
      SELECT * FROM fn_user_feed_own(${userId})
      ORDER BY "createdAt" DESC
      LIMIT ${limit} OFFSET ${offset}
    `;
  },

  /** Public challenge posts for a specific challenge. */
  findByChallengeId: async (
    challengeId: string,
    pagination: { limit?: number; offset?: number } = {},
  ) => {
    const { limit = 20, offset = 0 } = pagination;
    return prisma.$queryRaw<FeedRow[]>`
      SELECT * FROM vw_user_feed
      WHERE "isChallengePost" = true AND "challengeId" = ${challengeId}
      ORDER BY "createdAt" DESC
      LIMIT ${limit} OFFSET ${offset}
    `;
  },

  /** Update caption, sdgId, or visibility. Sets isEdited = true on caption change. */
  update: async (
    id: string,
    updates: {
      caption?: string;
      sdgId?: string | null;
      visibility?: PostVisibility;
    },
  ) => {
    const data: Prisma.PostUpdateInput = {};
    if (updates.caption !== undefined) {
      data.caption = updates.caption;
      data.isEdited = true;
    }
    if (updates.sdgId !== undefined) {
      // Prisma relation scalar — use connect/disconnect for nullable FK
      data.sdg = updates.sdgId ? { connect: { id: updates.sdgId } } : { disconnect: true };
    }
    if (updates.visibility !== undefined) data.visibility = updates.visibility;
    if (Object.keys(data).length === 0) throw new Error('No valid fields to update');
    return prisma.post.update({ where: { id }, data });
  },

  /** Hard delete a post (cascades to images, likes, comments via schema). */
  delete: async (id: string) => prisma.post.delete({ where: { id }, select: { id: true } }),

  /** Returns true if the user owns the post. */
  isOwner: async (postId: string, userId: string) => {
    const row = await prisma.post.findFirst({
      where: { id: postId, userId },
      select: { id: true },
    });
    return row !== null;
  },

  /** Like, comment, and image counts for a post. */
  getStats: async (postId: string) => {
    const row = await prisma.post.findUnique({
      where: { id: postId },
      select: { _count: { select: { likes: true, comments: true, postImages: true } } },
    });
    if (!row) return null;
    return {
      likeCount: row._count.likes,
      commentCount: row._count.comments,
      imageCount: row._count.postImages,
    };
  },
};

export default Post;
