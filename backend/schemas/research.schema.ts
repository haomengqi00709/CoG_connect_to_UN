/**
 * Research (GRE/GLG) request schemas
 */
import { z } from 'zod';
import {
  ResearchStatus,
  LessonStatus,
  SubmissionStatus,
  AudienceLevel,
  ContentSource,
} from '@prisma/client';

// ── Shared ────────────────────────────────────────────────────────────────────

const SDG_NUMBER = z.number().int().min(1).max(17);
const CUID = z.string().min(1);
const URL_OPT = z.string().url().max(2000).optional().nullable();
const DOI_OPT = z
  .string()
  .regex(/^10\.\d{4,}\/\S+$/, 'Must be a valid DOI (e.g. 10.1234/abc123)')
  .max(255)
  .optional()
  .nullable();

// ── Research Paper ────────────────────────────────────────────────────────────

export const CreateResearchPaperSchema = z.object({
  title: z.string().trim().min(3).max(500),
  authors: z.array(z.string().trim().min(1).max(200)).default([]),
  journal: z.string().trim().max(200).optional().nullable(),
  year: z
    .number()
    .int()
    .min(1900)
    .max(new Date().getFullYear() + 1)
    .optional()
    .nullable(),
  doi: DOI_OPT,
  url: URL_OPT,
  abstract: z.string().trim().max(5000).optional().nullable(),
  sdgPrimaryId: CUID.optional().nullable(),
  sdgSecondary: z.array(SDG_NUMBER).max(16).default([]),
  topicTags: z.array(z.string().trim().min(1).max(50)).max(20).default([]),
  microSummaryGeneral: z.string().trim().max(1000).optional().nullable(),
  notes: z.string().trim().max(2000).optional().nullable(), // submission notes
});

export const UpdateResearchPaperSchema = z
  .object({
    title: z.string().trim().min(3).max(500).optional(),
    authors: z.array(z.string().trim().min(1).max(200)).optional(),
    journal: z.string().trim().max(200).optional().nullable(),
    year: z
      .number()
      .int()
      .min(1900)
      .max(new Date().getFullYear() + 1)
      .optional()
      .nullable(),
    doi: DOI_OPT,
    url: URL_OPT,
    abstract: z.string().trim().max(5000).optional().nullable(),
    fullText: z.string().max(10_485_760).optional().nullable(), // 10 MB hard cap
    sdgPrimaryId: CUID.optional().nullable(),
    sdgSecondary: z.array(SDG_NUMBER).max(16).optional(),
    topicTags: z.array(z.string().trim().min(1).max(50)).max(20).optional(),
    microSummaryGeneral: z.string().trim().max(1000).optional().nullable(),
    microSummaryKids: z.string().trim().max(1000).optional().nullable(),
    microSummaryPolicy: z.string().trim().max(1000).optional().nullable(),
    actionability: z.string().trim().max(100).optional().nullable(),
    // Admin-only — status is stripped for non-admins in the route handler
    status: z.nativeEnum(ResearchStatus).optional(),
  })
  .refine((data) => Object.values(data).some((v) => v !== undefined), {
    message: 'At least one field must be provided',
  });

// ── Lesson ────────────────────────────────────────────────────────────────────

export const CreateLessonSchema = z.object({
  title: z.string().trim().min(3).max(300),
  introParagraph: z.string().trim().max(2000).optional().nullable(),
  mainSummary: z.string().trim().min(10).max(10_000),
  keyPoints: z.array(z.string().trim().min(1).max(500)).max(10).default([]),
  whyItMatters: z.string().trim().max(2000).optional().nullable(),
  audienceLevel: z.nativeEnum(AudienceLevel).default(AudienceLevel.GENERAL),
  createdBySource: z.nativeEnum(ContentSource).default(ContentSource.AI),
});

export const UpdateLessonSchema = z
  .object({
    title: z.string().trim().min(3).max(300).optional(),
    introParagraph: z.string().trim().max(2000).optional().nullable(),
    mainSummary: z.string().trim().min(10).max(10_000).optional(),
    keyPoints: z.array(z.string().trim().min(1).max(500)).max(10).optional(),
    whyItMatters: z.string().trim().max(2000).optional().nullable(),
    audienceLevel: z.nativeEnum(AudienceLevel).optional(),
    status: z.nativeEnum(LessonStatus).optional(),
  })
  .refine((data) => Object.values(data).some((v) => v !== undefined), {
    message: 'At least one field must be provided',
  });

// ── Expert Submission ─────────────────────────────────────────────────────────

export const UpdateSubmissionSchema = z.object({
  notes: z.string().trim().max(2000).optional().nullable(),
  submit: z.boolean().optional(),
});

export const ReviewSubmissionSchema = z.object({
  action: z.enum(['approve', 'reject', 'request_changes']),
  reviewNotes: z.string().trim().max(2000).optional().nullable(),
});

// ── Inferred types ────────────────────────────────────────────────────────────

export type CreateResearchPaperInput = z.infer<typeof CreateResearchPaperSchema>;
export type UpdateResearchPaperInput = z.infer<typeof UpdateResearchPaperSchema>;
export type CreateLessonInput = z.infer<typeof CreateLessonSchema>;
export type UpdateLessonInput = z.infer<typeof UpdateLessonSchema>;
export type UpdateSubmissionInput = z.infer<typeof UpdateSubmissionSchema>;
export type ReviewSubmissionInput = z.infer<typeof ReviewSubmissionSchema>;
