// /** Challenge Analytics + Predictive (Sections 2 & 9) */

import { Request, Response } from 'express';
import { query as dbQuery } from '../config/prisma.js';

const e = (error: unknown, msg: string, res: Response) =>
  res.status(500).json({ success: false, message: msg, error: (error as Error).message });

// ── SECTION 2: CHALLENGE ANALYTICS ───────────────────────────────────────────

/** 2.1.1 Challenge Completion Rate (detailed) — GET /api/analytics/challenges/completion-rate-detail */
export const getChallengeCompletionRateDetail = async (req: Request, res: Response) => {
  try {
    const { limit = '50', offset = '0', difficulty } = req.query as Record<string, string>;
    const params: (string | number)[] = [parseInt(limit), parseInt(offset)];
    let difficultyFilter = '';
    if (difficulty) {
      params.push(difficulty);
      difficultyFilter = `AND c."difficulty" = $${params.length}::"Difficulty"`;
    }

    const sql = `
      SELECT c."id", c."challengeNumber", c."title", c."difficulty", c."points", c."ageGroup", c."isRepeatable",
        COUNT(DISTINCT uc."id") AS total_participants,
        COUNT(DISTINCT CASE WHEN uc."completed" THEN uc."id" END) AS total_completions,
        COUNT(DISTINCT CASE WHEN NOT uc."completed" THEN uc."id" END) AS in_progress,
        ROUND(100.0::numeric * COUNT(DISTINCT CASE WHEN uc."completed" THEN uc."id" END) / NULLIF(COUNT(DISTINCT uc."id"),0), 2) AS completion_rate_pct,
        ROUND(AVG(ABS(EXTRACT(DAYS FROM uc."completedAt" - uc."joinedAt"))) FILTER (WHERE uc."completed")::numeric, 1) AS avg_days_to_complete,
        PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY ABS(EXTRACT(DAYS FROM uc."completedAt" - uc."joinedAt"))) FILTER (WHERE uc."completed") AS median_days_to_complete,
        MIN(ABS(EXTRACT(DAYS FROM uc."completedAt" - uc."joinedAt"))) FILTER (WHERE uc."completed") AS fastest_days,
        ROUND(100.0::numeric * COUNT(DISTINCT CASE WHEN NOT uc."completed" AND EXTRACT(DAYS FROM NOW() - uc."joinedAt") > 30 THEN uc."id" END) / NULLIF(COUNT(DISTINCT uc."id"),0), 2) AS abandonment_rate_pct,
        ROUND(100.0::numeric * COUNT(DISTINCT CASE WHEN uc."verifiedAt" IS NOT NULL THEN uc."id" END) / NULLIF(COUNT(DISTINCT CASE WHEN uc."completed" THEN uc."id" END),0), 2) AS verification_rate_pct,
        STRING_AGG(DISTINCT s."sdgNumber"::text || '. ' || s."name", ', ') AS related_sdgs,
        COUNT(DISTINCT csm."sdgId") AS sdg_count
      FROM "Challenge" c
      LEFT JOIN "UserChallenge" uc ON c."id" = uc."challengeId"
      LEFT JOIN "ChallengeSdgMapping" csm ON c."id" = csm."challengeId"
      LEFT JOIN "SDG" s ON csm."sdgId" = s."id"
      WHERE c."isActive" = true ${difficultyFilter}
      GROUP BY c."id", c."challengeNumber", c."title", c."difficulty", c."points", c."ageGroup", c."isRepeatable"
      ORDER BY completion_rate_pct DESC NULLS LAST, total_participants DESC
      LIMIT $1 OFFSET $2
    `;
    const result = await (dbQuery as (s: string, p?: unknown[]) => Promise<Record<string, any>[]>)(
      sql,
      params,
    );
    res.json({
      success: true,
      data: result,
      pagination: { limit: parseInt(limit), offset: parseInt(offset) },
    });
  } catch (error: unknown) {
    e(error, 'Error fetching challenge completion rates', res);
  }
};

