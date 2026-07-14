/**
 * Admin Routes — updated for new PascalCase schema
 * @author Nishitha Thatha Anil
 */
import express, { Request, Response, NextFunction, Router } from 'express';
const router: Router = express.Router();
import jwt from 'jsonwebtoken';
import { pool, getClient } from '../config/database.js';
import { prisma } from '../config/prisma.js';
import { classifyChallengeToIndicators, AI_ENABLED } from '../services/aiClassifier.service.js';

const JWT_SECRET = process.env.JWT_SECRET;
const IS_PROD = process.env.NODE_ENV === 'production';
const clientError = (err: Error): string =>
  IS_PROD ? 'Internal server error' : (err as Error).message;

// Allowlist of updatable Challenge fields (camelCase, matches new schema column names).
// Each name is used directly in the SET clause and must be quoted in SQL.
const UPDATABLE_CHALLENGE_FIELDS = new Set([
  'title',
  'description',
  'difficulty',
  'points',
  'deadline',
  'estimatedTime',
  'estimatedCost',
  'impactUnit',
  'ageGroup',
  'isRepeatable',
  'repetitionPeriod',
  'maxCompletionsPerUser',
  'minParticipants',
  'maxParticipants',
  'isActive',
  'featuredUntil',
  // New schema fields
  'startDate',
  'imageUrl',
  'verificationType',
  'challengeType',
  'steps',
  'lessonId',
  'researchPaperId',
  'impactEstimateMin',
  'impactEstimateMax',
]);

const adminAuth = (req: Request, res: Response, next: NextFunction): void => {
  const adminKey = req.headers['x-admin-key'];
  const expectedKey = process.env.ADMIN_KEY;
  if (adminKey && expectedKey && adminKey === expectedKey) return next();

  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ') && JWT_SECRET) {
    try {
      const decoded = jwt.verify(
        authHeader.slice(7),
        JWT_SECRET,
      ) as import('../types/index.js').JwtPayload & { user_type?: string };
      // Accept both camelCase (new tokens) and snake_case (old tokens still in circulation)
      const role = decoded.userType || decoded.user_type;
      if (role === 'ADMIN') {
        req.user = decoded;
        return next();
      }
    } catch {
      /* invalid/expired — fall through */
    }
  }
  res.status(401).json({ success: false, message: 'Unauthorized. Admin access required.' });
};

router.use(adminAuth);

