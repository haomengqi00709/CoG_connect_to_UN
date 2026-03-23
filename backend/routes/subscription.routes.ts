/**
 * User SDG Subscription Routes
 * Per-user opt-in/out for SDG notifications.
 *
 * All routes require authentication.
 *
 *   GET    /api/subscriptions          — user's subscribed SDGs
 *   POST   /api/subscriptions/:sdgId   — subscribe to an SDG
 *   DELETE /api/subscriptions/:sdgId   — unsubscribe from an SDG
 *   PUT    /api/subscriptions          — bulk-replace (replace all at once)
 *
 * @author Nishitha Thatha Anil
 */
import express, { Request, Response, Router } from 'express';
import { prisma } from '../config/prisma.js';
import authenticate from '../middleware/authenticate.js';
import { validate } from '../middleware/validate.js';
import { BulkSubscribeSchema } from '../schemas/subscription.schema.js';

const router: Router = express.Router();

// All subscription routes require auth
router.use(authenticate);

// ── GET /api/subscriptions ────────────────────────────────────────────────────
router.get('/', async (req: Request, res: Response) => {
  try {
    const userId = req.user!.id;
    const subs = await prisma.userSdgSubscription.findMany({
      where: { userId },
      include: {
        sdg: { select: { id: true, sdgNumber: true, name: true, color: true, icon: true } },
      },
      orderBy: { sdg: { sdgNumber: 'asc' } },
    });
    res.json({ success: true, data: subs.map((s) => s.sdg) });
  } catch {
    res.status(500).json({ success: false, message: 'Failed to fetch subscriptions' });
  }
});

// ── POST /api/subscriptions/:sdgId ───────────────────────────────────────────
router.post('/:sdgId', async (req: Request, res: Response) => {
  const userId = req.user!.id;
  const sdgId = req.params['sdgId'] as string;
  try {
    // Verify SDG exists
    const sdg = await prisma.sDG.findUnique({
      where: { id: sdgId },
      select: { id: true, sdgNumber: true, name: true },
    });
    if (!sdg) {
      res.status(404).json({ success: false, message: 'SDG not found' });
      return;
    }
    // Upsert — idempotent
    await prisma.userSdgSubscription.upsert({
      where: { userId_sdgId: { userId, sdgId } },
      update: {},
      create: { userId, sdgId },
    });
    res
      .status(201)
      .json({ success: true, message: `Subscribed to SDG ${sdg.sdgNumber}: ${sdg.name}` });
  } catch {
    res.status(500).json({ success: false, message: 'Failed to subscribe' });
  }
});

// ── DELETE /api/subscriptions/:sdgId ─────────────────────────────────────────
router.delete('/:sdgId', async (req: Request, res: Response) => {
  const userId = req.user!.id;
  const sdgId = req.params['sdgId'] as string;
  try {
    await prisma.userSdgSubscription.deleteMany({ where: { userId, sdgId } });
    res.json({ success: true, message: 'Unsubscribed' });
  } catch {
    res.status(500).json({ success: false, message: 'Failed to unsubscribe' });
  }
});

// ── PUT /api/subscriptions  (bulk replace) ────────────────────────────────────
// Body: { sdgIds: string[] }
router.put('/', validate(BulkSubscribeSchema), async (req: Request, res: Response) => {
  const userId = req.user!.id;
  const { sdgIds } = req.body as { sdgIds: string[] };
  const unique = [...new Set(sdgIds)].slice(0, 17);

  try {
    // Validate all sdgIds exist
    const found = await prisma.sDG.findMany({
      where: { id: { in: unique } },
      select: { id: true },
    });
    if (found.length !== unique.length) {
      const missing = unique.filter((id) => !found.some((s) => s.id === id));
      res.status(400).json({ success: false, message: `Unknown SDG id(s): ${missing.join(', ')}` });
      return;
    }

    await prisma.$transaction([
      prisma.userSdgSubscription.deleteMany({ where: { userId } }),
      ...(unique.length > 0
        ? [
            prisma.userSdgSubscription.createMany({
              data: unique.map((sdgId) => ({ userId, sdgId })),
              skipDuplicates: true,
            }),
          ]
        : []),
    ]);
    res.json({ success: true, message: `Subscriptions updated (${unique.length} SDGs)` });
  } catch {
    res.status(500).json({ success: false, message: 'Failed to update subscriptions' });
  }
});

export default router;
