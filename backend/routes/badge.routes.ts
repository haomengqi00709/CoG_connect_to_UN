/**
 * Badge Routes
 *
 *   GET /api/badges                 — all badge definitions (public, cached)
 *   GET /api/badges/user/:userId    — badges earned by a specific user
 *   GET /api/badges/me              — own earned badges (auth required)
 *
 * @author Nishitha Thatha Anil
 */
import express, { Request, Response, Router } from 'express';
import { prisma } from '../config/prisma.js';
import authenticate from '../middleware/authenticate.js';
import httpCache from '../middleware/httpCache.js';

const router: Router = express.Router();

// ── GET /api/badges ───────────────────────────────────────────────────────────
// All badge definitions ordered by category then threshold — cached 1 hour
router.get('/', httpCache(3600, 86400), async (_req: Request, res: Response) => {
  try {
    const badges = await prisma.badge.findMany({
      orderBy: [{ category: 'asc' }, { pointsRequired: 'asc' }, { completionsRequired: 'asc' }],
    });
    res.json({ success: true, data: badges });
  } catch {
    res.status(500).json({ success: false, message: 'Failed to fetch badges' });
  }
});

// ── GET /api/badges/me ────────────────────────────────────────────────────────
// Must be before /:userId to avoid route conflict
router.get('/me', authenticate, async (req: Request, res: Response) => {
  try {
    const userId = req.user!.id;
    const earned = await prisma.userBadge.findMany({
      where: { userId },
      include: { badge: true },
      orderBy: { awardedAt: 'desc' },
    });
    res.json({ success: true, data: earned });
  } catch {
    res.status(500).json({ success: false, message: 'Failed to fetch your badges' });
  }
});

// ── GET /api/badges/user/:userId ──────────────────────────────────────────────
router.get('/user/:userId', async (req: Request, res: Response) => {
  const userId = req.params['userId'] as string;
  try {
    const earned = await prisma.userBadge.findMany({
      where: { userId },
      include: { badge: true },
      orderBy: { awardedAt: 'desc' },
    });
    res.json({ success: true, data: earned });
  } catch {
    res.status(500).json({ success: false, message: 'Failed to fetch user badges' });
  }
});

export default router;
