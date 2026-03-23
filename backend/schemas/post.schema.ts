/**
 * Post request schemas
 * Request body fields use camelCase — matches the ORM / DB column naming.
 */

import { z } from 'zod';

const VISIBILITY = ['PUBLIC', 'PRIVATE'] as const;

// ── Create post ───────────────────────────────────────────────────────────────

export const CreatePostSchema = z.object({
  caption: z.string().trim().min(1, 'Caption is required').max(2000, 'Caption too long'),
  visibility: z.enum(VISIBILITY).default('PUBLIC'),
  sdgId: z.string().min(1).optional().nullable(),
  isChallengePost: z.boolean().default(false),
  challengeId: z.string().min(1).optional().nullable(),
  images: z
    .array(
      z.object({
        key: z.string().min(1, 'Image key is required').max(500),
        url: z.string().url('Image URL must be a valid URL').optional().nullable(),
      }),
    )
    .default([]),
});

// ── Update post ───────────────────────────────────────────────────────────────

export const UpdatePostSchema = z
  .object({
    caption: z.string().trim().min(1, 'Caption cannot be empty').max(2000).optional(),
    sdgId: z.string().min(1).optional().nullable(),
    visibility: z.enum(VISIBILITY).optional(),
  })
  .refine((data) => Object.values(data).some((v) => v !== undefined), {
    message: 'At least one field must be provided',
  });

// ── Inferred types ─────────────────────────────────────────────────────────────

export type CreatePostInput = z.infer<typeof CreatePostSchema>;
export type UpdatePostInput = z.infer<typeof UpdatePostSchema>;
