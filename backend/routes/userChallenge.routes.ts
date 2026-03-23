import express, { Request, Response, NextFunction, Router } from 'express';
const router: Router = express.Router();
import UserChallenge from '../models/userChallenge.model.js';
import authenticate from '../middleware/authenticate.js';
import { validate } from '../middleware/validate.js';
import {
  JoinChallengeSchema,
  JoinChallengeInput,
  CompleteSchema,
  CompleteInput,
  VerifySchema,
  VerifyInput,
  RejectSchema,
  RejectInput,
  UpdateUserChallengeSchema,
  UpdateUserChallengeInput,
} from '../schemas/challenge.schema.js';
import { checkAndAwardBadges } from '../services/badge.service.js';
import { updateStreak } from '../services/streak.service.js';

/**
 * User Challenge Routes
 * Handles challenge participation, completion, and tracking
 * @author Nishitha Thatha Anil
 *
 * IMPORTANT: Routes are ordered from most specific to least specific
 * Parameterized routes (/:id) must come AFTER literal routes
 */

/**
 * @route   GET /api/user-challenges
 * @desc    Get all user challenges with filters
 * @access  Public
 */
router.get('/', async (req: Request, res: Response) => {
  try {
    const {
      user_id,
      challenge_id,
      completed,
      sdg_id,
      start_date,
      end_date,
      location,
      verification_status,
      limit = '50',
      offset = '0',
    } = req.query as Record<string, string>;

    const filters: Record<string, unknown> = {};
    if (user_id) filters.user_id = user_id;
    if (challenge_id) filters.challenge_id = challenge_id;
    if (completed !== undefined) filters.completed = completed === 'true';
    if (sdg_id) filters.sdg_id = sdg_id;
    if (start_date) filters.start_date = start_date;
    if (end_date) filters.end_date = end_date;
    if (location) filters.location = location;
    if (verification_status) filters.verification_status = verification_status;

    const pagination = {
      limit: parseInt(limit),
      offset: parseInt(offset),
    };

    const userChallenges = await UserChallenge.findAll(filters, pagination);

    res.json({
      success: true,
      data: userChallenges,
      pagination: {
        limit: pagination.limit,
        offset: pagination.offset,
        count: userChallenges.length,
      },
    });
  } catch (error: unknown) {
    console.error('Get user challenges error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching user challenges',
      error: (error as Error).message,
    });
  }
});

/**
 * @route   GET /api/user-challenges/count
 * @desc    Count user challenges with filters
 * @access  Public
 */
router.get('/count', async (req: Request, res: Response) => {
  try {
    const { user_id, challenge_id, completed, sdg_id } = req.query as Record<string, string>;

    const filters: Record<string, unknown> = {};
    if (user_id) filters.user_id = user_id;
    if (challenge_id) filters.challenge_id = challenge_id;
    if (completed !== undefined) filters.completed = completed === 'true';
    if (sdg_id) filters.sdg_id = sdg_id;

    const count = await UserChallenge.count(filters);

    res.json({
      success: true,
      data: { count },
    });
  } catch (error: unknown) {
    console.error('Count user challenges error:', error);
    res.status(500).json({
      success: false,
      message: 'Error counting user challenges',
      error: (error as Error).message,
    });
  }
});

/**
 * @route   GET /api/user-challenges/analytics/timeline
 * @desc    Get completions timeline
 * @access  Public
 */
router.get('/analytics/timeline', async (req: Request, res: Response) => {
  try {
    const {
      interval = 'day',
      limit = '30',
      user_id,
      challenge_id,
      sdg_id,
    } = req.query as Record<string, string>;

    const filters: Record<string, unknown> = {};
    if (user_id) filters.user_id = user_id;
    if (challenge_id) filters.challenge_id = challenge_id;
    if (sdg_id) filters.sdg_id = sdg_id;

    const timeline = await UserChallenge.getTimeline(interval, parseInt(limit), filters);

    res.json({
      success: true,
      data: timeline,
    });
  } catch (error: unknown) {
    console.error('Get timeline error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching timeline',
      error: (error as Error).message,
    });
  }
});

/**
 * @route   GET /api/user-challenges/analytics/locations
 * @desc    Get completions by location
 * @access  Public
 */