// ── AI INDICATOR SUGGESTIONS ─────────────────────────────────────────────────
// POST /api/admin/challenges/:id/suggest-indicators
// Live AI: pick specific UN indicator(s) for a challenge's SDG mapping(s).
// Read-only — returns ranked suggestions with confidence + rationale; the admin
// reviews and confirms in AdminChallenges, which persists via the normal update.
// Optional body { title, description, sdgNumbers } lets the button work on an
// unsaved draft (no challenge row yet).
router.post('/challenges/:id/suggest-indicators', async (req: Request, res: Response) => {
  try {
    const { id } = req.params as Record<string, string>;
    const body = (req.body ?? {}) as {
      title?: string;
      description?: string;
      sdgNumbers?: number[];
    };

    const challenge = await prisma.challenge.findUnique({
      where: { id },
      select: {
        title: true,
        description: true,
        sdgMappings: {
          select: {
            sdg: { select: { sdgNumber: true, name: true } },
            target: { select: { targetNumber: true } },
          },
        },
      },
    });

    const title = body.title ?? challenge?.title ?? '';
    const description = body.description ?? challenge?.description ?? title;

    let sdgTargets: { sdgNumber: number; sdgName?: string; targetNumber?: string }[] = [];
    if (Array.isArray(body.sdgNumbers) && body.sdgNumbers.length) {
      sdgTargets = body.sdgNumbers.map((n) => ({ sdgNumber: Number(n) }));
    } else if (challenge) {
      sdgTargets = challenge.sdgMappings.map((m) => ({
        sdgNumber: m.sdg.sdgNumber,
        sdgName: m.sdg.name,
        targetNumber: m.target?.targetNumber,
      }));
    }

    if (!title || sdgTargets.length === 0) {
      res.status(400).json({
        success: false,
        message: 'Provide a saved challenge id, or a body with { title, sdgNumbers }.',
      });
      return;
    }

    if (!AI_ENABLED) {
      res.json({
        success: true,
        aiEnabled: false,
        data: [],
        message: 'AI not configured — set your Kimi key (LLM_API_KEY) in backend/.env.local',
      });
      return;
    }

    const data = [];
    for (const st of sdgTargets) {
      const sdg = await prisma.sDG.findUnique({
        where: { sdgNumber: st.sdgNumber },
        select: { id: true, name: true },
      });
      if (!sdg) continue;

      const inds = await prisma.indicator.findMany({
        where: { sdgId: sdg.id },
        select: {
          indicatorNumber: true,
          description: true,
          target: { select: { targetNumber: true } },
        },
      });
      const candidates = inds.map((i) => ({
        indicatorNumber: i.indicatorNumber,
        description: i.description,
        targetNumber: i.target.targetNumber,
      }));
      const descByNum = new Map(candidates.map((c) => [c.indicatorNumber, c.description]));

      const suggestions = await classifyChallengeToIndicators(
        {
          title,
          description,
          sdgNumber: st.sdgNumber,
          sdgName: st.sdgName ?? sdg.name,
          targetNumber: st.targetNumber,
        },
        candidates,
        3,
      );

      data.push({
        sdgNumber: st.sdgNumber,
        sdgName: sdg.name,
        suggestions: suggestions.map((s) => ({
          ...s,
          description: descByNum.get(s.indicatorNumber) ?? '',
        })),
      });
    }

    res.json({ success: true, aiEnabled: AI_ENABLED, data });
  } catch (error: unknown) {
    res.status(500).json({ success: false, message: clientError(error as Error) });
  }
});

// ── DASHBOARD ANALYTICS ──────────────────────────────────────────────────────

router.get('/dashboard', async (req: Request, res: Response) => {
  try {
    const statsQuery = `
      WITH uc_stats AS (
        SELECT
          COUNT(*)                  FILTER (WHERE "completed" = true)                                         AS total_actions,
          COUNT(DISTINCT "userId")  FILTER (WHERE "completed" = true)                                         AS active_users,
          COUNT(*)                  FILTER (WHERE "completed" = true AND "completedAt" >= NOW() - INTERVAL '7 days')  AS actions_this_week,
          COUNT(*)                  FILTER (WHERE "completed" = true AND "completedAt" >= NOW() - INTERVAL '30 days') AS actions_this_month,
          COALESCE(SUM("quantity")  FILTER (WHERE "completed" = true), 0)                                     AS total_impact
        FROM "UserChallenge"
      )
      SELECT
        (SELECT COUNT(*) FROM "User")      AS total_users,
        (SELECT COUNT(*) FROM "SDG")       AS total_sdgs,
        (SELECT COUNT(*) FROM "Challenge") AS total_challenges,
        uc.total_actions, uc.active_users, uc.actions_this_week,
        uc.actions_this_month, uc.total_impact
      FROM uc_stats uc
    `;
    const stats = await pool.query(statsQuery);

    const recentActions = await pool.query(`
      SELECT uc."id", uc."quantity", uc."location", uc."completedAt",
        c."title"    AS challenge_title,
        u."username",
        STRING_AGG(DISTINCT s."name", ', ' ORDER BY s."name") AS sdg_name
      FROM "UserChallenge" uc
      JOIN "Challenge" c ON uc."challengeId" = c."id"
      JOIN "User" u ON uc."userId" = u."id"
      JOIN "ChallengeSdgMapping" csm ON csm."challengeId" = c."id"
      JOIN "SDG" s ON s."id" = csm."sdgId"
      WHERE uc."completed" = true
      GROUP BY uc."id", uc."quantity", uc."location", uc."completedAt", c."title", u."username"
      ORDER BY uc."completedAt" DESC LIMIT 10
    `);

    const topChallenges = await pool.query(`
      SELECT c."id" AS challenge_id, c."title", c."difficulty", c."points",
        COUNT(uc."id") AS completion_count,
        COUNT(DISTINCT uc."userId") AS unique_users
      FROM "Challenge" c
      LEFT JOIN "UserChallenge" uc ON uc."challengeId" = c."id" AND uc."completed" = true
      GROUP BY c."id", c."title", c."difficulty", c."points"
      ORDER BY completion_count DESC LIMIT 5
    `);

    const sdgDistribution = await pool.query(`
      SELECT s."id", s."sdgNumber", s."name", s."color",
        COUNT(uc."id") AS action_count
      FROM "SDG" s
      LEFT JOIN "ChallengeSdgMapping" csm ON csm."sdgId" = s."id"
      LEFT JOIN "UserChallenge" uc ON uc."challengeId" = csm."challengeId" AND uc."completed" = true
      GROUP BY s."id", s."sdgNumber", s."name", s."color"
      ORDER BY s."sdgNumber"
    `);

    res.json({
      success: true,
      data: {
        stats: stats.rows[0],
        recentActions: recentActions.rows,
        topChallenges: topChallenges.rows,
        sdgDistribution: sdgDistribution.rows,
      },
    });
  } catch (error: unknown) {
    console.error('Admin dashboard error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching dashboard data',
      error: clientError(error as Error),
    });
  }
});

