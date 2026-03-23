// GROUP F: GEOGRAPHIC & LOCATION ANALYTICS
// GET /api/analytics/geographic/*

import { Request, Response } from 'express';
import { query as dbQuery } from '../../config/prisma.js';

const IS_PROD = process.env.NODE_ENV === 'production';
const err = (error: unknown, msg: string, res: Response) =>
  res.status(500).json({
    success: false,
    message: msg,
    error: IS_PROD ? 'Internal server error' : (error as Error).message,
  });

// ── City classification helper ────────────────────────────────────────────────

const URBAN_CITIES = new Set([
  'New York',
  'Los Angeles',
  'Chicago',
  'Houston',
  'Phoenix',
  'Philadelphia',
  'San Antonio',
  'San Diego',
  'Dallas',
  'San Jose',
  'Austin',
  'Jacksonville',
  'San Francisco',
  'Columbus',
  'Seattle',
  'Denver',
  'Boston',
  'Portland',
  'Las Vegas',
  'Detroit',
  'Miami',
  'Atlanta',
  'Vancouver',
  'Toronto',
  'Montreal',
  'Calgary',
  'Ottawa',
  'Edmonton',
  'Winnipeg',
  'Quebec City',
]);
const SUBURBAN_CITIES = new Set([
  'Fresno',
  'Sacramento',
  'Mesa',
  'Omaha',
  'Oakland',
  'Minneapolis',
  'Tulsa',
  'Arlington',
  'Tampa',
  'Anaheim',
  'Santa Ana',
  'Riverside',
  'Stockton',
  'Irvine',
  'Bakersfield',
]);
const RURAL_CITIES = new Set([
  'Greenfield',
  'Riverbend',
  'Maplewood',
  'Lakeside',
  'Pinehurst',
  'Cedarville',
  'Fairview',
  'Millbrook',
  'Hillcrest',
  'Stonegate',
]);

function classifyLocation(location: string | undefined): string {
  if (!location) return 'UNKNOWN';
  const city = location.split(',')[0].trim();
  if (URBAN_CITIES.has(city)) return 'URBAN';
  if (SUBURBAN_CITIES.has(city)) return 'SUBURBAN';
  if (RURAL_CITIES.has(city)) return 'RURAL';
  return 'RURAL';
}

// ── Handlers ──────────────────────────────────────────────────────────────────

/** F1: Global Impact Map Data — GET /api/analytics/geographic/impact-map */
export const getGlobalImpactMapData = async (req: Request, res: Response) => {
  try {
    const sql = `
      SELECT uc."location", uc."latitude", uc."longitude",
             c."title" AS challenge_title, c."impactUnit", uc."quantity",
             u."name" AS user_name, uc."completedAt"
      FROM "UserChallenge" uc
      JOIN "Challenge" c ON uc."challengeId" = c."id"
      JOIN "User"      u ON uc."userId"      = u."id"
      WHERE uc."completed" = true AND uc."latitude" IS NOT NULL AND uc."longitude" IS NOT NULL
      ORDER BY uc."completedAt" DESC
    `;
    const result = await (dbQuery as (s: string, p?: unknown[]) => Promise<Record<string, any>[]>)(
      sql,
    );
    res.json({ success: true, data: result, count: result.length });
  } catch (error: unknown) {
    err(error, 'Error fetching impact map data', res);
  }
};

/** F2: Top Locations by Activity — GET /api/analytics/geographic/top-locations */
export const getTopLocationsByActivity = async (req: Request, res: Response) => {
  try {
    const { limit = '20' } = req.query as Record<string, string>;
    const sql = `
      SELECT "location", COUNT(*) AS completion_count,
             COUNT(DISTINCT "userId")      AS unique_users,
             COUNT(DISTINCT "challengeId") AS unique_challenges,
             SUM("quantity")               AS total_impact
      FROM "UserChallenge"
      WHERE "completed" = true AND "location" IS NOT NULL AND "location" != ''
      GROUP BY "location" ORDER BY completion_count DESC LIMIT $1
    `;
    const result = await (dbQuery as (s: string, p?: unknown[]) => Promise<Record<string, any>[]>)(
      sql,
      [parseInt(limit)],
    );
    res.json({ success: true, data: result });
  } catch (error: unknown) {
    err(error, 'Error fetching top locations', res);
  }
};

/** F3: Urban vs Rural Participation — GET /api/analytics/geographic/urban-rural */
export const getUrbanRuralParticipation = async (req: Request, res: Response) => {
  try {
    const sql = `
      SELECT "location", COUNT(*) AS completion_count,
             COUNT(DISTINCT "userId")      AS unique_users,
             COUNT(DISTINCT "challengeId") AS unique_challenges,
             ROUND(AVG("quantity")::numeric, 2)     AS avg_impact
      FROM "UserChallenge"
      WHERE "completed" = true AND "location" IS NOT NULL AND "location" != ''
      GROUP BY "location"
    `;
    const result = await (dbQuery as (s: string, p?: unknown[]) => Promise<Record<string, any>[]>)(
      sql,
    );
    const classified: Record<string, any>[] = result.map((row) => ({
      ...row,
      area_type: classifyLocation(row.location),
    }));
    const aggregated = classified.reduce((acc: Record<string, Record<string, any>>, row) => {
      const t = row.area_type;
      if (!acc[t])
        acc[t] = {
          area_type: t,
          total_completions: 0,
          total_users: 0,
          total_challenges: 0,
          total_impact: 0,
          location_count: 0,
          avg_impact_per_location: 0,
        };
      acc[t].total_completions += Number(row.completion_count);
      acc[t].total_users += Number(row.unique_users);
      acc[t].total_challenges += Number(row.unique_challenges);
      acc[t].total_impact += parseFloat(row.avg_impact || 0);
      acc[t].location_count += 1;
      return acc;
    }, {});
    Object.values(aggregated).forEach((a) => {
      a.avg_impact_per_location = (a.total_impact / a.location_count).toFixed(2);
    });
    res.json({ success: true, data: Object.values(aggregated), classified_locations: classified });
  } catch (error: unknown) {
    err(error, 'Error fetching urban/rural participation', res);
  }
};

