/**
 * Notification Routes
 *
 *   GET    /api/notifications             — paginated list (newest first)
 *   GET    /api/notifications/count       — unread count for badge
 *   PATCH  /api/notifications/read-all   — mark all as read
 *   PATCH  /api/notifications/:id/read   — mark one as read
 *   DELETE /api/notifications/:id        — delete one
 *
 * All routes require authentication.
 * @author Nishitha Thatha Anil
 */
import express, { Request, Response, Router } from 'express';
import { prisma } from '../config/prisma.js';
import authenticate from '../middleware/authenticate.js';

const router: Router = express.Router();

// ── GET /api/notifications ────────────────────────────────────────────────────

router.get('/', authenticate, async (req: Request, res: Response) => {
  try {
    const page = Math.max(1, parseInt((req.query.page as string) ?? '1'));
    const limit = Math.min(50, Math.max(1, parseInt((req.query.limit as string) ?? '20')));
    const skip = (page - 1) * limit;

    const [notifications, total] = await Promise.all([
      prisma.notification.findMany({
        where: { userId: req.user!.id },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
        include: {
          actor: {
            select: { id: true, username: true, name: true, avatarUrl: true },
          },
        },
      }),
      prisma.notification.count({ where: { userId: req.user!.id } }),
    ]);

    res.json({
      success: true,
      data: notifications,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error: unknown) {
    console.error('List notifications error:', error);
    res.status(500).json({ success: false, message: 'Error fetching notifications' });
  }
});

// ── GET /api/notifications/count ─────────────────────────────────────────────

router.get('/count', authenticate, async (req: Request, res: Response) => {
  try {
    const count = await prisma.notification.count({
      where: { userId: req.user!.id, read: false },
    });
    res.json({ success: true, data: { count } });
  } catch (error: unknown) {
    console.error('Notification count error:', error);
    res.status(500).json({ success: false, message: 'Error fetching notification count' });
  }
});

// ── PATCH /api/notifications/read-all ────────────────────────────────────────

router.patch('/read-all', authenticate, async (req: Request, res: Response) => {
  try {
    const { count } = await prisma.notification.updateMany({
      where: { userId: req.user!.id, read: false },
      data: { read: true },
    });
    res.json({ success: true, data: { updated: count } });
  } catch (error: unknown) {
    console.error('Mark all read error:', error);
    res.status(500).json({ success: false, message: 'Error marking notifications as read' });
  }
});

// ── PATCH /api/notifications/:id/read ────────────────────────────────────────

router.patch('/:id/read', authenticate, async (req: Request, res: Response) => {
  try {
    const notification = await prisma.notification.findUnique({
      where: { id: req.params.id as string },
    });

    if (!notification) {
      return res.status(404).json({ success: false, message: 'Notification not found' });
    }
    if (notification.userId !== req.user!.id) {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }

    const updated = await prisma.notification.update({
      where: { id: req.params.id as string },
      data: { read: true },
    });

    res.json({ success: true, data: updated });
  } catch (error: unknown) {
    console.error('Mark one read error:', error);
    res.status(500).json({ success: false, message: 'Error marking notification as read' });
  }
});

// ── DELETE /api/notifications/:id ────────────────────────────────────────────

router.delete('/:id', authenticate, async (req: Request, res: Response) => {
  try {
    const notification = await prisma.notification.findUnique({
      where: { id: req.params.id as string },
    });

    if (!notification) {
      return res.status(404).json({ success: false, message: 'Notification not found' });
    }
    if (notification.userId !== req.user!.id) {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }

    await prisma.notification.delete({ where: { id: req.params.id as string } });
    res.status(204).send();
  } catch (error: unknown) {
    console.error('Delete notification error:', error);
    res.status(500).json({ success: false, message: 'Error deleting notification' });
  }
});

export default router;
