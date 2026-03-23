// /** SDG Impact + Social Engagement + Network (Sections 3, 4 & 8) */

import { Request, Response } from 'express';
import { query as dbQuery } from '../config/prisma.js';

const e = (error: unknown, msg: string, res: Response) =>
  res.status(500).json({ success: false, message: msg, error: (error as Error).message });

// ── SECTION 3: SDG IMPACT ANALYTICS ──────────────────────────────────────────

/** 3.1 SDG Progress Dashboard — GET /api/analytics/sdg/progress-dashboard */
export const getSDGProgressDashboard = async (req: Request, res: Response) => {
  try {
    const sql = `
      SELECT s."id", s."sdgNumber", s."name", s."color", s."description",
        COUNT(DISTINCT c."id") AS total_challenges,
        COUNT(DISTINCT uc."id") AS total_participations,
        COUNT(DISTINCT CASE WHEN uc."completed" THEN uc."id" END) AS total_completions,
        COUNT(DISTINCT uc."userId") AS unique_contributors,
        ROUND(100.0::numeric*COUNT(DISTINCT CASE WHEN uc."completed" THEN uc."id" END)/NULLIF(COUNT(DISTINCT uc."id"),0),2) AS overall_completion_rate,
        SUM(CASE WHEN uc."completed" THEN COALESCE(uc."quantity",1) ELSE 0 END) AS total_impact_units,
        COUNT(DISTINCT t."id") AS total_targets, COUNT(DISTINCT i."id") AS total_indicators,
        COUNT(DISTINCT csm."targetId") AS targets_with_challenges,
        ROUND(100.0::numeric*COUNT(DISTINCT csm."targetId")/NULLIF(COUNT(DISTINCT t."id"),0),2) AS target_coverage_pct,
        COUNT(DISTINCT p."id") AS related_posts,
        COUNT(DISTINCT CASE WHEN uc."joinedAt" >= NOW() - INTERVAL '30 days' THEN uc."id" END) AS recent_activity_30d
      FROM "SDG" s
      LEFT JOIN "Target" t ON s."id" = t."sdgId"
      LEFT JOIN "Indicator" i ON s."id" = i."sdgId"
      LEFT JOIN "ChallengeSdgMapping" csm ON s."id" = csm."sdgId"
      LEFT JOIN "Challenge" c ON csm."challengeId" = c."id" AND c."isActive" = true
      LEFT JOIN "UserChallenge" uc ON c."id" = uc."challengeId"
      LEFT JOIN "Post" p ON s."id" = p."sdgId"
      GROUP BY s."id", s."sdgNumber", s."name", s."color", s."description"
      ORDER BY s."sdgNumber"
    `;
    const result = await (dbQuery as (s: string, p?: unknown[]) => Promise<Record<string, any>[]>)(
      sql,
    );
    res.json({ success: true, data: result });
  } catch (error: unknown) {
    e(error, 'Error fetching SDG progress dashboard', res);
  }
};

/** 3.x SDG Coverage Gaps — GET /api/analytics/sdg/coverage-gaps */
export const getSDGCoverageGaps = async (req: Request, res: Response) => {
  try {
    const sql = `
      SELECT s."sdgNumber", s."name", s."color",
        COUNT(DISTINCT t."id") AS total_targets, COUNT(DISTINCT i."id") AS total_indicators,
        COUNT(DISTINCT csm."challengeId") AS challenges_mapped,
        COUNT(DISTINCT csm."targetId") AS targets_covered,
        COUNT(DISTINCT t."id") - COUNT(DISTINCT csm."targetId") AS targets_not_covered,
        ROUND(100.0::numeric*COUNT(DISTINCT csm."targetId")/NULLIF(COUNT(DISTINCT t."id"),0),1) AS target_coverage_pct,
        COUNT(DISTINCT CASE WHEN uc."completed" THEN uc."id" END) AS total_completions
      FROM "SDG" s
      LEFT JOIN "Target" t ON s."id" = t."sdgId"
      LEFT JOIN "Indicator" i ON s."id" = i."sdgId"
      LEFT JOIN "ChallengeSdgMapping" csm ON s."id" = csm."sdgId"
      LEFT JOIN "UserChallenge" uc ON csm."challengeId" = uc."challengeId"
      GROUP BY s."sdgNumber", s."name", s."color"
      ORDER BY target_coverage_pct ASC
    `;
    const result = await (dbQuery as (s: string, p?: unknown[]) => Promise<Record<string, any>[]>)(
      sql,
    );
    res.json({ success: true, data: result });
  } catch (error: unknown) {
    e(error, 'Error fetching SDG coverage gaps', res);
  }
};

