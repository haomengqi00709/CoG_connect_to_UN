// GROUP G: GAMIFICATION & ACHIEVEMENTS
// GET /api/analytics/gamification/*

import { Request, Response } from 'express';
import { query as dbQuery } from '../../config/prisma.js';

const IS_PROD = process.env.NODE_ENV === 'production';
const err = (error: unknown, msg: string, res: Response) =>
  res.status(500).json({
    success: false,
    message: msg,
    error: IS_PROD ? 'Internal server error' : (error as Error).message,
  });

/** G1: Points Distribution Histogram — GET /api/analytics/gamification/points-distribution */
export const getPointsDistribution = async (req: Request, res: Response) => {
  try {
    const sql = `
      SELECT
        CASE
          WHEN "sdgPoints" = 0                              THEN '0'
          WHEN "sdgPoints" BETWEEN 1   AND 100              THEN '1-100'
          WHEN "sdgPoints" BETWEEN 101 AND 500              THEN '101-500'
          WHEN "sdgPoints" BETWEEN 501 AND 1000             THEN '501-1000'
          WHEN "sdgPoints" BETWEEN 1001 AND 2500            THEN '1001-2500'
          WHEN "sdgPoints" BETWEEN 2501 AND 5000            THEN '2501-5000'
          ELSE '5000+'
        END AS points_range,
        COUNT(*) AS user_count,
        ROUND(AVG("sdgPoints")::numeric, 2) AS avg_points_in_range
      FROM "User"
      GROUP BY points_range
      ORDER BY CASE points_range
        WHEN '0' THEN 1 WHEN '1-100' THEN 2 WHEN '101-500' THEN 3
        WHEN '501-1000' THEN 4 WHEN '1001-2500' THEN 5 WHEN '2501-5000' THEN 6 ELSE 7 END
    `;
    const result = await (dbQuery as (s: string, p?: unknown[]) => Promise<Record<string, any>[]>)(
      sql,
    );
    res.json({ success: true, data: result });
  } catch (error: unknown) {
    err(error, 'Error fetching points distribution', res);
  }
};

/** G2: Streak Analysis — GET /api/analytics/gamification/streaks */
export const getStreakAnalysis = async (req: Request, res: Response) => {
  try {
    const sql = `
      WITH daily_activity AS (
        SELECT "userId", DATE_TRUNC('day', "completedAt") AS activity_date
        FROM "UserChallenge" WHERE "completed" = true
        GROUP BY "userId", DATE_TRUNC('day', "completedAt")
      ),
      streaks AS (
        SELECT "userId", activity_date,
               activity_date - (ROW_NUMBER() OVER (PARTITION BY "userId" ORDER BY activity_date))::int * INTERVAL '1 day' AS streak_group
        FROM daily_activity
      ),
      streak_lengths AS (
        SELECT "userId", MIN(activity_date) AS streak_start, MAX(activity_date) AS streak_end, COUNT(*) AS streak_days
        FROM streaks GROUP BY "userId", streak_group
      )
      SELECT u."id", u."name", u."username",
             MAX(sl.streak_days)   AS longest_streak,
             ROUND(AVG(sl.streak_days)::numeric, 1) AS avg_streak,
             COUNT(sl.streak_days) AS total_streaks
      FROM "User" u
      LEFT JOIN streak_lengths sl ON u."id" = sl."userId"
      GROUP BY u."id", u."name", u."username"
      HAVING MAX(sl.streak_days) IS NOT NULL
      ORDER BY longest_streak DESC LIMIT 20
    `;
    const result = await (dbQuery as (s: string, p?: unknown[]) => Promise<Record<string, any>[]>)(
      sql,
    );
    res.json({ success: true, data: result });
  } catch (error: unknown) {
    err(error, 'Error fetching streak analysis', res);
  }
};

/** G3: Challenge Badge Eligibility — GET /api/analytics/gamification/badge-eligibility */
export const getBadgeEligibility = async (req: Request, res: Response) => {
  try {
    const { userId } = req.query as Record<string, string>;
    if (!userId)
      return res
        .status(400)
        .json({ success: false, message: 'userId query parameter is required' });

    const sql = `
      WITH user_stats AS (
        SELECT uc."userId", s."sdgNumber", s."name" AS sdg_name,
               COUNT(*) FILTER (WHERE uc."completed" = true) AS completions
        FROM "UserChallenge" uc
        JOIN "ChallengeSdgMapping" csm ON uc."challengeId" = csm."challengeId"
        JOIN "SDG" s ON csm."sdgId" = s."id"
        WHERE uc."userId" = $1
        GROUP BY uc."userId", s."sdgNumber", s."name"
      ),
      badges AS (
        SELECT "sdgNumber", sdg_name, completions,
          CASE WHEN completions >= 50 THEN 'Master'
               WHEN completions >= 25 THEN 'Expert'
               WHEN completions >= 10 THEN 'Champion'
               WHEN completions >= 5  THEN 'Supporter'
               WHEN completions >= 1  THEN 'Beginner'
               ELSE 'None' END AS current_badge,
          CASE WHEN completions >= 50 THEN 100
               WHEN completions >= 25 THEN ROUND((completions - 25) * 100.0::numeric / 25, 1)
               WHEN completions >= 10 THEN ROUND((completions - 10) * 100.0::numeric / 15, 1)
               WHEN completions >= 5  THEN ROUND((completions - 5)  * 100.0::numeric / 5, 1)
               WHEN completions >= 1  THEN ROUND((completions - 1)  * 100.0::numeric / 4, 1)
               ELSE 0 END AS progress_to_next,
          CASE WHEN completions >= 50 THEN NULL
               WHEN completions >= 25 THEN 'Master (50)'
               WHEN completions >= 10 THEN 'Expert (25)'
               WHEN completions >= 5  THEN 'Champion (10)'
               WHEN completions >= 1  THEN 'Supporter (5)'
               ELSE 'Beginner (1)' END AS next_badge
        FROM user_stats
      )
      SELECT * FROM badges ORDER BY completions DESC
    `;
    const result = await (dbQuery as (s: string, p?: unknown[]) => Promise<Record<string, any>[]>)(
      sql,
      [userId],
    );
    res.json({ success: true, data: result, userId });
  } catch (error: unknown) {
    err(error, 'Error fetching badge eligibility', res);
  }
};