router.get('/analytics/locations', async (req: Request, res: Response) => {
  try {
    const locations = await UserChallenge.getByLocation();

    res.json({
      success: true,
      data: locations,
    });
  } catch (error: unknown) {
    console.error('Get locations error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching locations',
      error: (error as Error).message,
    });
  }
});

/**
 * @route   GET /api/user-challenges/analytics/recent
 * @desc    Get recent completions
 * @access  Public
 */
router.get('/analytics/recent', async (req: Request, res: Response) => {
  try {
    const { limit = '10' } = req.query as Record<string, string>;
    const recent = await UserChallenge.getRecent(parseInt(limit));

    res.json({
      success: true,
      data: recent,
    });
  } catch (error: unknown) {
    console.error('Get recent error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching recent completions',
      error: (error as Error).message,
    });
  }
});

/**
 * @route   GET /api/user-challenges/analytics/statistics
 * @desc    Get user challenge statistics
 * @access  Public
 */
router.get('/analytics/statistics', async (req: Request, res: Response) => {
  try {
    const { user_id, challenge_id, sdg_id, start_date, end_date } = req.query as Record<
      string,
      string
    >;

    const filters: Record<string, unknown> = {};
    if (user_id) filters.user_id = user_id;
    if (challenge_id) filters.challenge_id = challenge_id;
    if (sdg_id) filters.sdg_id = sdg_id;
    if (start_date) filters.start_date = start_date;
    if (end_date) filters.end_date = end_date;

    const statistics = await UserChallenge.getStatistics(filters);

    res.json({
      success: true,
      data: statistics,
    });
  } catch (error: unknown) {
    console.error('Get statistics error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching statistics',
      error: (error as Error).message,
    });
  }
});

/**
 * @route   GET /api/user-challenges/user/:userId/active
 * @desc    Get user's active challenges
 * @access  Public
 */
router.get('/user/:userId/active', async (req: Request, res: Response) => {
  try {
    const active = await UserChallenge.getUserActiveChallenges(req.params.userId as string);

    res.json({
      success: true,
      data: active,
    });
  } catch (error: unknown) {
    console.error('Get active challenges error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching active challenges',
      error: (error as Error).message,
    });
  }
});

/**
 * @route   GET /api/user-challenges/user/:userId/completed
 * @desc    Get user's completed challenges
 * @access  Public
 */
router.get('/user/:userId/completed', async (req: Request, res: Response) => {
  try {
    const { limit = '50', offset = '0' } = req.query as Record<string, string>;

    const pagination = {
      limit: parseInt(limit),
      offset: parseInt(offset),
    };

    const completed = await UserChallenge.getUserCompletedChallenges(
      req.params.userId as string,
      pagination,
    );

    res.json({
      success: true,
      data: completed,
      pagination: {
        limit: pagination.limit,
        offset: pagination.offset,
        count: completed.length,
      },
    });
  } catch (error: unknown) {
    console.error('Get completed challenges error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching completed challenges',
      error: (error as Error).message,
    });
  }
});

/**
 * @route   POST /api/user-challenges/join
 * @desc    Join a challenge
 * @access  Private
 */
router.post(
  '/join',
  authenticate,
  validate(JoinChallengeSchema),
  async (req: Request, res: Response) => {
    try {
      const { challengeId } = req.body as JoinChallengeInput;
      const userId = req.user!.id;

      const hasJoined = await UserChallenge.hasUserJoined(userId, challengeId);
      if (hasJoined) {
        return res
          .status(400)
          .json({ success: false, message: 'User has already joined this challenge' });
      }

      const userChallenge = await UserChallenge.join({ userId, challengeId });

      res.status(201).json({
        success: true,
        message: 'Challenge joined successfully',
        data: userChallenge,
      });
    } catch (error: unknown) {
      console.error('Join challenge error:', error);
      res.status(500).json({
        success: false,
        message: 'Error joining challenge',
        error: (error as Error).message,
      });
    }
  },
);

