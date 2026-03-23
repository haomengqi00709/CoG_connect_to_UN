import express, { Request, Response, Router } from 'express';
import { prisma } from '../config/prisma.js';
import httpCache from '../middleware/httpCache.js';

const router: Router = express.Router();

/**
 * GET /api/leaderboard
 * Top users ranked by SDG points (from materialized view).
 * Mirrors the data at /api/analytics/leaderboard for CoGs compatibility.
 */
router.get('/', httpCache(300, 60), async (req: Request, res: Response) => {
  try {
    const limit = Math.min(parseInt((req.query.limit as string) ?? '50'), 100);
    const offset = parseInt((req.query.offset as string) ?? '0');

    const rows = await prisma.$queryRaw<
      {
        id: string;
        username: string;
        name: string | null;
        avatarUrl: string | null;
        total_points: number;
        total_completions: number;
        sdgs_contributed_to: number;
        follower_count: number;
        ranking: number;
      }[]
    >`
      SELECT
        id, username, name, "avatarUrl",
        total_points, total_completions, sdgs_contributed_to, follower_count,
        ROW_NUMBER() OVER (ORDER BY total_points DESC) AS ranking
      FROM vw_user_leaderboard
      ORDER BY total_points DESC
      LIMIT ${limit} OFFSET ${offset}
    `;

    res.json({
      success: true,
      data: rows,
      pagination: { limit, offset, count: rows.length },
    });
  } catch (error: unknown) {
    console.error('Leaderboard error:', error);
    res.status(500).json({ success: false, message: 'Error fetching leaderboard' });
  }
});

export default router;