// ── SECTION 4: SOCIAL ENGAGEMENT ANALYTICS ───────────────────────────────────

/** 4.1.1 Post Performance Metrics — GET /api/analytics/social/post-performance */
export const getPostPerformance = async (req: Request, res: Response) => {
  try {
    const { limit = '50', offset = '0' } = req.query as Record<string, string>;
    const sql = `
      SELECT p."id", p."caption", p."visibility", p."createdAt",
        u."username" AS author_username, u."name" AS author_name,
        c."title" AS challenge_title, s."name" AS sdg_name, s."sdgNumber", s."color" AS sdg_color,
        COUNT(DISTINCT l."id") AS total_likes, COUNT(DISTINCT com."id") AS total_comments,
        COUNT(DISTINCT com."userId") AS unique_commenters, COUNT(DISTINCT pi."id") AS image_count,
        (COUNT(DISTINCT l."id") + COUNT(DISTINCT com."id")) AS total_engagements,
        ROUND((COUNT(DISTINCT l."id")+COUNT(DISTINCT com."id"))::numeric/NULLIF(EXTRACT(DAYS FROM NOW()-p."createdAt"),0),2) AS engagements_per_day,
        EXTRACT(DAYS FROM NOW() - p."createdAt") AS days_since_posted,
        (COUNT(DISTINCT l."id") + COUNT(DISTINCT com."id") * 3) AS engagement_score,
        CASE WHEN c."id" IS NOT NULL THEN 'Challenge Post' WHEN COUNT(DISTINCT pi."id") > 0 THEN 'Image Post' ELSE 'Text Post' END AS content_type,
        COUNT(DISTINCT CASE WHEN l."createdAt" <= p."createdAt" + INTERVAL '24 hours' THEN l."id" END) +
        COUNT(DISTINCT CASE WHEN com."createdAt" <= p."createdAt" + INTERVAL '24 hours' THEN com."id" END) AS first_24hr_engagements
      FROM "Post" p
      JOIN "User" u ON p."userId" = u."id"
      LEFT JOIN "Challenge" c ON p."challengeId" = c."id"
      LEFT JOIN "ChallengeSdgMapping" csm ON c."id" = csm."challengeId"
      LEFT JOIN "SDG" s ON csm."sdgId" = s."id"
      LEFT JOIN "Like" l ON p."id" = l."postId"
      LEFT JOIN "Comment" com ON p."id" = com."postId"
      LEFT JOIN "PostImage" pi ON p."id" = pi."postId"
      WHERE p."visibility" = 'PUBLIC'::"PostVisibility"
      GROUP BY p."id", p."caption", p."visibility", p."createdAt", u."username", u."name", c."id", c."title", s."name", s."sdgNumber", s."color"
      ORDER BY engagement_score DESC, p."createdAt" DESC LIMIT $1 OFFSET $2
    `;
    const result = await (dbQuery as (s: string, p?: unknown[]) => Promise<Record<string, any>[]>)(
      sql,
      [parseInt(limit), parseInt(offset)],
    );
    res.json({
      success: true,
      data: result,
      pagination: { limit: parseInt(limit), offset: parseInt(offset) },
    });
  } catch (error: unknown) {
    e(error, 'Error fetching post performance', res);
  }
};

