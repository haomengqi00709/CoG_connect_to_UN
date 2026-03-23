/**
 * Health check routes
 * Base path: /health
 * @author Nishitha Thatha Anil
 */
import express, { Request, Response, NextFunction, Router } from 'express';
const router: Router = express.Router();
import { query } from '../config/prisma.js';

const IS_PROD = process.env.NODE_ENV === 'production';

// GET /health — liveness probe
router.get('/', (req: Request, res: Response) => {
  res.json({ status: 'healthy', timestamp: new Date().toISOString() });
});

// GET /health/db — readiness probe (checks database connectivity)
router.get('/db', async (req: Request, res: Response) => {
  try {
    const [row] = await query('SELECT NOW() AS current_time');
    res.json({
      status: 'healthy',
      database: 'connected',
      timestamp: row.current_time,
    });
  } catch (error: unknown) {
    res.status(500).json({
      status: 'unhealthy',
      database: 'disconnected',
      error: IS_PROD ? 'Database connection failed' : (error as Error).message,
    });
  }
});

export default router;