// ── CHALLENGES MANAGEMENT ─────────────────────────────────────────────────────

router.get('/challenges', async (req: Request, res: Response) => {
  try {
    const { sdgId, difficulty, search } = req.query as Record<string, string>;

    let query = `
      SELECT c.*,
        COUNT(DISTINCT uc."id") AS completion_count,
        COUNT(DISTINCT uc."userId") AS unique_users,
        AVG(uc."quantity") AS avg_impact
      FROM vw_challenge_multi_sdg c
      LEFT JOIN "UserChallenge" uc ON uc."challengeId" = c.challenge_id AND uc."completed" = true
      WHERE 1=1
    `;
    const params: unknown[] = [];

    if (sdgId) {
      params.push(parseInt(sdgId));
      query += ` AND $${params.length} = ANY(c.sdg_numbers)`;
    }
    if (difficulty) {
      params.push(difficulty);
      query += ` AND c."difficulty" = $${params.length}::"Difficulty"`;
    }
    if (search) {
      params.push(`%${search}%`);
      query += ` AND (c."title" ILIKE $${params.length} OR c."description" ILIKE $${params.length})`;
    }

    query += `
      GROUP BY c.challenge_id, c."challengeNumber", c."title", c."description", c."difficulty",
               c."points", c."impactUnit", c."isRepeatable", c."repetitionPeriod", c."isActive",
               c."startDate", c."deadline", c."imageUrl", c."verificationType", c."challengeType",
               c."steps", c."lessonId", c."researchPaperId", c."impactEstimateMin", c."impactEstimateMax",
               c."estimatedTime", c."estimatedCost", c."ageGroup", c."maxCompletionsPerUser",
               c."minParticipants", c."maxParticipants", c."featuredUntil", c."createdById",
               c.sdg_numbers, c.sdg_names, c.challenge_codes, c.sdg_count, c."createdAt", c."updatedAt"
      ORDER BY c."createdAt" DESC
    `;

    const result = await pool.query(query, params);
    res.json({ success: true, data: result.rows, count: result.rows.length });
  } catch (error: unknown) {
    console.error('Get challenges error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching challenges',
      error: clientError(error as Error),
    });
  }
});