/** 4.2 Social Activity Summary — GET /api/analytics/social/activity-summary */
export const getSocialActivitySummary = async (req: Request, res: Response) => {
  try {
    const sql = `
      SELECT
        (SELECT COUNT(*) FROM "Post"    WHERE "visibility" = 'PUBLIC'::"PostVisibility")                           AS total_public_posts,
        (SELECT COUNT(*) FROM "Like")                                                                              AS total_likes,
        (SELECT COUNT(*) FROM "Comment")                                                                           AS total_comments,
        (SELECT COUNT(*) FROM "Follow")                                                                            AS total_follows,
        (SELECT ROUND((AVG(like_count))::numeric,2) FROM (SELECT COUNT(*) AS like_count FROM "Like" GROUP BY "postId") lc)   AS avg_likes_per_post,
        (SELECT ROUND((AVG(comment_count))::numeric,2) FROM (SELECT COUNT(*) AS comment_count FROM "Comment" GROUP BY "postId") cc) AS avg_comments_per_post,
        (SELECT COUNT(*) FROM "Post"    WHERE "createdAt" >= NOW() - INTERVAL '7 days')                            AS posts_last_7d,
        (SELECT COUNT(*) FROM "Like"    WHERE "createdAt" >= NOW() - INTERVAL '7 days')                            AS likes_last_7d,
        (SELECT COUNT(*) FROM "Comment" WHERE "createdAt" >= NOW() - INTERVAL '7 days')                            AS comments_last_7d,
        (SELECT COUNT(DISTINCT "userId") FROM "Post"    WHERE "createdAt" >= NOW() - INTERVAL '30 days')           AS active_posters_30d,
        (SELECT COUNT(DISTINCT "userId") FROM "Like"    WHERE "createdAt" >= NOW() - INTERVAL '30 days')           AS active_likers_30d,
        (SELECT COUNT(DISTINCT "userId") FROM "Comment" WHERE "createdAt" >= NOW() - INTERVAL '30 days')           AS active_commenters_30d
    `;
    const result = await (dbQuery as (s: string, p?: unknown[]) => Promise<Record<string, any>[]>)(
      sql,
    );
    res.json({ success: true, data: result[0] });
  } catch (error: unknown) {
    e(error, 'Error fetching social activity summary', res);
  }
};

/** 4.3 Top Content Creators — GET /api/analytics/social/top-creators */
export const getTopContentCreators = async (req: Request, res: Response) => {
  try {
    const { limit = '20' } = req.query as Record<string, string>;
    const sql = `
      SELECT u."id", u."username", u."name", u."userType", u."sdgPoints",
        COUNT(DISTINCT p."id") AS posts_count,
        SUM(l_count.likes)    AS total_likes_received,
        SUM(c_count.comments) AS total_comments_received,
        COUNT(DISTINCT f."followerId") AS followers,
        ROUND((COUNT(DISTINCT p."id")*5 + COALESCE(SUM(l_count.likes),0) + COALESCE(SUM(c_count.comments),0)*2)::numeric, 2) AS content_score
      FROM "User" u
      LEFT JOIN "Post" p ON u."id" = p."userId"
      LEFT JOIN LATERAL (SELECT COUNT(*) AS likes    FROM "Like"    WHERE "postId" = p."id") l_count ON true
      LEFT JOIN LATERAL (SELECT COUNT(*) AS comments FROM "Comment" WHERE "postId" = p."id") c_count ON true
      LEFT JOIN "Follow" f ON u."id" = f."followingId"
      WHERE u."deletedAt" IS NULL
      GROUP BY u."id", u."username", u."name", u."userType", u."sdgPoints"
      HAVING COUNT(DISTINCT p."id") > 0
      ORDER BY content_score DESC LIMIT $1
    `;
    const result = await (dbQuery as (s: string, p?: unknown[]) => Promise<Record<string, any>[]>)(
      sql,
      [parseInt(limit)],
    );
    res.json({ success: true, data: result });
  } catch (error: unknown) {
    e(error, 'Error fetching top content creators', res);
  }
};

// ── SECTION 8: NETWORK ANALYTICS ─────────────────────────────────────────────

