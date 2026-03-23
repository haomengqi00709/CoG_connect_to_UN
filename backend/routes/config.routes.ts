/**
 * App Config Routes
 * Exposes runtime feature flags and navigation config to the frontend.
 *
 * Public:
 *   GET  /api/config          — all active configs (cached 5 min)
 *   GET  /api/config/:key     — single config by key (cached 5 min)
 *
 * Admin-only:
 *   PUT  /api/config/:key     — upsert a config value
 *   DELETE /api/config/:key   — delete a config entry
 *
 * @author Nishitha Thatha Anil
 */
import express, { Request, Response, NextFunction, Router } from 'express';
import { Prisma } from '@prisma/client';
import { prisma } from '../config/prisma.js';
import authenticate from '../middleware/authenticate.js';
import httpCache from '../middleware/httpCache.js';
import { validate } from '../middleware/validate.js';
import { UpsertConfigSchema } from '../schemas/config.schema.js';

const router: Router = express.Router();

// ── helpers ──────────────────────────────────────────────────────────────────

const requireAdmin = (req: Request, res: Response, next: NextFunction): void => {
  if (req.user?.userType !== 'ADMIN') {
    res.status(403).json({ success: false, message: 'Admin access required' });
    return;
  }
  next();
};

// ── GET /api/config ───────────────────────────────────────────────────────────
router.get('/', httpCache(300, 3600), async (_req: Request, res: Response) => {
  try {
    const configs = await prisma.appConfig.findMany({
      select: { key: true, value: true, description: true, updatedAt: true },
      orderBy: { key: 'asc' },
    });
    res.json({ success: true, data: configs });
  } catch {
    res.status(500).json({ success: false, message: 'Failed to fetch configs' });
  }
});

// ── GET /api/config/:key ──────────────────────────────────────────────────────
router.get('/:key', httpCache(300, 3600), async (req: Request, res: Response) => {
  const key = req.params['key'] as string;
  try {
    const config = await prisma.appConfig.findUnique({
      where: { key },
      select: { key: true, value: true, description: true, updatedAt: true },
    });
    if (!config) {
      res.status(404).json({ success: false, message: `Config key '${key}' not found` });
      return;
    }
    res.json({ success: true, data: config });
  } catch {
    res.status(500).json({ success: false, message: 'Failed to fetch config' });
  }
});

// ── PUT /api/config/:key  (admin) ─────────────────────────────────────────────
router.put(
  '/:key',
  authenticate,
  requireAdmin,
  validate(UpsertConfigSchema),
  async (req: Request, res: Response) => {
    const { value, description } = req.body as { value: unknown; description?: string };
    const jsonValue = value as Prisma.InputJsonValue;
    const key = req.params['key'] as string;
    try {
      const config = await prisma.appConfig.upsert({
        where: { key },
        update: { value: jsonValue, ...(description !== undefined && { description }) },
        create: { key, value: jsonValue, ...(description !== undefined && { description }) },
      });
      res.json({ success: true, data: config });
    } catch {
      res.status(500).json({ success: false, message: 'Failed to update config' });
    }
  },
);

// ── DELETE /api/config/:key  (admin) ─────────────────────────────────────────
router.delete('/:key', authenticate, requireAdmin, async (req: Request, res: Response) => {
  const key = req.params['key'] as string;
  try {
    await prisma.appConfig.delete({ where: { key } });
    res.json({ success: true, message: `Config '${key}' deleted` });
  } catch (err: unknown) {
    const isNotFound = (err as { code?: string }).code === 'P2025';
    if (isNotFound) {
      res.status(404).json({ success: false, message: `Config key '${key}' not found` });
      return;
    }
    res.status(500).json({ success: false, message: 'Failed to delete config' });
  }
});

export default router;