/** 2.1.2 Challenge Difficulty Analysis — GET /api/analytics/challenges/difficulty-analysis */
export const getChallengeDifficultyAnalysis = async (req: Request, res: Response) => {
  try {
    const sql = `
      WITH challenge_stats AS (
        SELECT c."difficulty", c."id", c."points",
          COUNT(DISTINCT uc."id") AS participants,
          COUNT(DISTINCT CASE WHEN uc."completed" THEN uc."id" END) AS completions,
          AVG(ABS(EXTRACT(DAYS FROM uc."completedAt" - uc."joinedAt"))) FILTER (WHERE uc."completed") AS avg_days,
          COUNT(DISTINCT CASE WHEN NOT uc."completed" AND EXTRACT(DAYS FROM NOW() - uc."joinedAt") > 30 THEN uc."id" END) AS abandonments
        FROM "Challenge" c
        LEFT JOIN "UserChallenge" uc ON c."id" = uc."challengeId"
        GROUP BY c."difficulty", c."id", c."points"
      )
      SELECT "difficulty",
        COUNT(*) AS total_challenges, SUM(participants) AS total_participants, SUM(completions) AS total_completions,
        ROUND(100.0::numeric*SUM(completions)/NULLIF(SUM(participants),0),2) AS avg_completion_rate,
        ROUND(AVG(avg_days)::numeric,1) AS avg_completion_days, SUM(abandonments) AS total_abandonments,
        ROUND(100.0::numeric*SUM(abandonments)/NULLIF(SUM(participants),0),2) AS abandonment_rate,
        ROUND(AVG("points")::numeric,0) AS avg_points_awarded,
        ROUND((AVG("points")/NULLIF(AVG(avg_days),0))::numeric,2) AS points_per_day_ratio
      FROM challenge_stats GROUP BY "difficulty"
      ORDER BY CASE "difficulty" WHEN 'VERY_EASY' THEN 1 WHEN 'EASY' THEN 2 WHEN 'MEDIUM' THEN 3 WHEN 'HARD' THEN 4 WHEN 'VERY_HARD' THEN 5 END
    `;
    const result = await (dbQuery as (s: string, p?: unknown[]) => Promise<Record<string, any>[]>)(
      sql,
    );
    res.json({ success: true, data: result });
  } catch (error: unknown) {
    e(error, 'Error fetching difficulty analysis', res);
  }
};

