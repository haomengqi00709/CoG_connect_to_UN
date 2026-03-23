/**
 * PageLayout request schemas
 */
import { z } from 'zod';
import { UserType } from '@prisma/client';

// ── Layout ────────────────────────────────────────────────────────────────────

export const CreateLayoutSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(1)
    .max(100)
    .refine((v) => /^[a-z0-9-]+$/.test(v), {
      message: 'Slug must be lowercase letters, numbers or hyphens',
    }),
  name: z.string().trim().min(1).max(200),
  structure: z.record(z.string(), z.unknown()),
  isActive: z.boolean().default(true),
});

export const UpdateLayoutSchema = z
  .object({
    name: z.string().trim().min(1).max(200).optional(),
    structure: z.record(z.string(), z.unknown()).optional(),
    isActive: z.boolean().optional(),
  })
  .refine((data) => Object.values(data).some((v) => v !== undefined), {
    message: 'At least one field must be provided',
  });

// ── Override ──────────────────────────────────────────────────────────────────

export const CreateOverrideSchema = z
  .object({
    userId: z.string().min(1).optional(),
    userType: z.nativeEnum(UserType).optional(),
    structure: z.record(z.string(), z.unknown()).optional().nullable(),
    isActive: z.boolean().default(true),
  })
  .refine((data) => (data.userId != null) !== (data.userType != null), {
    message: 'Provide exactly one of `userId` or `userType`',
  });

export const UpdateOverrideSchema = z
  .object({
    structure: z.record(z.string(), z.unknown()).optional().nullable(),
    isActive: z.boolean().optional(),
  })
  .refine((data) => Object.values(data).some((v) => v !== undefined), {
    message: 'At least one field must be provided',
  });

// ── Inferred types ────────────────────────────────────────────────────────────

export type CreateLayoutInput = z.infer<typeof CreateLayoutSchema>;
export type UpdateLayoutInput = z.infer<typeof UpdateLayoutSchema>;
export type CreateOverrideInput = z.infer<typeof CreateOverrideSchema>;
export type UpdateOverrideInput = z.infer<typeof UpdateOverrideSchema>;
