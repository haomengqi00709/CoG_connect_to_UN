/**
 * Subscription request schemas
 */
import { z } from 'zod';

// ── PUT /api/subscriptions (bulk replace) ─────────────────────────────────────

export const BulkSubscribeSchema = z.object({
  sdgIds: z.array(z.string().min(1)).max(17, 'Cannot subscribe to more than 17 SDGs').default([]),
});

export type BulkSubscribeInput = z.infer<typeof BulkSubscribeSchema>;