router.get('/challenges/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params as Record<string, string>;
    const result = await pool.query(
      `SELECT * FROM vw_challenge_multi_sdg WHERE challenge_id = $1`,
      [id],
    );
    if (result.rows.length === 0)
      return res.status(404).json({ success: false, message: 'Challenge not found' });
    res.json({ success: true, data: result.rows[0] });
  } catch (error: unknown) {
    console.error('Get challenge error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching challenge',
      error: clientError(error as Error),
    });
  }
});

router.post('/challenges', async (req: Request, res: Response) => {
  const client = await getClient();
  try {
    const {
      challenge_code,
      sdg_id,
      target_id = null,
      indicator_id = null,
      is_primary = true,
      created_by_id,
      title,
      description,
      difficulty,
      points,
      deadline,
      estimated_time = null,
      estimated_cost = null,
      impact_unit = null,
      age_group = 'ALL',
      is_repeatable = false,
      repetition_period = 'NONE',
      // New fields
      start_date = null,
      image_url = null,
      verification_type = null,
      challenge_type = 'INDIVIDUAL',
      steps = null,
      lesson_id = null,
      research_paper_id = null,
      impact_estimate_min = null,
      impact_estimate_max = null,
    } = req.body;

    if (
      !challenge_code ||
      !sdg_id ||
      !created_by_id ||
      !title ||
      !description ||
      !difficulty ||
      !points ||
      !deadline
    ) {
      return res.status(400).json({ success: false, message: 'Missing required fields' });
    }

    await client.query('BEGIN');

    const numRes = await client.query(
      `SELECT COALESCE(MAX("challengeNumber"), 0) + 1 AS next FROM "Challenge"`,
    );
    const challengeNumber = numRes.rows[0].next;

    const challengeResult = await client.query(
      `
      INSERT INTO "Challenge" (
        "challengeNumber", "title", "description", "difficulty", "points", "deadline",
        "createdById", "estimatedTime", "estimatedCost", "impactUnit",
        "ageGroup", "isRepeatable", "repetitionPeriod",
        "startDate", "imageUrl", "verificationType", "challengeType",
        "steps", "lessonId", "researchPaperId",
        "impactEstimateMin", "impactEstimateMax"
      ) VALUES (
        $1,  $2,  $3,  $4,  $5,  $6,  $7,  $8,  $9,  $10,
        $11, $12, $13, $14, $15, $16, $17, $18, $19, $20,
        $21, $22
      )
      RETURNING *
    `,
      [
        challengeNumber,
        title,
        description,
        difficulty,
        points,
        deadline,
        created_by_id,
        estimated_time,
        estimated_cost,
        impact_unit,
        age_group,
        is_repeatable,
        repetition_period,
        start_date,
        image_url,
        verification_type,
        challenge_type,
        steps ? JSON.stringify(steps) : null,
        lesson_id,
        research_paper_id,
        impact_estimate_min,
        impact_estimate_max,
      ],
    );

    const challenge = challengeResult.rows[0];

    await client.query(
      `
      INSERT INTO "ChallengeSdgMapping" ("challengeId", "sdgId", "targetId", "indicatorId", "isPrimary", "challengeCode")
      VALUES ($1, $2, $3, $4, $5, $6)
    `,
      [challenge.id, sdg_id, target_id, indicator_id, is_primary, challenge_code],
    );

    await client.query('COMMIT');
    res
      .status(201)
      .json({ success: true, message: 'Challenge created successfully', data: challenge });
  } catch (error: unknown) {
    await client.query('ROLLBACK');
    console.error('Create challenge error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating challenge',
      error: clientError(error as Error),
    });
  } finally {
    client.release();
  }
});