/** 8.1.1 Network Overview — GET /api/analytics/network/overview */
export const getNetworkOverview = async (req: Request, res: Response) => {
  try {
    const sql = `
      WITH network_stats AS (
        SELECT
          (SELECT COUNT(*) FROM "User" WHERE "deletedAt" IS NULL) AS total_users,
          (SELECT COUNT(*) FROM "Follow") AS total_connections,
          (SELECT COUNT(*) FROM "Follow" f1 WHERE EXISTS (SELECT 1 FROM "Follow" f2 WHERE f1."followerId" = f2."followingId" AND f1."followingId" = f2."followerId")) AS mutual_connections,
          (SELECT COUNT(DISTINCT user_id) FROM (SELECT "followerId" AS user_id FROM "Follow" UNION SELECT "followingId" FROM "Follow") cu) AS connected_users,
          (SELECT COUNT(*) FROM "User" u WHERE u."deletedAt" IS NULL AND NOT EXISTS (SELECT 1 FROM "Follow" WHERE "followerId" = u."id" OR "followingId" = u."id")) AS isolated_users,
          (SELECT COUNT(DISTINCT "followingId") FROM "Follow") AS users_being_followed,
          (SELECT COUNT(DISTINCT "followerId") FROM "Follow") AS users_following_others,
          (SELECT AVG(conn_count) FROM (SELECT COUNT(*) AS conn_count FROM (SELECT "followerId" AS user_id FROM "Follow" UNION ALL SELECT "followingId" FROM "Follow") all_c GROUP BY user_id) uc) AS avg_connections_per_user
      )
      SELECT *, ROUND(100.0::numeric*total_connections/NULLIF((total_users*(total_users-1)),0),4) AS network_density_pct,
        ROUND((100.0*connected_users/NULLIF(total_users,0))::numeric,2) AS connectivity_rate_pct,
        ROUND((100.0*mutual_connections/NULLIF(total_connections,0))::numeric,2) AS reciprocity_rate_pct,
        ROUND(avg_connections_per_user::numeric,2) AS avg_connections_per_user
      FROM network_stats
    `;
    const result = await (dbQuery as (s: string, p?: unknown[]) => Promise<Record<string, any>[]>)(
      sql,
    );
    res.json({ success: true, data: result[0] });
  } catch (error: unknown) {
    e(error, 'Error fetching network overview', res);
  }
};

/** 8.1.2 User Network Centrality — GET /api/analytics/network/centrality */
export const getNetworkCentrality = async (req: Request, res: Response) => {
  try {
    const { limit = '50' } = req.query as Record<string, string>;
    const sql = `
      WITH
      follower_agg  AS (SELECT "followingId" AS user_id, COUNT(*) AS in_degree  FROM "Follow" GROUP BY "followingId"),
      following_agg AS (SELECT "followerId"  AS user_id, COUNT(*) AS out_degree FROM "Follow" GROUP BY "followerId"),
      post_agg      AS (SELECT "userId", COUNT(*) AS posts_created FROM "Post" GROUP BY "userId"),
      like_agg      AS (SELECT p."userId", COUNT(*) AS likes_received FROM "Post" p JOIN "Like" l ON l."postId" = p."id" GROUP BY p."userId"),
      comment_agg   AS (SELECT p."userId", COUNT(*) AS comments_received FROM "Post" p JOIN "Comment" c ON c."postId" = p."id" GROUP BY p."userId"),
      mutual_agg    AS (SELECT f1."followingId" AS user_id, COUNT(*) AS mutual_connections FROM "Follow" f1 JOIN "Follow" f2 ON f2."followerId" = f1."followingId" AND f2."followingId" = f1."followerId" GROUP BY f1."followingId")
      SELECT u."id", u."username", u."name", u."userType", u."sdgPoints",
        COALESCE(fi.in_degree,0) AS in_degree, COALESCE(fo.out_degree,0) AS out_degree,
        COALESCE(fi.in_degree,0)+COALESCE(fo.out_degree,0) AS total_degree,
        COALESCE(pa.posts_created,0) AS posts_created,
        COALESCE(la.likes_received,0) AS likes_received, COALESCE(ca.comments_received,0) AS comments_received,
        COALESCE(ma.mutual_connections,0) AS mutual_connections,
        ROUND((COALESCE(fi.in_degree,0)*3 + COALESCE(pa.posts_created,0)*2 + (COALESCE(la.likes_received,0)+COALESCE(ca.comments_received,0))*0.5)::numeric,2) AS centrality_score
      FROM "User" u
      LEFT JOIN follower_agg  fi ON fi.user_id  = u."id"
      LEFT JOIN following_agg fo ON fo.user_id  = u."id"
      LEFT JOIN post_agg      pa ON pa."userId" = u."id"
      LEFT JOIN like_agg      la ON la."userId" = u."id"
      LEFT JOIN comment_agg   ca ON ca."userId" = u."id"
      LEFT JOIN mutual_agg    ma ON ma.user_id  = u."id"
      WHERE u."deletedAt" IS NULL ORDER BY centrality_score DESC LIMIT $1
    `;
    const result = await (dbQuery as (s: string, p?: unknown[]) => Promise<Record<string, any>[]>)(
      sql,
      [parseInt(limit)],
    );
    res.json({ success: true, data: result });
  } catch (error: unknown) {
    e(error, 'Error fetching network centrality', res);
  }
};
