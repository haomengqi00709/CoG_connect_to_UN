// GROUP H: VIEW-BACKED ENDPOINTS
// GET /api/analytics/content-engagement
// GET /api/analytics/sdg-targets

import { Request, Response } from 'express';
import { query as dbQuery } from '../../config/prisma.js';

const IS_PROD = process.env.NODE_ENV === 'production';
const err = (error: unknown, msg: string, res: Response) =>
  res.status(500).json({
    success: false,
    message: msg,
    error: IS_PROD ? 'Internal server error' : (error as Error).message,
  });

/** H1: Post Engagement — GET /api/analytics/content-engagement */
export const getContentEngagement = async (req: Request, res: Response) => {
  try {
    const { limit = '50', sdgId } = req.query as Record<string, string>;
    const conditions: string[] = [];
    const params: unknown[] = [];

    if (sdgId) {
      params.push(sdgId);
      conditions.push(`"sdgId" = $${params.length}`);
    }

    params.push(parseInt(limit));
    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

    const sql = `
      SELECT * FROM vw_post_engagement
      ${where}
      ORDER BY like_count DESC, comment_count DESC
      LIMIT $${params.length}
    `;
    const result = await (dbQuery as (s: string, p?: unknown[]) => Promise<Record<string, any>[]>)(
      sql,
      params,
    );
    res.json({ success: true, data: result });
  } catch (error: unknown) {
    err(error, 'Error fetching content engagement', res);
  }
};

/** H2: SDG Target Stats — GET /api/analytics/sdg-targets */
export const getSDGTargetStats = async (req: Request, res: Response) => {
  try {
    const { sdgNumber } = req.query as Record<string, string>;
    const params: unknown[] = [];
    let where = '';

    if (sdgNumber) {
      params.push(parseInt(sdgNumber));
      where = `WHERE sdg_number = $1`;
    }

    const sql = `SELECT * FROM vw_challenge_sdg_targets ${where} ORDER BY sdg_number, target_number`;
    const result = await (dbQuery as (s: string, p?: unknown[]) => Promise<Record<string, any>[]>)(
      sql,
      params,
    );
    res.json({ success: true, data: result });
  } catch (error: unknown) {
    err(error, 'Error fetching SDG target stats', res);
  }
};