router.put('/challenges/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params as Record<string, string>;
    const updates = req.body;

    const fields = Object.keys(updates).filter((f) => UPDATABLE_CHALLENGE_FIELDS.has(f));
    const rejected = Object.keys(updates).filter((f) => !UPDATABLE_CHALLENGE_FIELDS.has(f));

    if (rejected.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Unknown or non-updatable fields: ${rejected.join(', ')}`,
      });
    }
    if (fields.length === 0) {
      return res.status(400).json({ success: false, message: 'No valid fields to update' });
    }

    // Serialise Json fields; pass everything else as-is
    const JSON_FIELDS = new Set(['steps']);
    const values = fields.map((f) =>
      JSON_FIELDS.has(f) && updates[f] !== null && updates[f] !== undefined
        ? JSON.stringify(updates[f])
        : updates[f],
    );

    // Field names are camelCase from the allowlist — quote each in the SET clause
    const setClause = fields.map((field, index) => `"${field}" = $${index + 1}`).join(', ');
    values.push(id);

    const result = await pool.query(
      `
      UPDATE "Challenge"
      SET ${setClause}, "updatedAt" = NOW()
      WHERE "id" = $${values.length}
      RETURNING *
    `,
      values,
    );

    if (result.rows.length === 0)
      return res.status(404).json({ success: false, message: 'Challenge not found' });
    res.json({ success: true, message: 'Challenge updated successfully', data: result.rows[0] });
  } catch (error: unknown) {
    console.error('Update challenge error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating challenge',
      error: clientError(error as Error),
    });
  }
});

router.delete('/challenges/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params as Record<string, string>;

    const actionsCheck = await pool.query(
      `SELECT COUNT(*) FROM "UserChallenge" WHERE "challengeId" = $1`,
      [id],
    );
    const actionCount = parseInt(actionsCheck.rows[0].count);

    if (actionCount > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete challenge with ${actionCount} associated user participations.`,
      });
    }

    const result = await pool.query(`DELETE FROM "Challenge" WHERE "id" = $1 RETURNING *`, [id]);
    if (result.rows.length === 0)
      return res.status(404).json({ success: false, message: 'Challenge not found' });
    res.json({ success: true, message: 'Challenge deleted successfully' });
  } catch (error: unknown) {
    console.error('Delete challenge error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting challenge',
      error: clientError(error as Error),
    });
  }
});

// ── ANALYTICS & REPORTS ───────────────────────────────────────────────────────

router.get('/analytics/report', async (req: Request, res: Response) => {
  try {
    const { from_date, to_date } = req.query as Record<string, string>;

    let dateFilter = '';
    const params: unknown[] = [];

    if (from_date) {
      params.push(from_date);
      dateFilter += ` AND uc."completedAt" >= $${params.length}`;
    }
    if (to_date) {
      params.push(to_date);
      dateFilter += ` AND uc."completedAt" <= $${params.length}`;
    }

    const monthlyActions = await pool.query(
      `
      SELECT
        DATE_TRUNC('month', uc."completedAt") AS month,
        COUNT(uc."id")                         AS action_count,
        COUNT(DISTINCT uc."userId")            AS unique_users,
        SUM(uc."quantity")                     AS total_impact
      FROM "UserChallenge" uc
      WHERE uc."completed" = true ${dateFilter}
      GROUP BY DATE_TRUNC('month', uc."completedAt")
      ORDER BY month DESC
    `,
      params,
    );

    const actionsBySDG = await pool.query(
      `
      SELECT s."id", s."sdgNumber", s."name", s."color",
        COUNT(uc."id")            AS action_count,
        COUNT(DISTINCT uc."userId") AS unique_users,
        SUM(uc."quantity")        AS total_impact
      FROM "SDG" s
      LEFT JOIN "ChallengeSdgMapping" csm ON csm."sdgId" = s."id"
      LEFT JOIN "UserChallenge" uc ON uc."challengeId" = csm."challengeId" AND uc."completed" = true
      WHERE 1=1 ${dateFilter}
      GROUP BY s."id", s."sdgNumber", s."name", s."color"
      ORDER BY action_count DESC
    `,
      params,
    );

    const actionsByLocation = await pool.query(
      `
      SELECT "location", "latitude", "longitude",
        COUNT(*) AS action_count, COUNT(DISTINCT "userId") AS unique_users
      FROM "UserChallenge"
      WHERE "completed" = true AND "location" IS NOT NULL ${dateFilter}
      GROUP BY "location", "latitude", "longitude"
      ORDER BY action_count DESC LIMIT 20
    `,
      params,
    );

    const topUsers = await pool.query(
      `
      SELECT u."id", u."username", u."name",
        COUNT(uc."id") AS action_count, SUM(c."points") AS total_points
      FROM "User" u
      JOIN "UserChallenge" uc ON uc."userId" = u."id" AND uc."completed" = true
      JOIN "Challenge" c ON uc."challengeId" = c."id"
      WHERE 1=1 ${dateFilter}
      GROUP BY u."id", u."username", u."name"
      ORDER BY total_points DESC LIMIT 10
    `,
      params,
    );

    res.json({
      success: true,
      data: {
        monthlyActions: monthlyActions.rows,
        actionsBySDG: actionsBySDG.rows,
        actionsByLocation: actionsByLocation.rows,
        topUsers: topUsers.rows,
      },
    });
  } catch (error: unknown) {
    console.error('Analytics report error:', error);
    res.status(500).json({
      success: false,
      message: 'Error generating analytics report',
      error: clientError(error as Error),
    });
  }
});

