// SECTION 10: COMPARATIVE ANALYTICS
// GET /api/analytics/comparative/*

import { Request, Response } from 'express';
import { query as dbQuery } from '../../config/prisma.js';

const e = (error: unknown, msg: string, res: Response) =>
  res.status(500).json({ success: false, message: msg, error: (error as Error).message });

/** 10.1 User Percentile Rankings — GET /api/analytics/comparative/user-percentiles */
export const getUserPercentileRankings = async (req: Request, res: Response) => {
  try {
    const { limit = '100', offset = '0', userId } = req.query as Record<string, string>;

    if (userId) {
      const singleUserQuery = `
        WITH user_raw AS (
          SELECT u."id", u."username", u."userType", u."sdgPoints",
            (SELECT COUNT(*) FROM "UserChallenge" WHERE "userId" = u."id" AND "completed" = true)::int AS challenges_completed,
            (SELECT COUNT(*) FROM "Post"   WHERE "userId" = u."id")::int AS posts_count,
            (SELECT COUNT(*) FROM "Follow" WHERE "followingId" = u."id")::int AS followers,
            (SELECT COUNT(DISTINCT csm."sdgId") FROM "UserChallenge" uc2 JOIN "ChallengeSdgMapping" csm ON csm."challengeId" = uc2."challengeId" WHERE uc2."userId" = u."id")::int AS sdgs_engaged
          FROM "User" u WHERE u."id" = $1 AND u."deletedAt" IS NULL
        ),
        totals AS (SELECT COUNT(*) AS n FROM "User" WHERE "deletedAt" IS NULL),
        rankings AS (
          SELECT
            (SELECT COUNT(*) FROM "User" WHERE "deletedAt" IS NULL AND "sdgPoints" < (SELECT "sdgPoints" FROM user_raw)) AS pts_below,
            CASE WHEN (SELECT challenges_completed FROM user_raw) = 0 THEN 0
            ELSE ((SELECT n FROM totals) - (SELECT COUNT(DISTINCT "userId") FROM "UserChallenge" WHERE "completed" = true))
              + (SELECT COUNT(*) FROM (SELECT "userId", COUNT(*) AS cc FROM "UserChallenge" WHERE "completed" = true GROUP BY "userId") x WHERE x.cc < (SELECT challenges_completed FROM user_raw))
            END AS compl_below,
            CASE WHEN (SELECT posts_count FROM user_raw) = 0 THEN 0
            ELSE ((SELECT n FROM totals) - (SELECT COUNT(DISTINCT "userId") FROM "Post"))
              + (SELECT COUNT(*) FROM (SELECT "userId", COUNT(*) AS pc FROM "Post" GROUP BY "userId") x WHERE x.pc < (SELECT posts_count FROM user_raw))
            END AS posts_below,
            CASE WHEN (SELECT followers FROM user_raw) = 0 THEN 0
            ELSE ((SELECT n FROM totals) - (SELECT COUNT(DISTINCT "followingId") FROM "Follow"))
              + (SELECT COUNT(*) FROM (SELECT "followingId", COUNT(*) AS fc FROM "Follow" GROUP BY "followingId") x WHERE x.fc < (SELECT followers FROM user_raw))
            END AS followers_below
          FROM totals
        )
        SELECT r."id", r."username", r."userType", r."sdgPoints", r.challenges_completed, r.posts_count, r.followers, r.sdgs_engaged,
          ROUND((100.0::numeric*rk.pts_below       /NULLIF(t.n-1,0))::numeric,1) AS points_percentile,
          ROUND((100.0::numeric*rk.compl_below     /NULLIF(t.n-1,0))::numeric,1) AS completions_percentile,
          ROUND((100.0::numeric*rk.posts_below     /NULLIF(t.n-1,0))::numeric,1) AS posts_percentile,
          ROUND((100.0::numeric*rk.followers_below /NULLIF(t.n-1,0))::numeric,1) AS followers_percentile,
          NULL::numeric AS sdg_diversity_percentile,
          ROUND(((rk.pts_below::float/NULLIF(t.n-1,0))*0.35 + (rk.compl_below::float/NULLIF(t.n-1,0))*0.35 + (rk.posts_below::float/NULLIF(t.n-1,0))*0.15 + (rk.followers_below::float/NULLIF(t.n-1,0))*0.15)*100::numeric,1) AS overall_percentile
        FROM user_raw r CROSS JOIN totals t CROSS JOIN rankings rk
      `;
      const result = await (
        dbQuery as (s: string, p?: unknown[]) => Promise<Record<string, any>[]>
      )(singleUserQuery, [userId]);
      return res.json({ success: true, data: result });
    }

    const leaderboardQuery = `
      WITH
      challenge_agg AS (SELECT "userId", COUNT(*) FILTER (WHERE "completed" = true) AS challenges_completed FROM "UserChallenge" GROUP BY "userId"),
      post_agg      AS (SELECT "userId", COUNT(*) AS posts_count FROM "Post" GROUP BY "userId"),
      follower_agg  AS (SELECT "followingId" AS user_id, COUNT(*) AS followers FROM "Follow" GROUP BY "followingId"),
      sdg_agg       AS (SELECT uc."userId", COUNT(DISTINCT csm."sdgId") AS sdgs_engaged FROM "UserChallenge" uc JOIN "ChallengeSdgMapping" csm ON csm."challengeId" = uc."challengeId" GROUP BY uc."userId"),
      user_metrics AS (
        SELECT u."id", u."username", u."userType", u."sdgPoints",
          COALESCE(ca.challenges_completed,0) AS challenges_completed, COALESCE(pa.posts_count,0) AS posts_count,
          COALESCE(fa.followers,0) AS followers, COALESCE(sa.sdgs_engaged,0) AS sdgs_engaged
        FROM "User" u
        LEFT JOIN challenge_agg ca ON ca."userId"  = u."id"
        LEFT JOIN post_agg      pa ON pa."userId"  = u."id"
        LEFT JOIN follower_agg  fa ON fa.user_id   = u."id"
        LEFT JOIN sdg_agg       sa ON sa."userId"  = u."id"
        WHERE u."deletedAt" IS NULL
      ),
      ranked AS (
        SELECT *,
          ROUND((100*PERCENT_RANK() OVER (ORDER BY "sdgPoints"))::numeric,          1) AS points_percentile,
          ROUND((100*PERCENT_RANK() OVER (ORDER BY challenges_completed))::numeric,  1) AS completions_percentile,
          ROUND((100*PERCENT_RANK() OVER (ORDER BY posts_count))::numeric,           1) AS posts_percentile,
          ROUND((100*PERCENT_RANK() OVER (ORDER BY followers))::numeric,             1) AS followers_percentile,
          ROUND((100*PERCENT_RANK() OVER (ORDER BY sdgs_engaged))::numeric,          1) AS sdg_diversity_percentile,
          ROUND(((PERCENT_RANK() OVER (ORDER BY "sdgPoints")*0.35 + PERCENT_RANK() OVER (ORDER BY challenges_completed)*0.35 + PERCENT_RANK() OVER (ORDER BY posts_count)*0.15 + PERCENT_RANK() OVER (ORDER BY followers)*0.15)*100)::numeric,1) AS overall_percentile
        FROM user_metrics
      )
      SELECT * FROM ranked ORDER BY overall_percentile DESC LIMIT $1 OFFSET $2
    `;
    const result = await (dbQuery as (s: string, p?: unknown[]) => Promise<Record<string, any>[]>)(
      leaderboardQuery,
      [parseInt(limit), parseInt(offset)],
    );
    res.json({
      success: true,
      data: result,
      pagination: { limit: parseInt(limit), offset: parseInt(offset) },
    });
  } catch (error: unknown) {
    e(error, 'Error fetching user percentile rankings', res);
  }
};

