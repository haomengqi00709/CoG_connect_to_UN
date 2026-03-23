/**
 * Social Model — Prisma ORM (Likes + Comments)
 * @author Nishitha Thatha Anil
 *
 * ⚠️ BREAKING CHANGE (ORM migration):
 *   Response fields are now camelCase:
 *     post_id    → postId
 *     user_id    → userId
 *     created_at → createdAt
 *     is_edited  → isEdited
 *     deleted_at → deletedAt
 *   Comment author is now nested: { author: { username, name, avatarUrl } }
 */

import { prisma } from '../config/prisma.js';
import { Prisma } from '@prisma/client';

// ── Shared selects ────────────────────────────────────────────────────────────

const SELECT_COMMENT_AUTHOR = {
  username: true,
  name: true,
  avatarUrl: true,
} satisfies Prisma.UserSelect;

// =============================================================================

const Social = {
  // ── LIKES ───────────────────────────────────────────────────────────────────

  /** Like a post. Idempotent — no error if already liked. */
  like: async (userId: string, postId: string) =>
    prisma.like.upsert({
      where: { userId_postId: { userId, postId } },
      update: {},
      create: { userId, postId },
      select: { id: true, userId: true, postId: true, createdAt: true },
    }),

  /** Unlike a post. Returns null if the like didn't exist. */
  unlike: async (userId: string, postId: string) => {
    const { count } = await prisma.like.deleteMany({ where: { userId, postId } });
    return count > 0 ? { userId, postId } : null;
  },

  /** All users who liked a post, most recent first. */
  getLikesByPost: async (postId: string, limit: number = 50) => {
    const rows = await prisma.like.findMany({
      where: { postId },
      include: { user: { select: { id: true, username: true, name: true, avatarUrl: true } } },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });
    return rows.map((r) => ({ ...r.user, likedAt: r.createdAt }));
  },

  /** Returns true if the user has liked the post. */
  hasUserLiked: async (userId: string, postId: string) => {
    const row = await prisma.like.findFirst({ where: { userId, postId }, select: { id: true } });
    return row !== null;
  },

  /** Total number of likes on a post. */
  getLikeCount: async (postId: string) => prisma.like.count({ where: { postId } }),

  // ── COMMENTS ────────────────────────────────────────────────────────────────

  /**
   * Create a comment (supports threading via parentId).
   * ⚠️ Calling convention updated: pass camelCase keys.
   */
  createComment: async (data: {
    userId: string;
    postId: string;
    content: string;
    parentId?: string | null;
  }) =>
    prisma.comment.create({
      data: {
        userId: data.userId,
        postId: data.postId,
        content: data.content,
        parentId: data.parentId ?? null,
      },
    }),

  /** Single comment by ID with author and reply count. Excludes soft-deleted. */
  findCommentById: async (id: string) => {
    const row = await prisma.comment.findFirst({
      where: { id, deletedAt: null },
      include: {
        author: { select: SELECT_COMMENT_AUTHOR },
        _count: { select: { replies: true } },
      },
    });
    if (!row) return null;
    const { _count, ...rest } = row;
    return { ...rest, replyCount: _count.replies };
  },

  /**
   * Top-level comments on a post (parentId = null), most recent first.
   * Includes reply count per comment.
   */
  findCommentsByPost: async (
    postId: string,
    pagination: { limit?: number; offset?: number } = {},
  ) => {
    const { limit = 50, offset = 0 } = pagination;
    const rows = await prisma.comment.findMany({
      where: { postId, parentId: null, deletedAt: null },
      include: {
        author: { select: SELECT_COMMENT_AUTHOR },
        _count: { select: { replies: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset,
    });
    return rows.map(({ _count, ...r }) => ({ ...r, replyCount: _count.replies }));
  },

  /** Replies to a comment (threaded), oldest first. */
  getReplies: async (parentId: string, pagination: { limit?: number; offset?: number } = {}) => {
    const { limit = 50, offset = 0 } = pagination;
    return prisma.comment.findMany({
      where: { parentId, deletedAt: null },
      include: { author: { select: SELECT_COMMENT_AUTHOR } },
      orderBy: { createdAt: 'asc' },
      take: limit,
      skip: offset,
    });
  },

  /** Edit comment content. Sets isEdited = true. */
  updateComment: async (id: string, content: string) =>
    prisma.comment.update({
      where: { id, deletedAt: null },
      data: { content, isEdited: true },
    }),

  /** Soft-delete a comment by setting deletedAt. */
  deleteComment: async (id: string) =>
    prisma.comment.update({
      where: { id },
      data: { deletedAt: new Date() },
      select: { id: true, deletedAt: true },
    }),

  /** Returns true if the user owns the comment. */
  isCommentOwner: async (commentId: string, userId: string) => {
    const row = await prisma.comment.findFirst({
      where: { id: commentId, userId },
      select: { id: true },
    });
    return row !== null;
  },

  /** Number of non-deleted comments on a post. */
  getCommentCount: async (postId: string) =>
    prisma.comment.count({ where: { postId, deletedAt: null } }),
};

export default Social;
