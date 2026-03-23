// GROUP A: ENGAGEMENT & ACTIVITY METRICS
// GET /api/analytics/engagement/*

import { Request, Response } from 'express';
import { query as dbQuery } from '../../config/prisma.js';
import { validateInterval } from '../../utils/controllerHelpers.js';

const IS_PROD = process.env.NODE_ENV === 'production';
const err = (error: unknown, msg: string, res: Response) =>
  res.status(500).json({
    success: false,
    message: msg,
    error: IS_PROD ? 'Internal server error' : (error as Error).message,
  });

/** A1: User Growth Timeline — GET /api/analytics/engagement/user-growth */
export const getUserGrowthTimeline = async (req: Request, res: Response) => {
  try {
    const interval = validateInterval(String(req.query.interval ?? 'day'));
    const days = parseInt(String(req.query.days ?? '0'), 10) || 90;
    const sql = `
      SELECT
        DATE_TRUNC($1, "createdAt") AS period,
        COUNT(*) FILTER (WHERE "userType" = 'USER')   AS new_users,
        COUNT(*) FILTER (WHERE "userType" = 'EXPERT') AS new_experts,
        COUNT(*) AS total_new,
        SUM(COUNT(*)) OVER (ORDER BY DATE_TRUNC($1, "createdAt")) AS cumulative_total
      FROM "User"
      WHERE "createdAt" >= NOW() - make_interval(days => $2::int)
      GROUP BY period
      ORDER BY period
    `;
    const result = await (dbQuery as (s: string, p?: unknown[]) => Promise<Record<string, any>[]>)(
      sql,
      [interval, days],
    );
    res.json({ success: true, data: result, params: { interval, days } });
  } catch (error: unknown) {
    err(error, 'Error fetching user growth timeline', res);
  }
};

/** A2: Challenge Difficulty Distribution — GET /api/analytics/engagement/difficulty-distribution */
export const getChallengeDifficultyDistribution = async (req: Request, res: Response) => {
  try {
    const sql = `
      SELECT "difficulty", COUNT(*) AS count,
             ROUND(COUNT(*) * 100.0::numeric / SUM(COUNT(*)) OVER (), 1) AS percentage
      FROM "Challenge" WHERE "isActive" = true GROUP BY "difficulty"
      ORDER BY CASE "difficulty"
        WHEN 'VERY_EASY' THEN 1 WHEN 'EASY' THEN 2 WHEN 'MEDIUM' THEN 3
        WHEN 'HARD' THEN 4 WHEN 'VERY_HARD' THEN 5 END
    `;
    const result = await (dbQuery as (s: string, p?: unknown[]) => Promise<Record<string, any>[]>)(
      sql,
    );
    res.json({ success: true, data: result });
  } catch (error: unknown) {
    err(error, 'Error fetching difficulty distribution', res);
  }
};

/** A3: Social Engagement Trends — GET /api/analytics/engagement/social-trends */
export const getSocialEngagementTrends = async (req: Request, res: Response) => {
  try {
    const { days = '30' } = req.query as Record<string, string>;
    const sql = `
      WITH daily_stats AS (
        SELECT DATE_TRUNC('day', "createdAt") AS period, 'posts'    AS metric, COUNT(*) AS count
        FROM "Post" WHERE "createdAt" >= NOW() - make_interval(days => $1::int) GROUP BY period
        UNION ALL
        SELECT DATE_TRUNC('day', "createdAt"), 'likes',    COUNT(*)
        FROM "Like" WHERE "createdAt" >= NOW() - make_interval(days => $1::int) GROUP BY DATE_TRUNC('day', "createdAt")
        UNION ALL
        SELECT DATE_TRUNC('day', "createdAt"), 'comments', COUNT(*)
        FROM "Comment" WHERE "createdAt" >= NOW() - make_interval(days => $1::int) GROUP BY DATE_TRUNC('day', "createdAt")
      )
      SELECT period, metric, count FROM daily_stats ORDER BY period, metric
    `;
    const result = await (dbQuery as (s: string, p?: unknown[]) => Promise<Record<string, any>[]>)(
      sql,
      [parseInt(days)],
    );
    res.json({ success: true, data: result, params: { days } });
  } catch (error: unknown) {
    err(error, 'Error fetching social engagement trends', res);
  }
};

/** A4: Impact Value Distribution — GET /api/analytics/engagement/impact-distribution */
export const getImpactValueDistribution = async (req: Request, res: Response) => {
  try {
    const sql = `
      SELECT c."title", c."impactUnit",
             COUNT(uc."id") AS total_completions,
             SUM(uc."quantity") AS total_quantity,
             AVG(uc."quantity") AS avg_quantity,
             MIN(uc."quantity") AS min_quantity,
             MAX(uc."quantity") AS max_quantity
      FROM "UserChallenge" uc
      JOIN "Challenge" c ON uc."challengeId" = c."id"
      WHERE uc."completed" = true AND uc."quantity" IS NOT NULL AND c."impactUnit" IS NOT NULL
      GROUP BY c."id", c."title", c."impactUnit"
      HAVING COUNT(uc."id") > 0
      ORDER BY total_quantity DESC
    `;
    const result = await (dbQuery as (s: string, p?: unknown[]) => Promise<Record<string, any>[]>)(
      sql,
    );
    res.json({ success: true, data: result });
  } catch (error: unknown) {
    err(error, 'Error fetching impact distribution', res);
  }
};