/** 2.1.3 Challenge Popularity Ranking — GET /api/analytics/challenges/popularity-ranking */
export const getChallengePopularityRanking = async (req: Request, res: Response) => {
  try {
    const { limit = '50', offset = '0' } = req.query as Record<string, string>;
    const sql = `
      SELECT c."id", c."challengeNumber", c."title", c."difficulty", c."points", c."isRepeatable",
        s."sdgNumber", s."name" AS sdg_name,
        COUNT(DISTINCT uc."id") AS total_joins,
        COUNT(DISTINCT CASE WHEN uc."completed" THEN uc."id" END) AS total_completions,
        COUNT(DISTINCT uc."userId") AS unique_users,
        COUNT(DISTINCT p."id")  AS related_posts,
        COUNT(DISTINCT l."id")  AS total_likes_on_posts,
        COUNT(DISTINCT com."id") AS total_comments_on_posts,
        MIN(uc."joinedAt")      AS first_participation,
        MAX(uc."completedAt")   AS last_completion,
        (COUNT(DISTINCT uc."id")*10 + COUNT(DISTINCT CASE WHEN uc."completed" THEN uc."id" END)*20 +
         COUNT(DISTINCT p."id")*15 + COUNT(DISTINCT l."id")*2 + COUNT(DISTINCT com."id")*5) AS popularity_score,
        COUNT(DISTINCT CASE WHEN uc."joinedAt" >= NOW() - INTERVAL '30 days' THEN uc."id" END) AS joins_last_30_days
      FROM "Challenge" c
      LEFT JOIN "UserChallenge" uc ON c."id" = uc."challengeId"
      LEFT JOIN "ChallengeSdgMapping" csm ON c."id" = csm."challengeId"
      LEFT JOIN "SDG" s ON csm."sdgId" = s."id"
      LEFT JOIN "Post" p ON c."id" = p."challengeId"
      LEFT JOIN "Like" l ON p."id" = l."postId"
      LEFT JOIN "Comment" com ON p."id" = com."postId"
      GROUP BY c."id", c."challengeNumber", c."title", c."difficulty", c."points", c."isRepeatable", s."sdgNumber", s."name"
      ORDER BY popularity_score DESC LIMIT $1 OFFSET $2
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
    e(error, 'Error fetching popularity ranking', res);
  }
};

// ── SECTION 9: PREDICTIVE ANALYTICS ──────────────────────────────────────────

/** 9.1 Churn Risk Prediction — GET /api/analytics/predictive/churn-risk */
export const getChurnRiskPrediction = async (req: Request, res: Response) => {
  try {
    const sql = `
      WITH user_activity AS (
        SELECT u."id", u."username", u."userType", u."sdgPoints", u."createdAt", u."updatedAt",
          EXTRACT(DAYS FROM NOW() - u."updatedAt") AS days_inactive,
          EXTRACT(DAYS FROM NOW() - u."createdAt") AS account_age_days,
          COUNT(DISTINCT uc."id") AS total_challenges,
          COUNT(DISTINCT CASE WHEN uc."completed" THEN uc."id" END) AS completed_challenges,
          COUNT(DISTINCT p."id") AS total_posts,
          COUNT(DISTINCT l."id") AS total_likes, COUNT(DISTINCT c."id") AS total_comments,
          COUNT(DISTINCT CASE WHEN uc."joinedAt" >= NOW() - INTERVAL '30 days' THEN uc."id" END) AS challenges_last_30d,
          COUNT(DISTINCT CASE WHEN p."createdAt" >= NOW() - INTERVAL '30 days' THEN p."id" END) AS posts_last_30d
        FROM "User" u
        LEFT JOIN "UserChallenge" uc ON u."id" = uc."userId"
        LEFT JOIN "Post" p ON u."id" = p."userId"
        LEFT JOIN "Like" l ON u."id" = l."userId"
        LEFT JOIN "Comment" c ON u."id" = c."userId"
        WHERE u."deletedAt" IS NULL
        GROUP BY u."id", u."username", u."userType", u."sdgPoints", u."createdAt", u."updatedAt"
      )
      SELECT *, CASE
        WHEN days_inactive > 90 THEN 'Churned'
        WHEN days_inactive > 60 AND challenges_last_30d = 0 AND posts_last_30d = 0 THEN 'High Risk'
        WHEN days_inactive > 30 AND challenges_last_30d <= 1 THEN 'Medium Risk'
        WHEN days_inactive > 14 AND total_challenges <= 2 THEN 'Low Risk'
        ELSE 'Healthy' END AS churn_risk,
        CASE WHEN days_inactive > 90 THEN 100 WHEN days_inactive > 60 AND challenges_last_30d = 0 THEN 80
             WHEN days_inactive > 30 AND challenges_last_30d <= 1 THEN 50 WHEN days_inactive > 14 AND total_challenges <= 2 THEN 25 ELSE 5 END AS churn_risk_score
      FROM user_activity ORDER BY churn_risk_score DESC, days_inactive DESC
    `;
    const result = await (dbQuery as (s: string, p?: unknown[]) => Promise<Record<string, any>[]>)(
      sql,
    );
    const riskSummary = result.reduce((acc: Record<string, number>, row) => {
      acc[row.churn_risk as string] = (acc[row.churn_risk as string] || 0) + 1;
      return acc;
    }, {});
    res.json({ success: true, data: result, risk_summary: riskSummary, total: result.length });
  } catch (error: unknown) {
    e(error, 'Error fetching churn risk prediction', res);
  }
};

/** 9.2 Challenge Completion Likelihood — GET /api/analytics/predictive/completion-likelihood */
export const getCompletionLikelihood = async (req: Request, res: Response) => {
  try {
    const sql = `
      WITH user_profile AS (
        SELECT u."id", u."username", u."userType",
          COUNT(DISTINCT uc."id") AS total_joined,
          COUNT(DISTINCT CASE WHEN uc."completed" THEN uc."id" END) AS total_completed,
          ROUND(100.0::numeric*COUNT(DISTINCT CASE WHEN uc."completed" THEN uc."id" END)/NULLIF(COUNT(DISTINCT uc."id"),0),2) AS historical_completion_rate,
          AVG(ABS(EXTRACT(DAYS FROM uc."completedAt" - uc."joinedAt"))) FILTER (WHERE uc."completed") AS avg_completion_days,
          COUNT(DISTINCT csm."sdgId") AS sdgs_engaged, COUNT(DISTINCT c."difficulty") AS difficulty_variety
        FROM "User" u
        LEFT JOIN "UserChallenge" uc ON u."id" = uc."userId"
        LEFT JOIN "Challenge" c ON uc."challengeId" = c."id"
        LEFT JOIN "ChallengeSdgMapping" csm ON c."id" = csm."challengeId"
        WHERE u."deletedAt" IS NULL GROUP BY u."id", u."username", u."userType"
      )
      SELECT *, ROUND(avg_completion_days::numeric,1) AS avg_days_to_complete,
        CASE WHEN historical_completion_rate >= 80 THEN 'Very High (80%+)' WHEN historical_completion_rate >= 60 THEN 'High (60-80%)'
             WHEN historical_completion_rate >= 40 THEN 'Medium (40-60%)' WHEN historical_completion_rate >= 20 THEN 'Low (20-40%)'
             WHEN total_joined = 0 THEN 'No History' ELSE 'Very Low (<20%)' END AS completion_likelihood_tier
      FROM user_profile ORDER BY historical_completion_rate DESC NULLS LAST
    `;
    const result = await (dbQuery as (s: string, p?: unknown[]) => Promise<Record<string, any>[]>)(
      sql,
    );
    res.json({ success: true, data: result });
  } catch (error: unknown) {
    e(error, 'Error fetching completion likelihood', res);
  }
};

/** 9.3 SDG Progress Projection — GET /api/analytics/predictive/sdg-projection */
export const getSDGProgressProjection = async (req: Request, res: Response) => {
  try {
    const sql = `
      WITH monthly_completions AS (
        SELECT csm."sdgId", DATE_TRUNC('month', uc."completedAt") AS month, COUNT(DISTINCT uc."id") AS monthly_count
        FROM "UserChallenge" uc JOIN "ChallengeSdgMapping" csm ON uc."challengeId" = csm."challengeId"
        WHERE uc."completed" = true AND uc."completedAt" >= NOW() - INTERVAL '6 months'
        GROUP BY csm."sdgId", DATE_TRUNC('month', uc."completedAt")
      ),
      sdg_trends AS (
        SELECT mc."sdgId", COUNT(*) AS months_with_data, AVG(mc.monthly_count) AS avg_monthly_completions,
          ROUND((MAX(mc.monthly_count)-MIN(mc.monthly_count))::numeric/NULLIF(COUNT(*)-1,0),2) AS monthly_growth_trend
        FROM monthly_completions mc GROUP BY mc."sdgId"
      )
      SELECT s."sdgNumber", s."name", s."color",
        st.avg_monthly_completions, st.monthly_growth_trend,
        (SELECT COUNT(DISTINCT uc."id") FROM "UserChallenge" uc JOIN "ChallengeSdgMapping" csm ON uc."challengeId" = csm."challengeId" WHERE csm."sdgId" = s."id" AND uc."completed" = true) AS total_completions_to_date,
        ROUND((st.avg_monthly_completions*3)::numeric,0) AS projected_next_quarter,
        ROUND((st.avg_monthly_completions*12)::numeric,0) AS projected_next_year,
        CASE WHEN st.monthly_growth_trend > 0 THEN 'Growing' WHEN st.monthly_growth_trend < 0 THEN 'Declining' ELSE 'Stable' END AS trend_direction
      FROM "SDG" s JOIN sdg_trends st ON s."id" = st."sdgId"
      ORDER BY st.avg_monthly_completions DESC
    `;
    const result = await (dbQuery as (s: string, p?: unknown[]) => Promise<Record<string, any>[]>)(
      sql,
    );
    res.json({ success: true, data: result });
  } catch (error: unknown) {
    e(error, 'Error fetching SDG progress projection', res);
  }
};