/**
 * @route   GET /api/user-challenges/:id
 * @desc    Get user challenge by ID
 * @access  Public
 */
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const userChallenge = await UserChallenge.findById(req.params.id as string);

    if (!userChallenge) {
      return res.status(404).json({
        success: false,
        message: 'User challenge not found',
      });
    }

    res.json({
      success: true,
      data: userChallenge,
    });
  } catch (error: unknown) {
    console.error('Get user challenge error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching user challenge',
      error: (error as Error).message,
    });
  }
});

/**
 * @route   POST /api/user-challenges/:id/complete
 * @desc    Complete a challenge
 * @access  Private
 */
router.post(
  '/:id/complete',
  authenticate,
  validate(CompleteSchema),
  async (req: Request, res: Response) => {
    try {
      const completionData = req.body as CompleteInput;
      const userChallenge = await UserChallenge.complete(req.params.id as string, completionData);

      // Fire-and-forget: update streak and check badge awards after response
      const userId = req.user!.id;
      Promise.all([updateStreak(userId), checkAndAwardBadges(userId)]).catch((err) =>
        console.warn('⚠️  Post-completion side-effects failed:', (err as Error).message),
      );

      res.json({
        success: true,
        message: 'Challenge completed successfully',
        data: userChallenge,
      });
    } catch (error: unknown) {
      console.error('Complete challenge error:', error);
      res.status(500).json({
        success: false,
        message: 'Error completing challenge',
        error: (error as Error).message,
      });
    }
  },
);

/**
 * @route   POST /api/user-challenges/:id/verify
 * @desc    Verify a user challenge (experts only)
 * @access  Private (requires expert role)
 */
router.post(
  '/:id/verify',
  authenticate,
  validate(VerifySchema),
  async (req: Request, res: Response) => {
    try {
      const { verificationNotes } = req.body as VerifyInput;
      const userChallenge = await UserChallenge.verify(req.params.id as string, {
        verifiedBy: req.user!.id,
        verificationNotes: verificationNotes ?? null,
      });

      res.json({
        success: true,
        message: 'Challenge verified successfully',
        data: userChallenge,
      });
    } catch (error: unknown) {
      console.error('Verify challenge error:', error);
      res.status(500).json({
        success: false,
        message: 'Error verifying challenge',
        error: (error as Error).message,
      });
    }
  },
);

/**
 * @route   POST /api/user-challenges/:id/reject
 * @desc    Reject a user challenge (experts only)
 * @access  Private (requires expert role)
 */
router.post(
  '/:id/reject',
  authenticate,
  validate(RejectSchema),
  async (req: Request, res: Response) => {
    try {
      const { rejectionReason } = req.body as RejectInput;
      const userChallenge = await UserChallenge.reject(req.params.id as string, {
        rejectedBy: req.user!.id,
        rejectionReason,
      });

      res.json({
        success: true,
        message: 'Challenge rejected',
        data: userChallenge,
      });
    } catch (error: unknown) {
      console.error('Reject challenge error:', error);
      res.status(500).json({
        success: false,
        message: 'Error rejecting challenge',
        error: (error as Error).message,
      });
    }
  },
);

/**
 * @route   PUT /api/user-challenges/:id
 * @desc    Update user challenge
 * @access  Private
 */
router.put(
  '/:id',
  authenticate,
  validate(UpdateUserChallengeSchema),
  async (req: Request, res: Response) => {
    try {
      const updates = req.body as UpdateUserChallengeInput;
      const userChallenge = await UserChallenge.update(req.params.id as string, updates);

      res.json({
        success: true,
        message: 'User challenge updated successfully',
        data: userChallenge,
      });
    } catch (error: unknown) {
      console.error('Update user challenge error:', error);
      res.status(500).json({
        success: false,
        message: 'Error updating user challenge',
        error: (error as Error).message,
      });
    }
  },
);

/**
 * @route   DELETE /api/user-challenges/:id
 * @desc    Delete user challenge
 * @access  Private
 */
router.delete('/:id', authenticate, async (req: Request, res: Response) => {
  try {
    await UserChallenge.delete(req.params.id as string);

    res.json({
      success: true,
      message: 'User challenge deleted successfully',
    });
  } catch (error: unknown) {
    console.error('Delete user challenge error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting user challenge',
      error: (error as Error).message,
    });
  }
});

export default router;
