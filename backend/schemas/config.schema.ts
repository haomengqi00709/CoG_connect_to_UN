/**
 * AppConfig request schemas
 */
import { z } from 'zod';

// ── PUT /api/config/:key ───────────────────────────────────────────────────────

export const UpsertConfigSchema = z.object({
  value: z.unknown().refine((v) => v !== undefined, { message: '`value` is required' }),
  description: z.string().trim().max(500).optional(),
});

export type UpsertConfigInput = z.infer<typeof UpsertConfigSchema>;
