/**
 * Challenge participation request schemas
 * Request body fields use camelCase — matches the ORM / DB column naming.
 */

import { z } from 'zod';

const SHA256_HEX = z
  .string()
  .length(64)
  .regex(/^[a-f0-9]{64}$/, 'Must be a lowercase hex SHA-256 hash');

// ── Join challenge ─────────────────────────────────────────────────────────────

export const JoinChallengeSchema = z.object({
  challengeId: z.string().min(1, 'Challenge ID is required'),
});

// ── Complete challenge ─────────────────────────────────────────────────────────

export const CompleteSchema = z
  .object({
    quantity: z
      .number({ error: 'quantity must be a number' })
      .nonnegative('quantity must be zero or positive'),
    unit: z.string().trim().max(50).optional().nullable(),
    location: z.string().trim().max(200).optional().nullable(),
    latitude: z.number().min(-90).max(90).optional().nullable(),
    longitude: z.number().min(-180).max(180).optional().nullable(),
    impactDescription: z.string().trim().max(2000).optional().nullable(),
    notes: z.string().trim().max(2000).optional().nullable(),
    // Proof metadata — all optional
    proofUrl: z.string().url('proofUrl must be a valid URL').optional().nullable(),
    proofFileHash: SHA256_HEX.optional().nullable(),
    proofHash: SHA256_HEX.optional().nullable(),
    proofIpfsCid: z.string().max(255).optional().nullable(),
    proofFileSize: z.number().int().nonnegative().optional().nullable(),
    proofMimeType: z.string().max(100).optional().nullable(),
  })
  .refine((data) => data.quantity !== undefined, {
    path: ['quantity'],
    message: 'Quantity is required to complete a challenge',
  });

// ── Verify challenge ───────────────────────────────────────────────────────────

export const VerifySchema = z.object({
  verificationNotes: z.string().trim().max(2000).optional().nullable(),
});

// ── Reject challenge ───────────────────────────────────────────────────────────

export const RejectSchema = z.object({
  rejectionReason: z.string().trim().min(1, 'Rejection reason is required').max(2000),
});

// ── Update user challenge ──────────────────────────────────────────────────────

export const UpdateUserChallengeSchema = z
  .object({
    quantity: z.number().nonnegative().optional(),
    unit: z.string().trim().max(50).optional().nullable(),
    location: z.string().trim().max(200).optional().nullable(),
    latitude: z.number().min(-90).max(90).optional().nullable(),
    longitude: z.number().min(-180).max(180).optional().nullable(),
    impactDescription: z.string().trim().max(2000).optional().nullable(),
    notes: z.string().trim().max(2000).optional().nullable(),
    proofUrl: z.string().url().optional().nullable(),
  })
  .refine((data) => Object.values(data).some((v) => v !== undefined), {
    message: 'At least one field must be provided',
  });

// ── Inferred types ─────────────────────────────────────────────────────────────

export type JoinChallengeInput = z.infer<typeof JoinChallengeSchema>;
export type CompleteInput = z.infer<typeof CompleteSchema>;
export type VerifyInput = z.infer<typeof VerifySchema>;
export type RejectInput = z.infer<typeof RejectSchema>;
export type UpdateUserChallengeInput = z.infer<typeof UpdateUserChallengeSchema>;
