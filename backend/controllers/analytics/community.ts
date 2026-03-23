// GROUP D: USER & COMMUNITY INSIGHTS
// GET /api/analytics/community/*

import { Request, Response } from 'express';
import { query as dbQuery } from '../../config/prisma.js';

const IS_PROD = process.env.NODE_ENV === 'production';
const err = (error: unknown, msg: string, res: Response) =>
  res.status(500).json({
    success: false,
    message: msg,
    error: IS_PROD ? 'Internal server error' : (error as Error).message,
  });

/** D1: Top Contributors by SDG — GET /api/analytics/community/top-contributors-sdg */
export const getTopContributorsBySDG = async (req: Request, res: Response) => {
  try {
    const { sdg_id, limit = '5' } = req.query as Record<string, string>;
    let sql: string, params: unknown[];

    if (sdg_id) {
      sql = `
        SELECT u."id" AS user_id, u."name", u."username",
               COUNT(uc."id") AS total_completions, SUM(c."points") AS total_points
        FROM "User" u
        JOIN "UserChallenge" uc ON u."id" = uc."userId"
        JOIN "ChallengeSdgMapping" csm ON uc."challengeId" = csm."challengeId"
        JOIN "Challenge" c ON uc."challengeId" = c."id"
        WHERE uc."completed" = true AND csm."sdgId" = $1 AND csm."isPrimary" = true
        GROUP BY u."id", u."name", u."username"
        HAVING COUNT(uc."id") > 0
        ORDER BY total_completions DESC, total_points DESC
        LIMIT $2
      `;
      params = [sdg_id, parseInt(limit)];
    } else {
      sql = `
        WITH top_users AS (
          SELECT "id", "name", "username" FROM "User" ORDER BY "sdgPoints" DESC LIMIT $1
        ),
        user_sdg_contributions AS (
          SELECT u."id", u."name", u."username", s."sdgNumber", s."name" AS sdg_name, COUNT(*) AS contributions
          FROM top_users u
          LEFT JOIN "UserChallenge" uc ON u."id" = uc."userId" AND uc."completed" = true
          LEFT JOIN "ChallengeSdgMapping" csm ON uc."challengeId" = csm."challengeId"
          LEFT JOIN "SDG" s ON csm."sdgId" = s."id"
          GROUP BY u."id", u."name", u."username", s."sdgNumber", s."name"
        )
        SELECT "id", "name", "username", "sdgNumber", sdg_name, COALESCE(contributions, 0) AS contributions
        FROM user_sdg_contributions ORDER BY "name", "sdgNumber"
      `;
      params = [parseInt(limit)];
    }

    const result = await (dbQuery as (s: string, p?: unknown[]) => Promise<Record<string, any>[]>)(
      sql,
      params,
    );
    res.json({ success: true, data: result });
  } catch (error: unknown) {
    err(error, 'Error fetching top contributors by SDG', res);
  }
};

/** D2: Follow Network Metrics — GET /api/analytics/community/network-metrics */
export const getFollowNetworkMetrics = async (req: Request, res: Response) => {
  try {
    const sql = `
      WITH network_stats AS (
        SELECT COUNT(*) AS total_follows,
               COUNT(DISTINCT "followerId")  AS active_followers,
               COUNT(DISTINCT "followingId") AS users_being_followed,
               (SELECT COUNT(*) FROM "User") AS total_users
        FROM "Follow"
      ),
      top_influencers AS (
        SELECT u."id", u."name", u."username", u."avatarUrl", COUNT(*) AS follower_count
        FROM "Follow" f JOIN "User" u ON f."followingId" = u."id"
        GROUP BY u."id", u."name", u."username", u."avatarUrl"
        ORDER BY follower_count DESC LIMIT 10
      ),
      most_active AS (
        SELECT u."id", u."name", u."username", u."avatarUrl", COUNT(*) AS following_count
        FROM "Follow" f JOIN "User" u ON f."followerId" = u."id"
        GROUP BY u."id", u."name", u."username", u."avatarUrl"
        ORDER BY following_count DESC LIMIT 10
      )
      SELECT
        (SELECT json_build_object(
          'total_follows', total_follows, 'active_followers', active_followers,
          'users_being_followed', users_being_followed, 'total_users', total_users,
          'network_density', ROUND(total_follows::numeric / NULLIF((total_users * (total_users - 1)), 0), 4)
        ) FROM network_stats) AS network_stats,
        (SELECT json_agg(row_to_json(top_influencers.*)) FROM top_influencers) AS top_influencers,
        (SELECT json_agg(row_to_json(most_active.*))     FROM most_active)     AS most_active_followers
    `;
    const result = await (dbQuery as (s: string, p?: unknown[]) => Promise<Record<string, any>[]>)(
      sql,
    );
    res.json({ success: true, data: result[0] });
  } catch (error: unknown) {
    err(error, 'Error fetching network metrics', res);
  }
};

