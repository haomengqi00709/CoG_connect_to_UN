/**
 * OpenAPI component schemas — registered once, referenced as $ref throughout the spec.
 * Each schema is annotated with .openapi({ ... }) to add title, description, and examples.
 */
import { z } from 'zod';
import { registry } from './registry.js';

// ── Auth ──────────────────────────────────────────────────────────────────────

export const RegisterBodySchema = registry.register(
  'RegisterBody',
  z
    .object({
      email: z.string().email().openapi({ example: 'jane@example.com' }),
      username: z.string().min(3).max(50).openapi({ example: 'jane_doe' }),
      password: z.string().min(8).max(128).openapi({ example: 'SecurePass1!' }),
      name: z.string().min(1).max(200).openapi({ example: 'Jane Doe' }),
    })
    .openapi('RegisterBody'),
);

export const LoginBodySchema = registry.register(
  'LoginBody',
  z
    .object({
      email: z.string().email().openapi({ example: 'jane@example.com' }),
      password: z.string().openapi({ example: 'SecurePass1!' }),
    })
    .openapi('LoginBody'),
);

export const GoogleAuthBodySchema = registry.register(
  'GoogleAuthBody',
  z
    .object({
      credential: z.string().openapi({ description: 'Google ID token from the client SDK' }),
    })
    .openapi('GoogleAuthBody'),
);

export const RefreshBodySchema = registry.register(
  'RefreshBody',
  z
    .object({
      refresh_token: z.string().openapi({ description: 'Refresh token returned from login' }),
    })
    .openapi('RefreshBody'),
);

export const TokenResponseSchema = registry.register(
  'TokenResponse',
  z
    .object({
      access_token: z.string().openapi({ example: 'eyJhbGc...' }),
      refresh_token: z.string().openapi({ example: 'eyJhbGc...' }),
    })
    .openapi('TokenResponse'),
);

// ── User ──────────────────────────────────────────────────────────────────────

export const UserSchema = registry.register(
  'User',
  z
    .object({
      id: z.string().openapi({ example: 'cm4abc123' }),
      email: z.string().email().openapi({ example: 'jane@example.com' }),
      username: z.string().openapi({ example: 'jane_doe' }),
      name: z.string().nullable().openapi({ example: 'Jane Doe' }),
      avatarUrl: z.string().nullable().openapi({ example: 'https://example.com/avatar.jpg' }),
      bio: z.string().nullable().openapi({ example: 'SDG advocate and developer' }),
      sdgPoints: z.number().int().openapi({ example: 1250 }),
      assignedSdg: z.array(z.number().int()).openapi({ example: [13, 7, 6] }),
      isVerified: z.boolean().openapi({ example: true }),
      userType: z.enum([
        'USER',
        'EXPERT',
        'MODERATOR',
        'ANALYST',
        'ORGANIZATION',
        'RESEARCHER',
        'PARTNER',
        'ADMIN',
      ]),
      passwordSetupRequired: z.boolean(),
      googleId: z.string().nullable(),
      createdAt: z.string().datetime(),
      updatedAt: z.string().datetime(),
    })
    .openapi('User'),
);

export const UpdateProfileBodySchema = registry.register(
  'UpdateProfileBody',
  z
    .object({
      name: z.string().min(1).max(200).optional().openapi({ example: 'Jane Doe' }),
      avatarUrl: z
        .string()
        .url()
        .optional()
        .nullable()
        .openapi({ example: 'https://example.com/pic.jpg' }),
      bio: z
        .string()
        .max(500)
        .optional()
        .nullable()
        .openapi({ example: 'Passionate about SDG 13' }),
      password: z.string().min(8).max(128).optional(),
    })
    .openapi('UpdateProfileBody'),
);

// ── Post ──────────────────────────────────────────────────────────────────────

export const PostSchema = registry.register(
  'Post',
  z
    .object({
      id: z.string().openapi({ example: 'cm4post456' }),
      userId: z.string(),
      caption: z.string().openapi({ example: 'Just completed my solar energy challenge!' }),
      visibility: z.enum(['PUBLIC', 'PRIVATE']),
      isChallengePost: z.boolean(),
      challengeId: z.string().nullable(),
      sdgId: z.string().nullable(),
      isFlagged: z.boolean(),
      isHidden: z.boolean(),
      isEdited: z.boolean(),
      createdAt: z.string().datetime(),
      updatedAt: z.string().datetime(),
    })
    .openapi('Post'),
);

