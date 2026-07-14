import express, { Request, Response, NextFunction, Router } from 'express';
const router: Router = express.Router();
import challengeController from '../controllers/challenge.controller.js';
import { prisma } from '../config/prisma.js';
import authenticate from '../middleware/authenticate.js';
import { validate } from '../middleware/validate.js';
import { z } from 'zod';
import { AI_ENABLED } from '../services/aiClassifier.service.js';
import {
  suggestIndicatorsForChallenge,
  suggestIndicatorsOneShot,
} from '../services/indicatorSuggest.js';

/**
 * Challenge Routes
 * Base path: /api/challenges
 * @author Nishitha Thatha Anil
 */

// GET /api/challenges - Get all challenges (with optional filters)
router.get('/', challengeController.getAll);

// GET /api/challenges/top - Get top challenges
router.get('/top', challengeController.getTop);

// GET /api/challenges/stats - Get challenge statistics
router.get('/stats', challengeController.getStatistics);

// GET /api/challenges/performance - Get performance analysis
router.get('/performance', challengeController.getPerformanceAnalysis);

// GET /api/challenges/search - Search challenges
router.get('/search', challengeController.search);

// ── POST /api/challenges/suggest-indicators ──────────────────────────────────
// Public AI demo (read-only, no persistence): given a challenge title + SDG(s),
// returns the specific UN indicator(s) the AI maps it to, with rationale.
const SuggestSchema = z.object({
  title: z.string().min(1).max(300),
  description: z.string().max(4000).optional(),
  // Optional: if omitted/empty, the AI infers the SDG(s) itself (fully automatic).
  sdgNumbers: z.array(z.number().int().min(1).max(17)).max(17).optional(),
});

router.post('/suggest-indicators', validate(SuggestSchema), async (req: Request, res: Response) => {
  try {
    if (!AI_ENABLED) {
      res.json({
        success: true,
        aiEnabled: false,
        data: [],
        message: 'AI not configured — set LLM_API_KEY (Kimi) in backend/.env.local',
      });
      return;
    }
    const { title, description, sdgNumbers } = req.body as {
      title: string;
      description?: string;
      sdgNumbers?: number[];
    };

    // Fully automatic: let the AI pick the SDG(s) when the caller didn't.
    const autoInferred = !sdgNumbers || sdgNumbers.length === 0;
    let data;
    if (autoInferred) {
      // Option B: ONE LLM call for SDG + indicator, then validate codes vs the DB.
      const oneShot = await suggestIndicatorsOneShot(prisma, { title, description, maxK: 3 });
      data = oneShot.data;
    } else {
      // Manual SDG(s): constrained pick within the chosen SDG's indicators.
      data = await suggestIndicatorsForChallenge(prisma, {
        title,
        description,
        sdgTargets: sdgNumbers.map((n) => ({ sdgNumber: n })),
      });
    }
    res.json({ success: true, aiEnabled: true, autoInferred, data });
  } catch (error: unknown) {
    console.error('Suggest indicators error:', error);
    res.status(500).json({ success: false, message: 'Error suggesting indicators' });
  }
});

// GET /api/challenges/difficulty/:difficulty - Get by difficulty
router.get('/difficulty/:difficulty', challengeController.getByDifficulty);

// GET /api/challenges/code/:code - Get by challenge code
router.get('/code/:code', challengeController.getByCode);

// GET /api/challenges/:id - Get challenge by ID
router.get('/:id', challengeController.getById);

// ── PATCH /api/challenges/:id/progress ───────────────────────────────────────
// Update proof/notes/quantity on the caller's UserChallenge record for this challenge.

const ProgressSchema = z.object({
  proofUrl: z.string().url().optional(),
  notes: z.string().max(2000).optional(),
  quantity: z.number().optional(),
  unit: z.string().max(50).optional(),
  impactDescription: z.string().max(1000).optional(),
});

router.patch(
  '/:id/progress',
  authenticate,
  validate(ProgressSchema),
  async (req: Request, res: Response) => {
    try {
      const { proofUrl, notes, quantity, unit, impactDescription } = req.body;
      const userId = req.user!.id;
      const challengeId = req.params.id as string;

      const existing = await prisma.userChallenge.findUnique({
        where: { userId_challengeId: { userId, challengeId } },
      });
      if (!existing) {
        return res
          .status(404)
          .json({ success: false, message: 'You have not joined this challenge' });
      }

      const updated = await prisma.userChallenge.update({
        where: { userId_challengeId: { userId, challengeId } },
        data: {
          ...(proofUrl !== undefined && { proofUrl }),
          ...(notes !== undefined && { notes }),
          ...(quantity !== undefined && { quantity }),
          ...(unit !== undefined && { unit }),
          ...(impactDescription !== undefined && { impactDescription }),
        },
      });

      res.json({ success: true, message: 'Progress updated', data: updated });
    } catch (error: unknown) {
      console.error('Update progress error:', error);
      res.status(500).json({ success: false, message: 'Error updating progress' });
    }
  },
);

export default router;
