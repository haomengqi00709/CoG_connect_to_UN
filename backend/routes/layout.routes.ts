/**
 * Page Layout Routes — Server-Driven UI
 *
 * Layouts define the full page structure (component tree, slots, config).
 * Overrides allow per-user or per-userType customisation on top of a layout.
 *
 * Resolution order the frontend should apply:
 *   1. User-specific override  (userId matches)
 *   2. UserType override       (userType matches)
 *   3. Global layout           (fallback)
 *
 * Public:
 *   GET  /api/layouts                    — all active layouts (slugs + names)
 *   GET  /api/layouts/:slug              — layout + resolved override for caller
 *   GET  /api/layouts/:slug/raw          — layout without override (admin only)
 *
 * Admin (layout management):
 *   POST   /api/layouts                  — create layout
 *   PUT    /api/layouts/:slug            — update layout structure / meta
 *   DELETE /api/layouts/:slug            — deactivate layout
 *
 * Admin (override management):
 *   GET    /api/layouts/:slug/overrides           — list overrides for a layout
 *   POST   /api/layouts/:slug/overrides           — create override
 *   PUT    /api/layouts/:slug/overrides/:id       — update override
 *   DELETE /api/layouts/:slug/overrides/:id       — delete override
 *
 * @author Nishitha Thatha Anil
 */
import express, { Request, Response, NextFunction, Router } from 'express';
import { prisma } from '../config/prisma.js';
import authenticate from '../middleware/authenticate.js';
import httpCache from '../middleware/httpCache.js';
import { UserType, Prisma } from '@prisma/client';
import { validate } from '../middleware/validate.js';
import {
  CreateLayoutSchema,
  UpdateLayoutSchema,
  CreateOverrideSchema,
  UpdateOverrideSchema,
} from '../schemas/layout.schema.js';

const router: Router = express.Router();

// ── Auth helpers ──────────────────────────────────────────────────────────────
const requireAdmin = (req: Request, res: Response, next: NextFunction): void => {
  if (req.user?.userType !== 'ADMIN') {
    res.status(403).json({ success: false, message: 'Admin access required' });
    return;
  }
  next();
};

// ── Resolve override for a caller ─────────────────────────────────────────────
// Returns the merged structure: layout.structure deep-merged with the best override.
function mergeStructure(base: unknown, override: unknown | null | undefined): unknown {
  if (!override || typeof override !== 'object' || typeof base !== 'object') return base;
  return { ...(base as object), ...(override as object) };
}

// =============================================================================
// PUBLIC — list & resolve
// =============================================================================

// GET /api/layouts — all active layouts (names + slugs, no structure blob)
router.get('/', httpCache(300, 3600), async (_req: Request, res: Response) => {
  try {
    const layouts = await prisma.pageLayout.findMany({
      where: { isActive: true },
      select: { id: true, slug: true, name: true, version: true, updatedAt: true },
      orderBy: { slug: 'asc' },
    });
    res.json({ success: true, data: layouts });
  } catch {
    res.status(500).json({ success: false, message: 'Failed to fetch layouts' });
  }
});

// GET /api/layouts/:slug — layout + best-match override resolved for caller
router.get('/:slug', httpCache(60, 300), async (req: Request, res: Response) => {
  const slug = req.params['slug'] as string;
  const userId = req.user?.id;
  const userType = req.user?.userType as UserType | undefined;

  try {
    const layout = await prisma.pageLayout.findUnique({
      where: { slug },
      include: {
        overrides: {
          where: {
            isActive: true,
            OR: [...(userId ? [{ userId }] : []), ...(userType ? [{ userType }] : [])],
          },
        },
      },
    });

    if (!layout || !layout.isActive) {
      res.status(404).json({ success: false, message: `Layout '${slug}' not found` });
      return;
    }

    // Pick best override: user-specific first, then userType
    const userOverride = layout.overrides.find((o) => o.userId === userId);
    const typeOverride = layout.overrides.find((o) => o.userType === userType);
    const bestOverride = userOverride ?? typeOverride ?? null;

    const resolved = mergeStructure(layout.structure, bestOverride?.structure);

    res.json({
      success: true,
      data: {
        id: layout.id,
        slug: layout.slug,
        name: layout.name,
        version: layout.version,
        structure: resolved,
        overrideId: bestOverride?.id ?? null,
        updatedAt: layout.updatedAt,
      },
    });
  } catch {
    res.status(500).json({ success: false, message: 'Failed to fetch layout' });
  }
});

// GET /api/layouts/:slug/raw — raw layout without override (admin)
router.get('/:slug/raw', authenticate, requireAdmin, async (req: Request, res: Response) => {
  const slug = req.params['slug'] as string;
  try {
    const layout = await prisma.pageLayout.findUnique({ where: { slug } });
    if (!layout) {
      res.status(404).json({ success: false, message: `Layout '${slug}' not found` });
      return;
    }
    res.json({ success: true, data: layout });
  } catch {
    res.status(500).json({ success: false, message: 'Failed to fetch layout' });
  }
});

// =============================================================================
// ADMIN — layout CRUD
// =============================================================================

// POST /api/layouts
router.post(
  '/',
  authenticate,
  requireAdmin,
  validate(CreateLayoutSchema),
  async (req: Request, res: Response) => {
    const { slug, name, structure, isActive } = req.body as {
      slug: string;
      name: string;
      structure: Record<string, unknown>;
      isActive: boolean;
    };

    try {
      const layout = await prisma.pageLayout.create({
        data: { slug, name, structure: structure as Prisma.InputJsonValue, isActive },
      });
      res.status(201).json({ success: true, data: layout });
    } catch (err: unknown) {
      const isDupe = (err as { code?: string }).code === 'P2002';
      if (isDupe) {
        res.status(409).json({ success: false, message: `Slug '${slug}' already exists` });
        return;
      }
      res.status(500).json({ success: false, message: 'Failed to create layout' });
    }
  },
);