// ── USERS MANAGEMENT ──────────────────────────────────────────────────────────

router.get('/users', async (req: Request, res: Response) => {
  try {
    const { search, limit = '50', offset = '0' } = req.query as Record<string, string>;

    let query = `
      SELECT u."id", u."email", u."username", u."name", u."avatarUrl", u."bio",
        u."sdgPoints", u."isVerified", u."userType",
        u."googleId" IS NOT NULL AS has_google_auth,
        u."createdAt", u."updatedAt", u."deletedAt",
        COUNT(uc."id")          AS action_count,
        SUM(c."points")         AS total_points_earned,
        MAX(uc."completedAt")   AS last_action_date
      FROM "User" u
      LEFT JOIN "UserChallenge" uc ON uc."userId" = u."id" AND uc."completed" = true
      LEFT JOIN "Challenge" c ON uc."challengeId" = c."id"
      WHERE 1=1
    `;
    const params: unknown[] = [];

    if (search) {
      params.push(`%${search}%`);
      query += ` AND (u."username" ILIKE $${params.length} OR u."email" ILIKE $${params.length} OR u."name" ILIKE $${params.length})`;
    }

    query += ` GROUP BY u."id" ORDER BY u."createdAt" DESC`;
    params.push(limit, offset);
    query += ` LIMIT $${params.length - 1} OFFSET $${params.length}`;

    const result = await pool.query(query, params);

    let countQuery = `SELECT COUNT(*) FROM "User" WHERE 1=1`;
    const countParams: unknown[] = [];
    if (search) {
      countParams.push(`%${search}%`);
      countQuery += ` AND ("username" ILIKE $${countParams.length} OR "email" ILIKE $${countParams.length} OR "name" ILIKE $${countParams.length})`;
    }
    const countResult = await pool.query(countQuery, countParams);

    res.json({
      success: true,
      data: result.rows,
      count: result.rows.length,
      total: parseInt(countResult.rows[0].count),
      pagination: { limit: parseInt(limit), offset: parseInt(offset) },
    });
  } catch (error: unknown) {
    console.error('Get users error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching users',
      error: clientError(error as Error),
    });
  }
});