/** D3: User Retention Cohort Analysis — GET /api/analytics/community/cohort-retention */
export const getCohortRetention = async (req: Request, res: Response) => {
  try {
    const { months = '6' } = req.query as Record<string, string>;
    const sql = `
      WITH cohorts AS (
        SELECT DATE_TRUNC('month', "createdAt") AS cohort_month, "id" AS user_id
        FROM "User" WHERE "createdAt" >= NOW() - make_interval(months => $1::int)
      ),
      cohort_sizes AS (SELECT cohort_month, COUNT(*) AS cohort_size FROM cohorts GROUP BY cohort_month),
      cohort_activity AS (
        SELECT uc.cohort_month,
               DATE_TRUNC('month', ucr."completedAt")                                 AS activity_month,
               EXTRACT(MONTH FROM AGE(ucr."completedAt", uc.cohort_month))             AS months_since_signup,
               COUNT(DISTINCT ucr."userId")                                            AS active_users
        FROM cohorts uc
        LEFT JOIN "UserChallenge" ucr ON uc.user_id = ucr."userId" AND ucr."completed" = true
        GROUP BY uc.cohort_month, activity_month, months_since_signup
      )
      SELECT ca.cohort_month, ca.months_since_signup, ca.active_users, cs.cohort_size,
             ROUND(ca.active_users * 100.0::numeric / NULLIF(cs.cohort_size, 0), 1) AS retention_rate
      FROM cohort_activity ca
      JOIN cohort_sizes cs ON cs.cohort_month = ca.cohort_month
      WHERE ca.cohort_month IS NOT NULL
      ORDER BY ca.cohort_month DESC, ca.months_since_signup ASC
    `;
    const result = await (dbQuery as (s: string, p?: unknown[]) => Promise<Record<string, any>[]>)(
      sql,
      [parseInt(months)],
    );
    res.json({ success: true, data: result });
  } catch (error: unknown) {
    err(error, 'Error fetching cohort retention', res);
  }
};

/** D4: User Type Comparison — GET /api/analytics/community/user-type-comparison */
export const getUserTypeComparison = async (req: Request, res: Response) => {
  try {
    const sql = `
      WITH uc_agg AS (
        SELECT "userId", COUNT(*) AS completions FROM "UserChallenge" WHERE "completed" = true GROUP BY "userId"
      ),
      post_agg AS (
        SELECT "userId", COUNT(*) AS posts FROM "Post" GROUP BY "userId"
      )
      SELECT u."userType", u."sdgPoints" AS avg_points,
             COALESCE(ua.completions, 0) AS avg_completions, COALESCE(pa.posts, 0) AS avg_posts
      FROM "User" u
      LEFT JOIN uc_agg ua ON ua."userId" = u."id"
      LEFT JOIN post_agg pa ON pa."userId" = u."id"
      ORDER BY u."userType"
    `;
    const result = await (dbQuery as (s: string, p?: unknown[]) => Promise<Record<string, any>[]>)(
      sql,
    );

    const aggregated: Record<
      string,
      {
        user_type: string;
        total_users: number;
        total_points: number;
        total_completions: number;
        total_posts: number;
      }
    > = {};
    result.forEach((row) => {
      if (!aggregated[row.userType])
        aggregated[row.userType] = {
          user_type: row.userType,
          total_users: 0,
          total_points: 0,
          total_completions: 0,
          total_posts: 0,
        };
      aggregated[row.userType].total_users++;
      aggregated[row.userType].total_points += parseFloat(row.avg_points);
      aggregated[row.userType].total_completions += parseInt(row.avg_completions);
      aggregated[row.userType].total_posts += parseInt(row.avg_posts);
    });

    const finalResult = Object.values(aggregated).map((a) => ({
      user_type: a.user_type,
      total_users: a.total_users,
      avg_points: (a.total_points / a.total_users).toFixed(2),
      avg_completions: (a.total_completions / a.total_users).toFixed(2),
      avg_posts: (a.total_posts / a.total_users).toFixed(2),
    }));
    res.json({ success: true, data: finalResult });
  } catch (error: unknown) {
    err(error, 'Error fetching user type comparison', res);
  }
};

/** D5: Network Graph Data — GET /api/analytics/community/network-graph */
export const getNetworkGraphData = async (req: Request, res: Response) => {
  try {
    const limit = Math.min(parseInt(String(req.query.limit ?? '0'), 10) || 80, 200);
    const sql = `
      WITH
      follower_agg  AS (SELECT "followingId" AS user_id, COUNT(*) AS in_degree  FROM "Follow" GROUP BY "followingId"),
      following_agg AS (SELECT "followerId"  AS user_id, COUNT(*) AS out_degree FROM "Follow" GROUP BY "followerId"),
      ranked_users AS (
        SELECT u."id", u."username", u."name", u."userType", u."sdgPoints",
               COALESCE(fi.in_degree,  0)                              AS in_degree,
               COALESCE(fo.out_degree, 0)                              AS out_degree,
               COALESCE(fi.in_degree, 0) + COALESCE(fo.out_degree, 0) AS total_degree
        FROM "User" u
        LEFT JOIN follower_agg  fi ON fi.user_id = u."id"
        LEFT JOIN following_agg fo ON fo.user_id = u."id"
        WHERE u."deletedAt" IS NULL
        ORDER BY total_degree DESC LIMIT $1
      )
      SELECT
        (SELECT json_agg(json_build_object(
          'id', ru."id", 'username', COALESCE(ru."username", ru."name", 'user_' || ru."id"),
          'user_type', ru."userType", 'sdg_points', COALESCE(ru."sdgPoints", 0),
          'in_degree', ru.in_degree, 'out_degree', ru.out_degree, 'total_degree', ru.total_degree
        )) FROM ranked_users ru) AS nodes,
        (SELECT json_agg(json_build_object('source', f."followerId", 'target', f."followingId"))
         FROM "Follow" f
         WHERE f."followerId"  IN (SELECT "id" FROM ranked_users)
           AND f."followingId" IN (SELECT "id" FROM ranked_users)) AS edges
    `;
    const result = await (dbQuery as (s: string, p?: unknown[]) => Promise<Record<string, any>[]>)(
      sql,
      [limit],
    );
    const row = result[0];
    res.json({ success: true, data: { nodes: row.nodes || [], edges: row.edges || [] } });
  } catch (error: unknown) {
    err(error, 'Error fetching network graph data', res);
  }
};
