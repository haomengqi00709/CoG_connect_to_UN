import express, { Request, Response, NextFunction, Router } from 'express';
const router: Router = express.Router();
import sdgController from '../controllers/sdg.controller.js';
import httpCache from '../middleware/httpCache.js';

/**
 * SDG Routes
 * Base path: /api/sdgs
 * @author Nishitha Thatha Anil
 */

// GET /api/sdgs - Get all SDGs
// SDG definitions are static — cache aggressively (1h fresh, 24h SWR).
// Express auto-generates a weak ETag for every res.json() response and
// returns 304 when If-None-Match matches, so conditional requests work
// without any extra code.
router.get('/', httpCache(3600, 86400), sdgController.getAll);

// GET /api/sdgs/:id - Get SDG by ID
router.get('/:id', httpCache(3600, 86400), sdgController.getById);

// GET /api/sdgs/:id/details - Get SDG with detailed stats
// Includes live completion counts — shorter TTL (5 min fresh, 1h SWR).
router.get('/:id/details', httpCache(300, 3600), sdgController.getDetails);

// GET /api/sdgs/:id/challenges - Get challenges for SDG
router.get('/:id/challenges', httpCache(300, 3600), sdgController.getChallenges);

// GET /api/sdgs/:id/actions - Real-time completions feed — no caching.
router.get('/:id/actions', sdgController.getActions);

// GET /api/sdgs/:id/stats - Time-series stats — no caching.
router.get('/:id/stats', sdgController.getStats);

// GET /api/sdgs/:id/target-progress - Live progress metrics — no caching.
router.get('/:id/target-progress', sdgController.getTargetProgress);

// GET /api/sdgs/:id/indicator-progress - Indicator-level rollup — no caching.
router.get('/:id/indicator-progress', sdgController.getIndicatorProgress);

export default router;