router.get('/users/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params as Record<string, string>;

    const userResult = await pool.query(`SELECT * FROM "User" WHERE "id" = $1`, [id]);
    if (userResult.rows.length === 0)
      return res.status(404).json({ success: false, message: 'User not found' });

    const challengesResult = await pool.query(
      `
      SELECT uc."id", uc."userId", uc."challengeId", uc."completed",
        uc."completedAt", uc."joinedAt", uc."quantity", uc."unit",
        uc."location", uc."latitude", uc."longitude",
        uc."impactDescription", uc."notes", uc."proofUrl",
        uc."verifiedBy", uc."verifiedAt", uc."verificationNotes",
        (uc."verifiedBy" IS NOT NULL) AS is_verified,
        c."title"  AS challenge_title, c."points",
        STRING_AGG(DISTINCT s."name", ', ') AS sdg_names
      FROM "UserChallenge" uc
      JOIN "Challenge" c ON uc."challengeId" = c."id"
      JOIN "ChallengeSdgMapping" csm ON csm."challengeId" = c."id"
      JOIN "SDG" s ON s."id" = csm."sdgId"
      WHERE uc."userId" = $1 AND uc."completed" = true
      GROUP BY uc."id", uc."userId", uc."challengeId", uc."completed",
        uc."completedAt", uc."joinedAt", uc."quantity", uc."unit",
        uc."location", uc."latitude", uc."longitude",
        uc."impactDescription", uc."notes", uc."proofUrl",
        uc."verifiedBy", uc."verifiedAt", uc."verificationNotes",
        c."title", c."points"
      ORDER BY uc."completedAt" DESC LIMIT 50
    `,
      [id],
    );

    const statsResult = await pool.query(
      `
      SELECT COUNT(uc."id")               AS total_actions,
        SUM(c."points")                    AS total_points,
        COUNT(DISTINCT csm."sdgId")        AS sdgs_contributed,
        COUNT(DISTINCT uc."challengeId")   AS unique_challenges,
        MIN(uc."completedAt")              AS first_action,
        MAX(uc."completedAt")              AS last_action
      FROM "UserChallenge" uc
      JOIN "Challenge" c ON uc."challengeId" = c."id"
      JOIN "ChallengeSdgMapping" csm ON csm."challengeId" = c."id"
      WHERE uc."userId" = $1 AND uc."completed" = true
    `,
      [id],
    );

    const sdgDistribution = await pool.query(
      `
      SELECT s."id", s."name", s."color", COUNT(uc."id") AS action_count
      FROM "SDG" s
      LEFT JOIN "ChallengeSdgMapping" csm ON csm."sdgId" = s."id"
      LEFT JOIN "UserChallenge" uc ON uc."challengeId" = csm."challengeId"
        AND uc."userId" = $1 AND uc."completed" = true
      GROUP BY s."id", s."name", s."color"
      HAVING COUNT(uc."id") > 0
      ORDER BY action_count DESC
    `,
      [id],
    );

    res.json({
      success: true,
      data: {
        user: userResult.rows[0],
        stats: statsResult.rows[0],
        challenges: challengesResult.rows,
        sdgDistribution: sdgDistribution.rows,
      },
    });
  } catch (error: unknown) {
    console.error('Get user error:', error);
    res
      .status(500)
      .json({ success: false, message: 'Error fetching user', error: clientError(error as Error) });
  }
});

router.patch('/users/:id/user-type', async (req: Request, res: Response) => {
  try {
    const { id } = req.params as Record<string, string>;
    const { user_type } = req.body;

    const allowed = [
      'USER',
      'EXPERT',
      'MODERATOR',
      'ANALYST',
      'ORGANIZATION',
      'RESEARCHER',
      'PARTNER',
      'ADMIN',
    ];
    if (!allowed.includes(user_type)) {
      return res
        .status(400)
        .json({ success: false, message: `user_type must be one of: ${allowed.join(', ')}` });
    }

    const result = await pool.query(
      `UPDATE "User" SET "userType" = $1, "updatedAt" = CURRENT_TIMESTAMP
       WHERE "id" = $2
       RETURNING "id", "email", "username", "name", "userType"`,
      [user_type, id],
    );
    if (result.rows.length === 0)
      return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, data: result.rows[0] });
  } catch (error: unknown) {
    console.error('Update user type error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating user type',
      error: clientError(error as Error),
    });
  }
});

