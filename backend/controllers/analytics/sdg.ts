// GROUP C: SDG IMPACT ANALYSIS
// GET /api/analytics/sdg/*

import { Request, Response } from 'express';
import { query as dbQuery } from '../../config/prisma.js';
import Analytics from '../../models/analytics.model.extended.js';

const IS_PROD = process.env.NODE_ENV === 'production';
const err = (error: unknown, msg: string, res: Response) =>
  res.status(500).json({
    success: false,
    message: msg,
    error: IS_PROD ? 'Internal server error' : (error as Error).message,
  });

/** C1: SDG Co-occurrence Network — GET /api/analytics/sdg/co-occurrence */
export const getSDGCoOccurrence = async (req: Request, res: Response) => {
  try {
    const sql = `
      WITH sdg_pairs AS (
        SELECT m1."sdgId" AS sdg1_id, m2."sdgId" AS sdg2_id,
               COUNT(DISTINCT m1."challengeId") AS pair_count
        FROM "ChallengeSdgMapping" m1
        JOIN "ChallengeSdgMapping" m2 ON m1."challengeId" = m2."challengeId" AND m1."sdgId" < m2."sdgId"
        GROUP BY m1."sdgId", m2."sdgId"
        HAVING COUNT(DISTINCT m1."challengeId") >= 1
      ),
      total AS (SELECT SUM(pair_count) AS total_count FROM sdg_pairs)
      SELECT s1."sdgNumber" AS sdg1_number, s1."name" AS sdg1_name, s1."color" AS sdg1_color,
             s2."sdgNumber" AS sdg2_number, s2."name" AS sdg2_name, s2."color" AS sdg2_color,
             sp.pair_count AS co_occurrence_count,
             ROUND(sp.pair_count * 100.0::numeric / NULLIF(t.total_count, 0), 1) AS co_occurrence_percentage
      FROM sdg_pairs sp
      JOIN "SDG" s1 ON sp.sdg1_id = s1."id"
      JOIN "SDG" s2 ON sp.sdg2_id = s2."id"
      CROSS JOIN total t
      ORDER BY sp.pair_count DESC
    `;
    const result = await (dbQuery as (s: string, p?: unknown[]) => Promise<Record<string, any>[]>)(
      sql,
    );
    res.json({ success: true, data: result });
  } catch (error: unknown) {
    err(error, 'Error fetching SDG co-occurrence', res);
  }
};

/** C2: SDG Impact Over Time — GET /api/analytics/sdg/impact-timeline */
export const getSDGImpactOverTime = async (req: Request, res: Response) => {
  try {
    const { months = '12' } = req.query as Record<string, string>;
    const sql = `
      SELECT DATE_TRUNC('month', uc."completedAt") AS month,
             s."sdgNumber", s."name" AS sdg_name, s."color",
             COUNT(*) AS completions
      FROM "UserChallenge" uc
      JOIN "ChallengeSdgMapping" csm ON uc."challengeId" = csm."challengeId"
      JOIN "SDG" s ON csm."sdgId" = s."id"
      WHERE uc."completed" = true
        AND uc."completedAt" >= NOW() - make_interval(months => $1::int)
      GROUP BY month, s."sdgNumber", s."name", s."color"
      ORDER BY month, s."sdgNumber"
    `;
    const result = await (dbQuery as (s: string, p?: unknown[]) => Promise<Record<string, any>[]>)(
      sql,
      [parseInt(months)],
    );

    const timelineMap: Record<
      string,
      { date: string; total_contributions: number; sdgs: Record<string, unknown>[] }
    > = {};
    result.forEach((row) => {
      const dateKey = row.month ? new Date(row.month).toISOString().substring(0, 10) : null;
      if (!dateKey) return;
      if (!timelineMap[dateKey])
        timelineMap[dateKey] = { date: dateKey, total_contributions: 0, sdgs: [] };
      const completions = Number(row.completions) || 0;
      timelineMap[dateKey].total_contributions += completions;
      timelineMap[dateKey].sdgs.push({
        goal_number: row.sdgNumber,
        goal_name: row.sdg_name,
        color: row.color,
        contributions: completions,
      });
    });
    const timeline = Object.values(timelineMap).sort((a, b) => a.date.localeCompare(b.date));
    const peakEntry = timeline.reduce(
      (max, e) => (e.total_contributions > (max?.total_contributions ?? 0) ? e : max),
      null as (typeof timeline)[0] | null,
    );
    res.json({
      success: true,
      data: {
        timeline,
        peak_period: peakEntry
          ? { month: peakEntry.date, contributions: peakEntry.total_contributions }
          : null,
        milestones: [],
      },
      params: { months },
    });
  } catch (error: unknown) {
    err(error, 'Error fetching SDG impact timeline', res);
  }
};

/** C3: SDG Coverage by Age Group — GET /api/analytics/sdg/age-group-coverage */
export const getSDGCoverageByAgeGroup = async (req: Request, res: Response) => {
  try {
    const sql = `
      SELECT s."sdgNumber", s."name" AS sdg_name, s."color", c."ageGroup",
             COUNT(DISTINCT c."id") AS challenge_count
      FROM "Challenge" c
      JOIN "ChallengeSdgMapping" csm ON c."id" = csm."challengeId"
      JOIN "SDG" s ON csm."sdgId" = s."id"
      WHERE c."isActive" = true
      GROUP BY s."sdgNumber", s."name", s."color", c."ageGroup"
      ORDER BY s."sdgNumber", c."ageGroup"
    `;
    const result = await (dbQuery as (s: string, p?: unknown[]) => Promise<Record<string, any>[]>)(
      sql,
    );
    res.json({ success: true, data: result });
  } catch (error: unknown) {
    err(error, 'Error fetching age group coverage', res);
  }
};

/** C4: Impact Unit Analysis — GET /api/analytics/sdg/impact-units */
export const getImpactUnitAnalysis = async (req: Request, res: Response) => {
  try {
    const sql = `
      SELECT c."impactUnit",
             COUNT(DISTINCT c."id") AS challenge_count,
             COUNT(uc."id")         AS total_completions,
             SUM(uc."quantity")     AS total_quantity,
             AVG(uc."quantity")     AS avg_quantity_per_completion
      FROM "Challenge" c
      LEFT JOIN "UserChallenge" uc ON c."id" = uc."challengeId" AND uc."completed" = true
      WHERE c."impactUnit" IS NOT NULL
      GROUP BY c."impactUnit"
      ORDER BY total_quantity DESC NULLS LAST
    `;
    const result = await (dbQuery as (s: string, p?: unknown[]) => Promise<Record<string, any>[]>)(
      sql,
    );
    res.json({ success: true, data: result });
  } catch (error: unknown) {
    err(error, 'Error fetching impact unit analysis', res);
  }
};

/** C5: SDG Target Achievement — GET /api/analytics/sdg/target-achievement */
export const getSDGTargetAchievement = async (req: Request, res: Response) => {
  try {
    const data = await Analytics.getSDGTargetAchievement();
    res.json({ success: true, data });
  } catch (error: unknown) {
    err(error, 'Error fetching SDG target achievement', res);
  }
};

/** C5b: SDG Indicator Achievement — GET /api/analytics/sdg/indicator-achievement */
export const getSDGIndicatorAchievement = async (req: Request, res: Response) => {
  try {
    const data = await Analytics.getSDGIndicatorAchievement();
    res.json({ success: true, data });
  } catch (error: unknown) {
    err(error, 'Error fetching SDG indicator achievement', res);
  }
};
