/**
 * Social request schemas (likes + comments)
 * Request body fields use camelCase — matches the ORM / DB column naming.
 */

import { z } from 'zod';

// ── Like / Unlike ─────────────────────────────────────────────────────────────

export const LikeSchema = z.object({
  postId: z.string().min(1, 'Post ID is required'),
});

// ── Create comment ─────────────────────────────────────────────────────────────

export const CreateCommentSchema = z.object({
  postId: z.string().min(1, 'Post ID is required'),
  content: z.string().trim().min(1, 'Content is required').max(2000, 'Comment too long'),
  parentId: z.string().min(1).optional().nullable(),
});

// ── Update comment ─────────────────────────────────────────────────────────────

export const UpdateCommentSchema = z.object({
  content: z.string().trim().min(1, 'Content is required').max(2000, 'Comment too long'),
});

// ── Inferred types ─────────────────────────────────────────────────────────────

export type LikeInput = z.infer<typeof LikeSchema>;
export type CreateCommentInput = z.infer<typeof CreateCommentSchema>;
export type UpdateCommentInput = z.infer<typeof UpdateCommentSchema>;