// PUT /api/layouts/:slug
router.put(
  '/:slug',
  authenticate,
  requireAdmin,
  validate(UpdateLayoutSchema),
  async (req: Request, res: Response) => {
    const slug = req.params['slug'] as string;
    const { name, structure, isActive } = req.body as {
      name?: string;
      structure?: unknown;
      isActive?: boolean;
    };

    try {
      const layout = await prisma.pageLayout.update({
        where: { slug },
        data: {
          ...(name !== undefined && { name }),
          ...(structure !== undefined && { structure: structure as Prisma.InputJsonValue }),
          ...(isActive !== undefined && { isActive }),
          version: { increment: 1 },
        },
      });
      res.json({ success: true, data: layout });
    } catch (err: unknown) {
      const notFound = (err as { code?: string }).code === 'P2025';
      if (notFound) {
        res.status(404).json({ success: false, message: `Layout '${slug}' not found` });
        return;
      }
      res.status(500).json({ success: false, message: 'Failed to update layout' });
    }
  },
);

// DELETE /api/layouts/:slug — deactivate (soft)
router.delete('/:slug', authenticate, requireAdmin, async (req: Request, res: Response) => {
  const slug = req.params['slug'] as string;
  try {
    await prisma.pageLayout.update({ where: { slug }, data: { isActive: false } });
    res.json({ success: true, message: `Layout '${slug}' deactivated` });
  } catch (err: unknown) {
    const notFound = (err as { code?: string }).code === 'P2025';
    if (notFound) {
      res.status(404).json({ success: false, message: `Layout '${slug}' not found` });
      return;
    }
    res.status(500).json({ success: false, message: 'Failed to deactivate layout' });
  }
});

// =============================================================================
// ADMIN — override CRUD
// =============================================================================

// GET /api/layouts/:slug/overrides
router.get('/:slug/overrides', authenticate, requireAdmin, async (req: Request, res: Response) => {
  const slug = req.params['slug'] as string;
  try {
    const layout = await prisma.pageLayout.findUnique({ where: { slug }, select: { id: true } });
    if (!layout) {
      res.status(404).json({ success: false, message: `Layout '${slug}' not found` });
      return;
    }

    const overrides = await prisma.pageLayoutOverride.findMany({
      where: { layoutId: layout.id },
      include: { user: { select: { id: true, username: true, userType: true } } },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ success: true, data: overrides });
  } catch {
    res.status(500).json({ success: false, message: 'Failed to fetch overrides' });
  }
});

// POST /api/layouts/:slug/overrides
// Body: { userId?, userType?, structure?, isActive? }
// Exactly one of userId or userType must be provided (DB CHECK enforces this too).
router.post(
  '/:slug/overrides',
  authenticate,
  requireAdmin,
  validate(CreateOverrideSchema),
  async (req: Request, res: Response) => {
    const slug = req.params['slug'] as string;
    const { userId, userType, structure, isActive } = req.body as {
      userId?: string;
      userType?: UserType;
      structure?: unknown;
      isActive: boolean;
    };

    try {
      const layout = await prisma.pageLayout.findUnique({ where: { slug }, select: { id: true } });
      if (!layout) {
        res.status(404).json({ success: false, message: `Layout '${slug}' not found` });
        return;
      }

      const override = await prisma.pageLayoutOverride.create({
        data: {
          layoutId: layout.id,
          userId: userId ?? null,
          userType: userType ?? null,
          structure:
            structure !== undefined ? (structure as Prisma.InputJsonValue) : Prisma.JsonNull,
          isActive,
        },
      });
      res.status(201).json({ success: true, data: override });
    } catch (err: unknown) {
      const isDupe = (err as { code?: string }).code === 'P2002';
      if (isDupe) {
        res.status(409).json({ success: false, message: 'Override for this scope already exists' });
        return;
      }
      res.status(500).json({ success: false, message: 'Failed to create override' });
    }
  },
);

// PUT /api/layouts/:slug/overrides/:id
router.put(
  '/:slug/overrides/:id',
  authenticate,
  requireAdmin,
  validate(UpdateOverrideSchema),
  async (req: Request, res: Response) => {
    const id = req.params['id'] as string;
    const { structure, isActive } = req.body as { structure?: unknown; isActive?: boolean };

    try {
      const override = await prisma.pageLayoutOverride.update({
        where: { id },
        data: {
          ...(structure !== undefined && { structure: structure as Prisma.InputJsonValue }),
          ...(isActive !== undefined && { isActive }),
        },
      });
      res.json({ success: true, data: override });
    } catch (err: unknown) {
      const notFound = (err as { code?: string }).code === 'P2025';
      if (notFound) {
        res.status(404).json({ success: false, message: 'Override not found' });
        return;
      }
      res.status(500).json({ success: false, message: 'Failed to update override' });
    }
  },
);

// DELETE /api/layouts/:slug/overrides/:id
router.delete(
  '/:slug/overrides/:id',
  authenticate,
  requireAdmin,
  async (req: Request, res: Response) => {
    const id = req.params['id'] as string;
    try {
      await prisma.pageLayoutOverride.delete({ where: { id } });
      res.json({ success: true, message: 'Override deleted' });
    } catch (err: unknown) {
      const notFound = (err as { code?: string }).code === 'P2025';
      if (notFound) {
        res.status(404).json({ success: false, message: 'Override not found' });
        return;
      }
      res.status(500).json({ success: false, message: 'Failed to delete override' });
    }
  },
);

export default router;
