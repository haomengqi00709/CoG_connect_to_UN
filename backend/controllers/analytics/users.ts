// SECTION 1: USER ANALYTICS
// GET /api/analytics/users/*

import { Request, Response } from 'express';
import { query as dbQuery } from '../../config/prisma.js';

const e = (error: unknown, msg: string, res: Response) =>
  res.status(500).json({ success: false, message: msg, error: (error as Error).message });

/** 1.1.1 User Activity Score — GET /api/analytics/users/activity-scores */
export const getUserActivityScores = async (req: Request, res: Response) => {
  try {
    const { limit = '50', offset = '0', userId } = req.query as Record<string, string>;

    if (userId) {
      const sql = `
        SELECT u."id", u."username", u."name", u."userType", u."sdgPoints", u."createdAt",
          (uc_c.joined * 10) AS challenge_score,
          (p_c.cnt * 5 + l_c.cnt * 2 + c_c.cnt * 3) AS social_score,
          (f_i.cnt * 4) AS network_score,
          (uc_v.cnt * 8) AS verification_score,
          ROUND((
            (uc_c.joined * 10) * 0.4 +
            (p_c.cnt * 5 + l_c.cnt * 2 + c_c.cnt * 3) * 0.3 +
            (f_i.cnt * 4) * 0.2 + (uc_v.cnt * 8) * 0.1
          )::numeric, 2) AS total_activity_score,
          CASE
            WHEN (uc_c.joined*10)*0.4+(p_c.cnt*5+l_c.cnt*2+c_c.cnt*3)*0.3+(f_i.cnt*4)*0.2+(uc_v.cnt*8)*0.1 >= 500 THEN 'Power User'
            WHEN (uc_c.joined*10)*0.4+(p_c.cnt*5+l_c.cnt*2+c_c.cnt*3)*0.3+(f_i.cnt*4)*0.2+(uc_v.cnt*8)*0.1 >= 250 THEN 'Active User'
            WHEN (uc_c.joined*10)*0.4+(p_c.cnt*5+l_c.cnt*2+c_c.cnt*3)*0.3+(f_i.cnt*4)*0.2+(uc_v.cnt*8)*0.1 >= 100 THEN 'Regular User'
            WHEN (uc_c.joined*10)*0.4+(p_c.cnt*5+l_c.cnt*2+c_c.cnt*3)*0.3+(f_i.cnt*4)*0.2+(uc_v.cnt*8)*0.1 > 0   THEN 'Casual User'
            ELSE 'Inactive User'
          END AS engagement_tier,
          uc_c.joined AS challenges_joined, uc_c.completed AS challenges_completed,
          p_c.cnt AS posts_created, l_c.cnt AS likes_given, c_c.cnt AS comments_made,
          f_i.cnt AS followers_count, f_o.cnt AS following_count
        FROM "User" u
        CROSS JOIN LATERAL (SELECT COUNT(*) AS joined, COUNT(*) FILTER (WHERE "completed") AS completed FROM "UserChallenge" WHERE "userId" = u."id") uc_c
        CROSS JOIN LATERAL (SELECT COUNT(*) AS cnt FROM "Post"    WHERE "userId" = u."id") p_c
        CROSS JOIN LATERAL (SELECT COUNT(*) AS cnt FROM "Like"    WHERE "userId" = u."id") l_c
        CROSS JOIN LATERAL (SELECT COUNT(*) AS cnt FROM "Comment" WHERE "userId" = u."id") c_c
        CROSS JOIN LATERAL (SELECT COUNT(*) AS cnt FROM "Follow"  WHERE "followingId" = u."id") f_i
        CROSS JOIN LATERAL (SELECT COUNT(*) AS cnt FROM "Follow"  WHERE "followerId"  = u."id") f_o
        CROSS JOIN LATERAL (SELECT COUNT(*) AS cnt FROM "UserChallenge" WHERE "verifiedBy" = u."id") uc_v
        WHERE u."id" = $1 AND u."deletedAt" IS NULL
      `;
      const result = await (
        dbQuery as (s: string, p?: unknown[]) => Promise<Record<string, any>[]>
      )(sql, [userId]);
      return res.json({ success: true, data: result });
    }

    const sql = `
      WITH
      uc_agg   AS (SELECT "userId", COUNT(*) AS joined, COUNT(*) FILTER (WHERE "completed") AS completed FROM "UserChallenge" GROUP BY "userId"),
      post_agg AS (SELECT "userId", COUNT(*) AS cnt FROM "Post"    GROUP BY "userId"),
      like_agg AS (SELECT "userId", COUNT(*) AS cnt FROM "Like"    GROUP BY "userId"),
      comm_agg AS (SELECT "userId", COUNT(*) AS cnt FROM "Comment" GROUP BY "userId"),
      f_in_agg AS (SELECT "followingId" AS user_id, COUNT(*) AS cnt FROM "Follow" GROUP BY "followingId"),
      f_out_agg AS (SELECT "followerId" AS user_id, COUNT(*) AS cnt FROM "Follow" GROUP BY "followerId"),
      ver_agg  AS (SELECT "verifiedBy" AS user_id, COUNT(*) AS cnt FROM "UserChallenge" WHERE "verifiedBy" IS NOT NULL GROUP BY "verifiedBy"),
      scored AS (
        SELECT u."id", u."username", u."name", u."userType", u."sdgPoints", u."createdAt",
          COALESCE(uc.joined, 0) * 10                                                  AS challenge_score,
          (COALESCE(pa.cnt,0)*5 + COALESCE(la.cnt,0)*2 + COALESCE(ca.cnt,0)*3)        AS social_score,
          COALESCE(fi.cnt, 0) * 4                                                      AS network_score,
          COALESCE(va.cnt, 0) * 8                                                      AS verification_score,
          ROUND((COALESCE(uc.joined,0)*10*0.4 + (COALESCE(pa.cnt,0)*5+COALESCE(la.cnt,0)*2+COALESCE(ca.cnt,0)*3)*0.3 + COALESCE(fi.cnt,0)*4*0.2 + COALESCE(va.cnt,0)*8*0.1)::numeric, 2) AS total_activity_score,
          COALESCE(uc.joined, 0) AS challenges_joined, COALESCE(uc.completed, 0) AS challenges_completed,
          COALESCE(pa.cnt,0) AS posts_created, COALESCE(la.cnt,0) AS likes_given, COALESCE(ca.cnt,0) AS comments_made,
          COALESCE(fi.cnt,0) AS followers_count, COALESCE(fo.cnt,0) AS following_count
        FROM "User" u
        LEFT JOIN uc_agg    uc ON uc."userId"  = u."id"
        LEFT JOIN post_agg  pa ON pa."userId"  = u."id"
        LEFT JOIN like_agg  la ON la."userId"  = u."id"
        LEFT JOIN comm_agg  ca ON ca."userId"  = u."id"
        LEFT JOIN f_in_agg  fi ON fi.user_id   = u."id"
        LEFT JOIN f_out_agg fo ON fo.user_id   = u."id"
        LEFT JOIN ver_agg   va ON va.user_id   = u."id"
        WHERE u."deletedAt" IS NULL
      )
      SELECT *, CASE
        WHEN total_activity_score >= 500 THEN 'Power User'
        WHEN total_activity_score >= 250 THEN 'Active User'
        WHEN total_activity_score >= 100 THEN 'Regular User'
        WHEN total_activity_score >  0   THEN 'Casual User'
        ELSE 'Inactive User' END AS engagement_tier
      FROM scored ORDER BY total_activity_score DESC LIMIT $1 OFFSET $2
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
    e(error, 'Error fetching user activity scores', res);
  }
};

/** 1.1.2 User Lifecycle Stages — GET /api/analytics/users/lifecycle */
export const getUserLifecycle = async (req: Request, res: Response) => {
  try {
    const { userId } = req.query as Record<string, string>;
    const params: unknown[] = userId ? [userId] : [];
    const userFilter = userId ? `AND u."id" = $1` : '';

    const sql = `
      WITH
      uc_agg AS (SELECT "userId", COUNT(*) AS total_challenges, COUNT(*) FILTER (WHERE "completed") AS completed_challenges FROM "UserChallenge" GROUP BY "userId"),
      post_agg    AS (SELECT "userId", COUNT(*) AS total_posts    FROM "Post"    GROUP BY "userId"),
      like_agg    AS (SELECT "userId", COUNT(*) AS total_likes    FROM "Like"    GROUP BY "userId"),
      comment_agg AS (SELECT "userId", COUNT(*) AS total_comments FROM "Comment" GROUP BY "userId"),
      user_stats AS (
        SELECT u."id", u."username", u."createdAt", u."updatedAt",
          EXTRACT(DAYS FROM NOW() - u."createdAt") AS days_since_signup,
          EXTRACT(DAYS FROM NOW() - u."updatedAt") AS days_since_last_activity,
          COALESCE(ua.total_challenges,     0) AS total_challenges,
          COALESCE(ua.completed_challenges, 0) AS completed_challenges,
          COALESCE(pa.total_posts,          0) AS total_posts,
          COALESCE(la.total_likes, 0) + COALESCE(ca.total_comments, 0) AS total_interactions
        FROM "User" u
        LEFT JOIN uc_agg      ua ON ua."userId" = u."id"
        LEFT JOIN post_agg    pa ON pa."userId" = u."id"
        LEFT JOIN like_agg    la ON la."userId" = u."id"
        LEFT JOIN comment_agg ca ON ca."userId" = u."id"
        WHERE u."deletedAt" IS NULL ${userFilter}
      )
      SELECT *,
        CASE
          WHEN days_since_last_activity > 90                         THEN 'churned'
          WHEN days_since_last_activity > 30                         THEN 'at_risk'
          WHEN total_challenges >= 10 AND total_interactions >= 20   THEN 'power_user'
          WHEN total_challenges >= 2  AND days_since_signup > 7      THEN 'active'
          WHEN (total_challenges >= 1 OR total_posts >= 1)           THEN 'active'
          WHEN days_since_signup <= 7                                THEN 'new'
          ELSE 'dormant'
        END AS lifecycle_stage,
        LEAST(100, ROUND(
          completed_challenges * 10 + total_posts * 5 + total_interactions * 2
          - GREATEST(0, days_since_last_activity - 7) * 0.5
        )::int) AS activity_score
      FROM user_stats ORDER BY days_since_signup DESC
    `;
    const result = await (dbQuery as (s: string, p?: unknown[]) => Promise<Record<string, any>[]>)(
      sql,
      params,
    );
    const stageCounts = result.reduce((acc: Record<string, number>, row) => {
      acc[row.lifecycle_stage as string] = (acc[row.lifecycle_stage as string] || 0) + 1;
      return acc;
    }, {});
    res.json({ success: true, data: result, summary: stageCounts, total: result.length });
  } catch (error: unknown) {
    e(error, 'Error fetching user lifecycle', res);
  }
};

/** 1.2.1 RFM Segmentation — GET /api/analytics/users/rfm-segments */
export const getUserRFMSegments = async (req: Request, res: Response) => {
  try {
    const sql = `
      WITH
      last_completion AS (SELECT "userId", MAX("completedAt") AS ts FROM "UserChallenge" WHERE "completed" = true GROUP BY "userId"),
      last_post AS (SELECT "userId", MAX("createdAt") AS ts FROM "Post" GROUP BY "userId"),
      freq_agg  AS (SELECT "userId", COUNT(*) AS frequency FROM "UserChallenge" WHERE "completed" = true GROUP BY "userId"),
      rfm_calc AS (
        SELECT u."id", u."username", u."userType", u."sdgPoints",
          EXTRACT(DAYS FROM NOW() - GREATEST(u."updatedAt", COALESCE(lc.ts, u."createdAt"), COALESCE(lp.ts, u."createdAt"))) AS recency_days,
          COALESCE(fa.frequency, 0) AS frequency,
          u."sdgPoints" AS monetary,
          PERCENT_RANK() OVER (ORDER BY GREATEST(u."updatedAt", COALESCE(lc.ts, u."createdAt"), COALESCE(lp.ts, u."createdAt")) DESC) AS r_score,
          PERCENT_RANK() OVER (ORDER BY COALESCE(fa.frequency, 0)) AS f_score,
          PERCENT_RANK() OVER (ORDER BY u."sdgPoints")              AS m_score
        FROM "User" u
        LEFT JOIN last_completion lc ON lc."userId" = u."id"
        LEFT JOIN last_post       lp ON lp."userId" = u."id"
        LEFT JOIN freq_agg        fa ON fa."userId" = u."id"
        WHERE u."deletedAt" IS NULL
      )
      SELECT "id", "username", "userType", recency_days, frequency, monetary,
        ROUND(r_score::numeric, 3) AS r_score, ROUND(f_score::numeric, 3) AS f_score, ROUND(m_score::numeric, 3) AS m_score,
        CASE WHEN r_score>=0.75 THEN 4 WHEN r_score>=0.5 THEN 3 WHEN r_score>=0.25 THEN 2 ELSE 1 END AS r_segment,
        CASE WHEN f_score>=0.75 THEN 4 WHEN f_score>=0.5 THEN 3 WHEN f_score>=0.25 THEN 2 ELSE 1 END AS f_segment,
        CASE WHEN m_score>=0.75 THEN 4 WHEN m_score>=0.5 THEN 3 WHEN m_score>=0.25 THEN 2 ELSE 1 END AS m_segment,
        CASE WHEN r_score>=0.75 AND f_score>=0.75 AND m_score>=0.75 THEN 'Champions'
             WHEN r_score>=0.5  AND f_score>=0.75                   THEN 'Loyal Users'
             WHEN r_score>=0.75 AND f_score<0.5                     THEN 'Potential Power Users'
             WHEN r_score>=0.5  AND m_score>=0.5                    THEN 'Active Contributors'
             WHEN r_score<0.5   AND f_score>=0.5                    THEN 'At-Risk Loyal'
             WHEN r_score<0.25  AND f_score>=0.5                    THEN 'Churning High-Value'
             WHEN r_score<0.25                                       THEN 'Lost Users'
             ELSE 'Casual Users' END AS segment_name
      FROM rfm_calc ORDER BY r_score + f_score + m_score DESC
    `;
    const result = await (dbQuery as (s: string, p?: unknown[]) => Promise<Record<string, any>[]>)(
      sql,
    );
    const segmentCounts = result.reduce((acc: Record<string, number>, row) => {
      acc[row.segment_name as string] = (acc[row.segment_name as string] || 0) + 1;
      return acc;
    }, {});
    res.json({ success: true, data: result, segment_summary: segmentCounts });
  } catch (error: unknown) {
    e(error, 'Error fetching RFM segments', res);
  }
};

/** 1.2.2 User Personas — GET /api/analytics/users/personas */
export const getUserPersonas = async (req: Request, res: Response) => {
  try {
    const sql = `
      WITH
      challenge_agg AS (
        SELECT uc."userId",
          COUNT(DISTINCT uc."challengeId")                                                                   AS total_challenges,
          COUNT(DISTINCT uc."id") FILTER (WHERE c."difficulty" IN ('EASY','VERY_EASY'))                     AS easy_challenges,
          COUNT(DISTINCT uc."id") FILTER (WHERE c."difficulty" IN ('HARD','VERY_HARD'))                     AS hard_challenges,
          COUNT(DISTINCT uc."id") FILTER (WHERE c."isRepeatable")                                           AS repeatable_challenges,
          AVG(ABS(EXTRACT(DAYS FROM uc."completedAt" - uc."joinedAt"))) FILTER (WHERE uc."completed")       AS avg_days_to_complete
        FROM "UserChallenge" uc JOIN "Challenge" c ON c."id" = uc."challengeId" GROUP BY uc."userId"
      ),
      sdg_agg      AS (SELECT uc."userId", COUNT(DISTINCT csm."sdgId") AS sdgs_engaged FROM "UserChallenge" uc JOIN "ChallengeSdgMapping" csm ON csm."challengeId" = uc."challengeId" GROUP BY uc."userId"),
      post_agg     AS (SELECT "userId", COUNT(*) AS posts_count    FROM "Post"    GROUP BY "userId"),
      like_agg     AS (SELECT "userId", COUNT(*) AS likes_count    FROM "Like"    GROUP BY "userId"),
      comment_agg  AS (SELECT "userId", COUNT(*) AS comments_count FROM "Comment" GROUP BY "userId"),
      follower_agg AS (SELECT "followingId" AS user_id, COUNT(*) AS followers FROM "Follow" GROUP BY "followingId"),
      verify_agg   AS (SELECT "verifiedBy" AS user_id, COUNT(*) AS verifications_done FROM "UserChallenge" WHERE "verifiedBy" IS NOT NULL GROUP BY "verifiedBy")
      SELECT u."id", u."username", u."userType",
        COALESCE(ca.total_challenges,0) AS total_challenges, COALESCE(ca.easy_challenges,0) AS easy_challenges,
        COALESCE(ca.hard_challenges,0) AS hard_challenges,   COALESCE(ca.repeatable_challenges,0) AS repeatable_challenges,
        COALESCE(pa.posts_count,0)     AS posts_count,       COALESCE(la.likes_count,0) AS likes_count,
        COALESCE(coma.comments_count,0) AS comments_count,   COALESCE(fa.followers,0) AS followers,
        COALESCE(sa.sdgs_engaged,0)    AS sdgs_engaged,      COALESCE(va.verifications_done,0) AS verifications_done,
        ca.avg_days_to_complete,
        CASE
          WHEN u."userType" = 'EXPERT' AND COALESCE(va.verifications_done,0) >= 5 THEN 'Expert Verifier'
          WHEN COALESCE(ca.total_challenges,0) >= 10 AND COALESCE(pa.posts_count,0) < 3 THEN 'Challenge Completionist'
          WHEN COALESCE(pa.posts_count,0) >= 5 AND (COALESCE(la.likes_count,0)+COALESCE(coma.comments_count,0)) >= 15 THEN 'Social Advocate'
          WHEN COALESCE(ca.total_challenges,0) >= 5 AND COALESCE(sa.sdgs_engaged,0) <= 3 THEN 'SDG Specialist'
          WHEN COALESCE(sa.sdgs_engaged,0) >= 8 THEN 'SDG Generalist'
          WHEN COALESCE(fa.followers,0) >= 10 OR (COALESCE(pa.posts_count,0)+COALESCE(coma.comments_count,0)) >= 20 THEN 'Community Builder'
          WHEN ca.avg_days_to_complete <= 3 AND COALESCE(ca.total_challenges,0) >= 5 THEN 'Quick Completor'
          WHEN ca.avg_days_to_complete > 7 AND COALESCE(ca.hard_challenges,0) >= COALESCE(ca.total_challenges,0)*0.5 THEN 'Thoughtful Participant'
          WHEN COALESCE(ca.repeatable_challenges,0) >= COALESCE(ca.total_challenges,0)*0.5 AND COALESCE(ca.total_challenges,0) >= 5 THEN 'Habit Builder'
          WHEN COALESCE(ca.total_challenges,0) <= 3 AND COALESCE(pa.posts_count,0) <= 2 THEN 'Casual Participant'
          ELSE 'New User' END AS persona
      FROM "User" u
      LEFT JOIN challenge_agg  ca   ON ca."userId"  = u."id"
      LEFT JOIN sdg_agg        sa   ON sa."userId"  = u."id"
      LEFT JOIN post_agg       pa   ON pa."userId"  = u."id"
      LEFT JOIN like_agg       la   ON la."userId"  = u."id"
      LEFT JOIN comment_agg    coma ON coma."userId" = u."id"
      LEFT JOIN follower_agg   fa   ON fa.user_id   = u."id"
      LEFT JOIN verify_agg     va   ON va.user_id   = u."id"
      WHERE u."deletedAt" IS NULL ORDER BY total_challenges DESC
    `;
    const result = await (dbQuery as (s: string, p?: unknown[]) => Promise<Record<string, any>[]>)(
      sql,
    );
    const personaCounts = result.reduce((acc: Record<string, number>, row) => {
      acc[row.persona as string] = (acc[row.persona as string] || 0) + 1;
      return acc;
    }, {});
    res.json({ success: true, data: result, persona_summary: personaCounts });
  } catch (error: unknown) {
    e(error, 'Error fetching user personas', res);
  }
};

/** 1.3.2 User Influence Scores — GET /api/analytics/users/influence-scores */
export const getUserInfluenceScores = async (req: Request, res: Response) => {
  try {
    const { limit = '50' } = req.query as Record<string, string>;
    const sql = `
      WITH
      follower_agg  AS (SELECT "followingId" AS user_id, COUNT(*) AS followers FROM "Follow" GROUP BY "followingId"),
      following_agg AS (SELECT "followerId" AS user_id, COUNT(*) AS following FROM "Follow" GROUP BY "followerId"),
      post_agg      AS (SELECT "userId", COUNT(*) AS posts_created FROM "Post" GROUP BY "userId"),
      like_agg      AS (SELECT p."userId", COUNT(*) AS total_likes_received FROM "Post" p JOIN "Like" l ON l."postId" = p."id" GROUP BY p."userId"),
      comment_agg   AS (SELECT p."userId", COUNT(*) AS total_comments_received FROM "Post" p JOIN "Comment" c ON c."postId" = p."id" GROUP BY p."userId"),
      verify_agg    AS (SELECT "verifiedBy" AS user_id, COUNT(*) AS verifications_performed FROM "UserChallenge" WHERE "verifiedBy" IS NOT NULL GROUP BY "verifiedBy"),
      challenge_agg AS (SELECT "userId", COUNT(*) AS challenges_completed FROM "UserChallenge" WHERE "completed" = true GROUP BY "userId"),
      scored AS (
        SELECT u."id", u."username", u."name", u."userType",
          COALESCE(fa.followers,0) AS followers, COALESCE(fg.following,0) AS following,
          ROUND(COALESCE(fa.followers,0)::numeric/NULLIF(COALESCE(fg.following,0),0),2) AS follower_ratio,
          COALESCE(pa.posts_created,0) AS posts_created,
          COALESCE(la.total_likes_received,0) AS total_likes_received,
          COALESCE(ca.total_comments_received,0) AS total_comments_received,
          ROUND((COALESCE(la.total_likes_received,0)+COALESCE(ca.total_comments_received,0)*2)::numeric/NULLIF(COALESCE(pa.posts_created,0),0),2) AS avg_engagement_per_post,
          COALESCE(va.verifications_performed,0) AS verifications_performed,
          COALESCE(cha.challenges_completed,0) AS challenges_completed,
          ROUND((COALESCE(fa.followers,0)*2 + COALESCE(pa.posts_created,0)*5 + (COALESCE(la.total_likes_received,0)+COALESCE(ca.total_comments_received,0)*2)*0.5 + COALESCE(va.verifications_performed,0)*10 + COALESCE(cha.challenges_completed,0)*3)::numeric,2) AS influence_score
        FROM "User" u
        LEFT JOIN follower_agg  fa  ON fa.user_id  = u."id"
        LEFT JOIN following_agg fg  ON fg.user_id  = u."id"
        LEFT JOIN post_agg      pa  ON pa."userId" = u."id"
        LEFT JOIN like_agg      la  ON la."userId" = u."id"
        LEFT JOIN comment_agg   ca  ON ca."userId" = u."id"
        LEFT JOIN verify_agg    va  ON va.user_id  = u."id"
        LEFT JOIN challenge_agg cha ON cha."userId"= u."id"
        WHERE u."deletedAt" IS NULL
      )
      SELECT *, CASE
        WHEN influence_score >= 500 THEN 'Mega Influencer'  WHEN influence_score >= 250 THEN 'Macro Influencer'
        WHEN influence_score >= 100 THEN 'Micro Influencer' WHEN influence_score > 0   THEN 'Nano Influencer'
        ELSE 'No Influence' END AS influence_tier
      FROM scored ORDER BY influence_score DESC LIMIT $1
    `;
    const result = await (dbQuery as (s: string, p?: unknown[]) => Promise<Record<string, any>[]>)(
      sql,
      [parseInt(limit)],
    );
    res.json({ success: true, data: result });
  } catch (error: unknown) {
    e(error, 'Error fetching user influence scores', res);
  }
};
