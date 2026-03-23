// GROUP B: PERFORMANCE & COMPLETION METRICS
// GET /api/analytics/performance/*

import { Request, Response } from 'express';
import { query as dbQuery } from '../../config/prisma.js';

const IS_PROD = process.env.NODE_ENV === 'production';
const err = (error: unknown, msg: string, res: Response) =>
  res.status(500).json({
    success: false,
    message: msg,
    error: IS_PROD ? 'Internal server error' : (error as Error).message,
  });

/** B1: Challenge Completion Rate — GET /api/analytics/performance/completion-rate */
export const getChallengeCompletionRate = async (req: Request, res: Response) => {
  try {
    const { limit = '15' } = req.query as Record<string, string>;
    const sql = `
      SELECT c."id", c."title", c."difficulty",
             COUNT(*) AS total_joined,
             COUNT(*) FILTER (WHERE uc."completed" = true) AS completed,
             ROUND(COUNT(*) FILTER (WHERE uc."completed" = true) * 100.0::numeric / COUNT(*), 1) AS completion_rate_pct
      FROM "UserChallenge" uc
      JOIN "Challenge" c ON uc."challengeId" = c."id"
      GROUP BY c."id", c."title", c."difficulty"
      HAVING COUNT(*) >= 1
      ORDER BY completion_rate_pct DESC
      LIMIT $1
    `;
    const result = await (dbQuery as (s: string, p?: unknown[]) => Promise<Record<string, any>[]>)(
      sql,
      [parseInt(limit)],
    );
    res.json({ success: true, data: result });
  } catch (error: unknown) {
    err(error, 'Error fetching completion rate', res);
  }
};

/** B2: Completion Time Heatmap — GET /api/analytics/performance/time-heatmap */
export const getCompletionTimeHeatmap = async (req: Request, res: Response) => {
  try {
    const { days = '90' } = req.query as Record<string, string>;
    const sql = `
      SELECT EXTRACT(DOW  FROM "completedAt") AS day_of_week,
             EXTRACT(HOUR FROM "completedAt") AS hour,
             COUNT(*) AS completion_count
      FROM "UserChallenge"
      WHERE "completed" = true AND "completedAt" IS NOT NULL
        AND "completedAt" >= NOW() - make_interval(days => $1::int)
      GROUP BY day_of_week, hour ORDER BY day_of_week, hour
    `;
    const result = await (dbQuery as (s: string, p?: unknown[]) => Promise<Record<string, any>[]>)(
      sql,
      [parseInt(days)],
    );
    res.json({ success: true, data: result, params: { days } });
  } catch (error: unknown) {
    err(error, 'Error fetching time heatmap', res);
  }
};

/** B3: Verification Status Breakdown — GET /api/analytics/performance/verification-status */
export const getVerificationStatusBreakdown = async (req: Request, res: Response) => {
  try {
    const { limit = '10' } = req.query as Record<string, string>;
    const sql = `
      SELECT c."id", c."title",
             COUNT(*) FILTER (WHERE uc."completed" = true AND uc."verifiedBy" IS NOT NULL) AS verified,
             COUNT(*) FILTER (WHERE uc."completed" = true AND uc."verifiedBy" IS NULL)     AS pending_verification,
             COUNT(*) FILTER (WHERE uc."completed" = false)                                AS in_progress,
             ROUND(
               COUNT(*) FILTER (WHERE uc."verifiedBy" IS NOT NULL) * 100.0::numeric /
               NULLIF(COUNT(*) FILTER (WHERE uc."completed" = true), 0), 1
             ) AS verification_rate_pct
      FROM "UserChallenge" uc
      JOIN "Challenge" c ON uc."challengeId" = c."id"
      GROUP BY c."id", c."title"
      HAVING COUNT(*) > 0
      ORDER BY COUNT(*) DESC
      LIMIT $1
    `;
    const result = await (dbQuery as (s: string, p?: unknown[]) => Promise<Record<string, any>[]>)(
      sql,
      [parseInt(limit)],
    );
    res.json({ success: true, data: result });
  } catch (error: unknown) {
    err(error, 'Error fetching verification status', res);
  }
};

/** B4: Average Time to Complete — GET /api/analytics/performance/avg-completion-time */
export const getAverageCompletionTime = async (req: Request, res: Response) => {
  try {
    const sql = `
      SELECT c."id", c."title", c."estimatedTime" AS estimated_hours,
             COUNT(*) AS completions,
             ROUND(AVG(EXTRACT(EPOCH FROM (uc."completedAt" - uc."joinedAt")) / 3600)::numeric, 1) AS avg_hours_to_complete,
             ROUND(MIN(EXTRACT(EPOCH FROM (uc."completedAt" - uc."joinedAt")) / 3600)::numeric, 1) AS min_hours,
             ROUND(MAX(EXTRACT(EPOCH FROM (uc."completedAt" - uc."joinedAt")) / 3600)::numeric, 1) AS max_hours
      FROM "UserChallenge" uc
      JOIN "Challenge" c ON uc."challengeId" = c."id"
      WHERE uc."completed" = true
        AND uc."completedAt" IS NOT NULL
        AND uc."joinedAt" IS NOT NULL
        AND uc."completedAt" > uc."joinedAt"
      GROUP BY c."id", c."title", c."estimatedTime"
      HAVING COUNT(*) >= 1
      ORDER BY avg_hours_to_complete DESC
    `;
    const result = await (dbQuery as (s: string, p?: unknown[]) => Promise<Record<string, any>[]>)(
      sql,
    );
    res.json({ success: true, data: result });
  } catch (error: unknown) {
    err(error, 'Error fetching avg completion time', res);
  }
};