/** 10.3 Month-over-Month Comparison — GET /api/analytics/comparative/month-over-month */
export const getMonthOverMonth = async (req: Request, res: Response) => {
  try {
    // MTD comparison: same elapsed days in current vs previous month
    const sql = `
      WITH elapsed AS (SELECT NOW() - DATE_TRUNC('month', NOW()) AS delta)
      SELECT
        json_build_object(
          'new_users',       (SELECT COUNT(*) FROM "User"          WHERE "createdAt"  >= DATE_TRUNC('month', NOW()) AND "createdAt"  < NOW()),
          'challenge_joins', (SELECT COUNT(*) FROM "UserChallenge" WHERE "joinedAt"   >= DATE_TRUNC('month', NOW()) AND "joinedAt"   < NOW()),
          'completions',     (SELECT COUNT(*) FROM "UserChallenge" WHERE "completed" = true AND "completedAt" >= DATE_TRUNC('month', NOW()) AND "completedAt" < NOW()),
          'posts',           (SELECT COUNT(*) FROM "Post"          WHERE "createdAt"  >= DATE_TRUNC('month', NOW()) AND "createdAt"  < NOW()),
          'likes',           (SELECT COUNT(*) FROM "Like"          WHERE "createdAt"  >= DATE_TRUNC('month', NOW()) AND "createdAt"  < NOW()),
          'comments',        (SELECT COUNT(*) FROM "Comment"       WHERE "createdAt"  >= DATE_TRUNC('month', NOW()) AND "createdAt"  < NOW())
        ) AS current_month,
        json_build_object(
          'new_users',       (SELECT COUNT(*) FROM "User"          WHERE "createdAt"  >= DATE_TRUNC('month', NOW()-INTERVAL '1 month') AND "createdAt"  < DATE_TRUNC('month', NOW()-INTERVAL '1 month') + (SELECT delta FROM elapsed)),
          'challenge_joins', (SELECT COUNT(*) FROM "UserChallenge" WHERE "joinedAt"   >= DATE_TRUNC('month', NOW()-INTERVAL '1 month') AND "joinedAt"   < DATE_TRUNC('month', NOW()-INTERVAL '1 month') + (SELECT delta FROM elapsed)),
          'completions',     (SELECT COUNT(*) FROM "UserChallenge" WHERE "completed" = true AND "completedAt" >= DATE_TRUNC('month', NOW()-INTERVAL '1 month') AND "completedAt" < DATE_TRUNC('month', NOW()-INTERVAL '1 month') + (SELECT delta FROM elapsed)),
          'posts',           (SELECT COUNT(*) FROM "Post"          WHERE "createdAt"  >= DATE_TRUNC('month', NOW()-INTERVAL '1 month') AND "createdAt"  < DATE_TRUNC('month', NOW()-INTERVAL '1 month') + (SELECT delta FROM elapsed)),
          'likes',           (SELECT COUNT(*) FROM "Like"          WHERE "createdAt"  >= DATE_TRUNC('month', NOW()-INTERVAL '1 month') AND "createdAt"  < DATE_TRUNC('month', NOW()-INTERVAL '1 month') + (SELECT delta FROM elapsed)),
          'comments',        (SELECT COUNT(*) FROM "Comment"       WHERE "createdAt"  >= DATE_TRUNC('month', NOW()-INTERVAL '1 month') AND "createdAt"  < DATE_TRUNC('month', NOW()-INTERVAL '1 month') + (SELECT delta FROM elapsed))
        ) AS previous_month
    `;
    const result = await (dbQuery as (s: string, p?: unknown[]) => Promise<Record<string, any>[]>)(
      sql,
    );
    res.json({ success: true, data: result[0] });
  } catch (error: unknown) {
    e(error, 'Error fetching month-over-month comparison', res);
  }
};
