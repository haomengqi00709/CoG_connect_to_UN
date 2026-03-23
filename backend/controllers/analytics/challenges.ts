// GROUP E: CHALLENGE INSIGHTS
// GET /api/analytics/challenges/*

import { Request, Response } from 'express';
import { query as dbQuery } from '../../config/prisma.js';

const IS_PROD = process.env.NODE_ENV === 'production';
const err = (error: unknown, msg: string, res: Response) =>
  res.status(500).json({
    success: false,
    message: msg,
    error: IS_PROD ? 'Internal server error' : (error as Error).message,
  });

/** E1: Challenge Popularity Trends — GET /api/analytics/challenges/popularity-trends */
export const getChallengePopularityTrends = async (req: Request, res: Response) => {
  try {
    const { weeks = '12', limit = '10' } = req.query as Record<string, string>;
    const sql = `
      WITH top_challenges AS (
        SELECT "challengeId" FROM "UserChallenge"
        GROUP BY "challengeId" ORDER BY COUNT(*) DESC LIMIT $2
      )
      SELECT DATE_TRUNC('week', uc."joinedAt") AS week, c."id", c."title", COUNT(*) AS weekly_joins
      FROM "UserChallenge" uc
      JOIN "Challenge" c ON uc."challengeId" = c."id"
      WHERE uc."challengeId" IN (SELECT "challengeId" FROM top_challenges)
        AND uc."joinedAt" >= NOW() - make_interval(weeks => $1::int)
      GROUP BY week, c."id", c."title"
      ORDER BY week, c."title"
    `;
    const result = await (dbQuery as (s: string, p?: unknown[]) => Promise<Record<string, any>[]>)(
      sql,
      [parseInt(weeks), parseInt(limit)],
    );
    res.json({ success: true, data: result, params: { weeks, limit } });
  } catch (error: unknown) {
    err(error, 'Error fetching popularity trends', res);
  }
};

/** E2: Repeatable vs One-time Challenges — GET /api/analytics/challenges/repeatable-analysis */
export const getRepeatableAnalysis = async (req: Request, res: Response) => {
  try {
    const sql = `
      WITH uc_per_user AS (
        SELECT "challengeId", "userId",
               COUNT(*) AS total_entries,
               COUNT(*) FILTER (WHERE "completed" = true) AS completed_entries
        FROM "UserChallenge" GROUP BY "challengeId", "userId"
      )
      SELECT c."isRepeatable", c."repetitionPeriod",
             COUNT(DISTINCT c."id")             AS challenge_count,
             COALESCE(SUM(upu.total_entries),    0) AS total_joins,
             COALESCE(SUM(upu.completed_entries),0) AS total_completions,
             ROUND(COALESCE(SUM(upu.completed_entries),0) * 100.0::numeric / NULLIF(COALESCE(SUM(upu.total_entries),0),0),1) AS completion_rate_pct,
             ROUND(AVG(upu.completed_entries)::numeric, 2) AS avg_completions_per_user
      FROM "Challenge" c
      LEFT JOIN uc_per_user upu ON upu."challengeId" = c."id"
      GROUP BY c."isRepeatable", c."repetitionPeriod"
      ORDER BY c."isRepeatable" DESC, c."repetitionPeriod"
    `;
    const result = await (dbQuery as (s: string, p?: unknown[]) => Promise<Record<string, any>[]>)(
      sql,
    );
    res.json({ success: true, data: result });
  } catch (error: unknown) {
    err(error, 'Error fetching repeatable analysis', res);
  }
};

/** E3: Challenge Cost-Effectiveness — GET /api/analytics/challenges/cost-effectiveness */
export const getChallengeCostEffectiveness = async (req: Request, res: Response) => {
  try {
    const sql = `
      SELECT c."id", c."title", c."estimatedCost", c."points",
             COUNT(uc."id") FILTER (WHERE uc."completed" = true) AS completions,
             SUM(uc."quantity") AS total_impact,
             ROUND(c."points"::numeric / NULLIF(c."estimatedCost", 0), 2) AS points_per_dollar,
             ROUND(COUNT(uc."id") FILTER (WHERE uc."completed" = true)::numeric / NULLIF(c."estimatedCost", 0), 2) AS completions_per_dollar
      FROM "Challenge" c
      LEFT JOIN "UserChallenge" uc ON c."id" = uc."challengeId"
      WHERE c."estimatedCost" IS NOT NULL AND c."estimatedCost" > 0
      GROUP BY c."id", c."title", c."estimatedCost", c."points"
      ORDER BY completions_per_dollar DESC NULLS LAST
    `;
    const result = await (dbQuery as (s: string, p?: unknown[]) => Promise<Record<string, any>[]>)(
      sql,
    );
    res.json({ success: true, data: result });
  } catch (error: unknown) {
    err(error, 'Error fetching cost effectiveness', res);
  }
};

/** E4: Featured Challenge Performance — GET /api/analytics/challenges/featured-performance */
export const getFeaturedChallengePerformance = async (req: Request, res: Response) => {
  try {
    const sql = `
      WITH challenge_periods AS (
        SELECT c."id", c."title", c."createdAt", c."featuredUntil",
               CASE WHEN uc."joinedAt" < c."featuredUntil" THEN 'during_featured' ELSE 'after_featured' END AS period
        FROM "Challenge" c
        JOIN "UserChallenge" uc ON c."id" = uc."challengeId"
        WHERE c."featuredUntil" IS NOT NULL
      )
      SELECT "id", "title", period, COUNT(*) AS joins,
             DATE_TRUNC('day', MIN("createdAt"))     AS start_date,
             DATE_TRUNC('day', MAX("featuredUntil")) AS end_date
      FROM challenge_periods
      GROUP BY "id", "title", period ORDER BY "id", period
    `;
    const result = await (dbQuery as (s: string, p?: unknown[]) => Promise<Record<string, any>[]>)(
      sql,
    );
    res.json({ success: true, data: result });
  } catch (error: unknown) {
    err(error, 'Error fetching featured performance', res);
  }
};