export const CreatePostBodySchema = registry.register(
  'CreatePostBody',
  z
    .object({
      caption: z.string().min(1).max(2000).openapi({ example: 'Planted 10 trees this weekend!' }),
      visibility: z.enum(['PUBLIC', 'PRIVATE']).default('PUBLIC'),
      sdgId: z.string().optional().nullable().openapi({ example: 'cm4sdg015' }),
      isChallengePost: z.boolean().optional().default(false),
      challengeId: z.string().optional().nullable(),
      images: z
        .array(
          z.object({
            key: z.string().openapi({ example: 'uploads/photo.jpg' }),
            url: z.string().url().optional().nullable(),
          }),
        )
        .optional(),
    })
    .openapi('CreatePostBody'),
);

export const UpdatePostBodySchema = registry.register(
  'UpdatePostBody',
  z
    .object({
      caption: z.string().min(1).max(2000).optional(),
      sdgId: z.string().optional().nullable(),
      visibility: z.enum(['PUBLIC', 'PRIVATE']).optional(),
    })
    .openapi('UpdatePostBody'),
);

// ── Social ────────────────────────────────────────────────────────────────────

export const LikeBodySchema = registry.register(
  'LikeBody',
  z
    .object({
      postId: z.string().openapi({ example: 'cm4post456' }),
    })
    .openapi('LikeBody'),
);

export const CreateCommentBodySchema = registry.register(
  'CreateCommentBody',
  z
    .object({
      postId: z.string().openapi({ example: 'cm4post456' }),
      content: z.string().min(1).max(2000).openapi({ example: 'Great work! Every action counts.' }),
      parentId: z
        .string()
        .optional()
        .nullable()
        .openapi({ description: 'Set to reply to another comment' }),
    })
    .openapi('CreateCommentBody'),
);

// ── Challenges ────────────────────────────────────────────────────────────────

export const JoinChallengeBodySchema = registry.register(
  'JoinChallengeBody',
  z
    .object({
      challengeId: z.string().openapi({ example: 'cm4chal789' }),
    })
    .openapi('JoinChallengeBody'),
);

export const CompleteChallengeBodySchema = registry.register(
  'CompleteChallengeBody',
  z
    .object({
      quantity: z.number().nonnegative().openapi({ example: 10.5 }),
      unit: z.string().optional().nullable().openapi({ example: 'kg CO₂ saved' }),
      location: z.string().optional().nullable().openapi({ example: 'Vancouver, BC, Canada' }),
      latitude: z.number().min(-90).max(90).optional().nullable().openapi({ example: 49.2827 }),
      longitude: z
        .number()
        .min(-180)
        .max(180)
        .optional()
        .nullable()
        .openapi({ example: -123.1207 }),
      impactDescription: z.string().optional().nullable(),
      notes: z.string().optional().nullable(),
      proofUrl: z.string().url().optional().nullable(),
      proofFileHash: z.string().length(64).optional().nullable(),
      proofHash: z.string().length(64).optional().nullable(),
      proofIpfsCid: z.string().optional().nullable(),
      proofFileSize: z.number().int().nonnegative().optional().nullable(),
      proofMimeType: z.string().optional().nullable().openapi({ example: 'image/jpeg' }),
    })
    .openapi('CompleteChallengeBody'),
);

export const VerifyChallengeBodySchema = registry.register(
  'VerifyChallengeBody',
  z
    .object({
      verificationNotes: z.string().optional().nullable(),
    })
    .openapi('VerifyChallengeBody'),
);

export const RejectChallengeBodySchema = registry.register(
  'RejectChallengeBody',
  z
    .object({
      rejectionReason: z
        .string()
        .min(1)
        .openapi({ example: 'Proof photo does not match the claimed action.' }),
    })
    .openapi('RejectChallengeBody'),
);

// ── Common ────────────────────────────────────────────────────────────────────

export const ErrorResponseSchema = registry.register(
  'ErrorResponse',
  z
    .object({
      success: z.literal(false),
      message: z.string(),
      errors: z
        .array(
          z.object({
            field: z.string(),
            message: z.string(),
          }),
        )
        .optional(),
    })
    .openapi('ErrorResponse'),
);

export const SuccessResponseSchema = registry.register(
  'SuccessResponse',
  z
    .object({
      success: z.literal(true),
      message: z.string().optional(),
      data: z.unknown().optional(),
    })
    .openapi('SuccessResponse'),
);
