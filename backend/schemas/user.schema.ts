/**
 * User request schemas
 */

import { z } from 'zod';

// ── Update profile ────────────────────────────────────────────────────────────

export const UpdateProfileSchema = z
  .object({
    name: z.string().trim().min(1, 'Name cannot be empty').max(200).optional(),
    avatarUrl: z.string().url('avatarUrl must be a valid URL').max(1000).optional().nullable(),
    bio: z.string().trim().max(500, 'Bio must be at most 500 characters').optional().nullable(),
    password: z.string().min(8, 'Password must be at least 8 characters').max(128).optional(),
  })
  .refine((data) => Object.values(data).some((v) => v !== undefined), {
    message: 'At least one field must be provided',
  });

// ── Add points (admin) ────────────────────────────────────────────────────────

export const AddPointsSchema = z.object({
  points: z
    .number({ error: 'points must be a number' })
    .int('points must be an integer')
    .positive('points must be positive'),
});

// ── Inferred types ─────────────────────────────────────────────────────────────

export type UpdateProfileInput = z.infer<typeof UpdateProfileSchema>;
export type AddPointsInput = z.infer<typeof AddPointsSchema>;