// ── USER CHALLENGES MANAGEMENT ────────────────────────────────────────────────

router.get('/user-challenges', async (req: Request, res: Response) => {
  try {
    const {
      user_id,
      challenge_id,
      from_date,
      to_date,
      location,
      verified,
      limit = '100',
      offset = '0',
    } = req.query as Record<string, string>;

    let query = `
      SELECT uc."id", uc."userId", uc."challengeId", uc."completed",
        uc."completedAt", uc."joinedAt", uc."quantity", uc."unit",
        uc."location", uc."latitude", uc."longitude",
        uc."impactDescription", uc."notes", uc."proofUrl",
        uc."verifiedBy", uc."verifiedAt", uc."verificationNotes",
        (uc."verifiedBy" IS NOT NULL) AS is_verified,
        c."title"      AS challenge_title,
        c."impactUnit",
        u."username", u."email", u."name" AS user_name,
        STRING_AGG(DISTINCT s."name",  ', ' ORDER BY s."name")  AS sdg_names,
        STRING_AGG(DISTINCT s."color", ', ')                    AS sdg_colors
      FROM "UserChallenge" uc
      JOIN "Challenge" c ON uc."challengeId" = c."id"
      JOIN "User" u ON uc."userId" = u."id"
      JOIN "ChallengeSdgMapping" csm ON csm."challengeId" = c."id"
      JOIN "SDG" s ON s."id" = csm."sdgId"
      WHERE uc."completed" = true
    `;
    const params: unknown[] = [];

    if (user_id) {
      params.push(user_id);
      query += ` AND uc."userId"      = $${params.length}`;
    }
    if (challenge_id) {
      params.push(challenge_id);
      query += ` AND uc."challengeId" = $${params.length}`;
    }
    if (from_date) {
      params.push(from_date);
      query += ` AND uc."completedAt" >= $${params.length}`;
    }
    if (to_date) {
      params.push(to_date);
      query += ` AND uc."completedAt" <= $${params.length}`;
    }
    if (location) {
      params.push(`%${location}%`);
      query += ` AND uc."location" ILIKE $${params.length}`;
    }
    if (verified !== undefined) {
      query +=
        verified === 'true' ? ` AND uc."verifiedBy" IS NOT NULL` : ` AND uc."verifiedBy" IS NULL`;
    }

    query += `
      GROUP BY uc."id", uc."userId", uc."challengeId", uc."completed",
        uc."completedAt", uc."joinedAt", uc."quantity", uc."unit",
        uc."location", uc."latitude", uc."longitude",
        uc."impactDescription", uc."notes", uc."proofUrl",
        uc."verifiedBy", uc."verifiedAt", uc."verificationNotes",
        c."title", c."impactUnit", u."username", u."email", u."name"
      ORDER BY uc."completedAt" DESC
    `;
    params.push(limit, offset);
    query += ` LIMIT $${params.length - 1} OFFSET $${params.length}`;

    const result = await pool.query(query, params);

    let countQuery = `SELECT COUNT(DISTINCT uc."id") FROM "UserChallenge" uc WHERE uc."completed" = true`;
    const countParams: unknown[] = [];
    if (user_id) {
      countParams.push(user_id);
      countQuery += ` AND uc."userId"      = $${countParams.length}`;
    }
    if (challenge_id) {
      countParams.push(challenge_id);
      countQuery += ` AND uc."challengeId" = $${countParams.length}`;
    }

    const countResult = await pool.query(countQuery, countParams);

    res.json({
      success: true,
      data: result.rows,
      count: result.rows.length,
      total: parseInt(countResult.rows[0].count),
      pagination: {
        limit: parseInt(limit),
        offset: parseInt(offset),
        hasMore: parseInt(offset) + result.rows.length < parseInt(countResult.rows[0].count),
      },
    });
  } catch (error: unknown) {
    console.error('Get user challenges error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching user challenges',
      error: clientError(error as Error),
    });
  }
});

export default router;
