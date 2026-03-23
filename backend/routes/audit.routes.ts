/**
 * Audit Log Routes
 * Read-only access to the audit trail. Admin only.
 *
 *   GET /api/audit                       — paginated log with filters
 *   GET /api/audit/:table/:recordId      — history for a specific record
 *
 * Query params for GET /api/audit:
 *   table      — filter by tableName  (e.g. "User", "Challenge")
 *   recordId   — filter by recordId
 *   action     — filter by AuditAction enum value
 *   changedBy  — filter by actor userId
 *   from       — ISO date, lower bound on createdAt
 *   to         — ISO date, upper bound on createdAt
 *   page, limit
 *
 * @author Nishitha Thatha Anil
 */
import express, { Request, Response, NextFunction, Router } from 'express';
import { prisma } from '../config/prisma.js';
import authenticate from '../middleware/authenticate.js';
import { AuditAction, Prisma } from '@prisma/client';

const router: Router = express.Router();

// All audit routes require admin
router.use(authenticate);
router.use((req: Request, res: Response, next: NextFunction) => {
  if (req.user?.userType !== 'ADMIN') {
    res.status(403).json({ success: false, message: 'Admin access required' });
    return;
  }
  next();
});

const parsePage = (q: Record<string, string>) => ({
  page: Math.max(1, parseInt(q['page'] || '1', 10)),
  limit: Math.min(100, parseInt(q['limit'] || '50', 10)),
});

// ── GET /api/audit ────────────────────────────────────────────────────────────
router.get('/', async (req: Request, res: Response) => {
  const q = req.query as Record<string, string>;
  const { page, limit } = parsePage(q);

  const where: Prisma.AuditLogWhereInput = {
    ...(q['table'] && { tableName: q['table'] }),
    ...(q['recordId'] && { recordId: q['recordId'] }),
    ...(q['changedBy'] && { changedBy: q['changedBy'] }),
    ...(q['action'] &&
      Object.values(AuditAction).includes(q['action'] as AuditAction) && {
        action: q['action'] as AuditAction,
      }),
    ...((q['from'] || q['to']) && {
      createdAt: {
        ...(q['from'] && { gte: new Date(q['from']) }),
        ...(q['to'] && { lte: new Date(q['to']) }),
      },
    }),
  };

  try {
    const [logs, total] = await Promise.all([
      prisma.auditLog.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.auditLog.count({ where }),
    ]);
    res.json({
      success: true,
      data: logs,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch {
    res.status(500).json({ success: false, message: 'Failed to fetch audit logs' });
  }
});

// ── GET /api/audit/:table/:recordId ──────────────────────────────────────────
router.get('/:table/:recordId', async (req: Request, res: Response) => {
  const tableName = req.params['table'] as string;
  const recordId = req.params['recordId'] as string;
  const { page, limit } = parsePage(req.query as Record<string, string>);

  try {
    const [logs, total] = await Promise.all([
      prisma.auditLog.findMany({
        where: { tableName, recordId },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.auditLog.count({ where: { tableName, recordId } }),
    ]);
    res.json({
      success: true,
      data: logs,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch {
    res.status(500).json({ success: false, message: 'Failed to fetch audit history' });
  }
});

export default router;