/** F4: SDG Focus by Geography — GET /api/analytics/geographic/sdg-by-location */
export const getSDGFocusByGeography = async (req: Request, res: Response) => {
  try {
    const { limit = '15' } = req.query as Record<string, string>;
    const sql = `
      SELECT uc."location", s."sdgNumber", s."name" AS sdg_name, s."color" AS sdg_color,
             COUNT(*) AS completion_count, COUNT(DISTINCT uc."userId") AS unique_users
      FROM "UserChallenge" uc
      JOIN "ChallengeSdgMapping" csm ON uc."challengeId" = csm."challengeId"
      JOIN "SDG" s ON csm."sdgId" = s."id"
      WHERE uc."completed" = true AND uc."location" IS NOT NULL AND uc."location" != ''
      GROUP BY uc."location", s."sdgNumber", s."name", s."color"
      ORDER BY uc."location", COUNT(*) DESC
    `;
    const result = await (dbQuery as (s: string, p?: unknown[]) => Promise<Record<string, any>[]>)(
      sql,
    );
    const locationTotals = result.reduce((acc: Record<string, number>, row) => {
      acc[row.location as string] =
        (acc[row.location as string] || 0) + Number(row.completion_count);
      return acc;
    }, {});
    const topLocations = Object.entries(locationTotals)
      .sort((a, b) => b[1] - a[1])
      .slice(0, parseInt(limit))
      .map(([loc]) => loc);
    res.json({
      success: true,
      data: result.filter((r) => topLocations.includes(r.location)),
      top_locations: topLocations,
    });
  } catch (error: unknown) {
    err(error, 'Error fetching SDG focus by geography', res);
  }
};

/** F5: Regional SDG Distribution — GET /api/analytics/geographic/regional-sdg */
export const getRegionalSDGDistribution = async (req: Request, res: Response) => {
  try {
    const sql = `
      SELECT TRIM(SPLIT_PART(uc."location", ',', 3)) AS country,
             s."sdgNumber", s."name" AS sdg_name, s."color" AS sdg_color,
             COUNT(*) AS completion_count, COUNT(DISTINCT uc."location") AS cities_count,
             COUNT(DISTINCT uc."userId") AS unique_users
      FROM "UserChallenge" uc
      JOIN "ChallengeSdgMapping" csm ON uc."challengeId" = csm."challengeId"
      JOIN "SDG" s ON csm."sdgId" = s."id"
      WHERE uc."completed" = true AND uc."location" IS NOT NULL AND uc."location" != ''
      GROUP BY country, s."sdgNumber", s."name", s."color"
      ORDER BY country, completion_count DESC
    `;
    const result = await (dbQuery as (s: string, p?: unknown[]) => Promise<Record<string, any>[]>)(
      sql,
    );
    res.json({ success: true, data: result });
  } catch (error: unknown) {
    err(error, 'Error fetching regional SDG distribution', res);
  }
};

/** F6: SDG Diversity by Location — GET /api/analytics/geographic/sdg-diversity */
export const getSDGDiversityByLocation = async (req: Request, res: Response) => {
  try {
    const { limit = '20' } = req.query as Record<string, string>;
    const sql = `
      SELECT uc."location",
             COUNT(DISTINCT csm."sdgId")  AS sdg_diversity,
             COUNT(*)                     AS total_completions,
             COUNT(DISTINCT uc."userId")  AS unique_users,
             ROUND(COUNT(DISTINCT csm."sdgId") * 100.0::numeric / 17, 1) AS coverage_percentage,
             STRING_AGG(DISTINCT s."sdgNumber"::text, ',' ORDER BY s."sdgNumber"::text) AS sdg_numbers
      FROM "UserChallenge" uc
      JOIN "ChallengeSdgMapping" csm ON uc."challengeId" = csm."challengeId"
      JOIN "SDG" s ON csm."sdgId" = s."id"
      WHERE uc."completed" = true AND uc."location" IS NOT NULL AND uc."location" != ''
      GROUP BY uc."location"
      ORDER BY sdg_diversity DESC, total_completions DESC
      LIMIT $1
    `;
    const result = await (dbQuery as (s: string, p?: unknown[]) => Promise<Record<string, any>[]>)(
      sql,
      [parseInt(limit)],
    );
    res.json({ success: true, data: result });
  } catch (error: unknown) {
    err(error, 'Error fetching SDG diversity', res);
  }
};
