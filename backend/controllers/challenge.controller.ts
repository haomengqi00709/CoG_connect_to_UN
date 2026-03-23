import { Request, Response, NextFunction } from 'express';
import Challenge from '../models/challenge.model.js';

/** Normalise any difficulty string to the Prisma enum value, or null if unknown. */
const normaliseDifficulty = (raw: string): string | null => {
  const key = raw.toUpperCase().replace(/[-_]/g, ' ').trim();
  const map: Record<string, string> = {
    'VERY EASY': 'VERY_EASY',
    VERY_EASY: 'VERY_EASY',
    VERYEASY: 'VERY_EASY',
    EASY: 'EASY',
    MEDIUM: 'MEDIUM',
    MODERATE: 'MEDIUM',
    HARD: 'HARD',
    DIFFICULT: 'HARD',
    'VERY HARD': 'VERY_HARD',
    VERY_HARD: 'VERY_HARD',
    VERYHARD: 'VERY_HARD',
    'VERY DIFFICULT': 'VERY_HARD',
  };
  return map[key] ?? null;
};

/**
 * Challenge Controller
 * Handles HTTP requests for Challenge endpoints
 * @author Nishitha Thatha Anil
 */

const challengeController = {
  /**
   * GET /api/challenges
   * Get all challenges with optional filters
   */
  getAll: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const filters: Record<string, unknown> = {};

      // SDG filter — accept both 'sdg' and 'sdgId'; value is a CUID string
      const sdgParam = String(req.query.sdgId || req.query.sdg || '').trim();
      if (sdgParam) filters.sdgId = sdgParam;

      // Difficulty — normalise to enum value; skip unknown values gracefully
      const diffParam = normaliseDifficulty(String(req.query.difficulty || ''));
      if (diffParam) filters.difficulty = diffParam;

      if (req.query.repeatable !== undefined) {
        filters.isRepeatable = req.query.repeatable === 'true';
      }

      const challenges = await Challenge.findAll(filters);

      res.json({
        success: true,
        count: challenges.length,
        filters,
        data: challenges,
      });
    } catch (error: unknown) {
      next(error);
    }
  },

  /**
   * GET /api/challenges/:id
   * Get single challenge by ID
   */
  getById: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params as Record<string, string>;

      const challenge = await Challenge.findById(id);

      if (!challenge) {
        return res.status(404).json({
          success: false,
          error: `Challenge ${id} not found`,
        });
      }

      // Get recent completions for this challenge
      const recentCompletions = await Challenge.getRecentCompletions(id, 10);

      res.json({
        success: true,
        data: {
          ...challenge,
          recentCompletions: recentCompletions,
        },
      });
    } catch (error: unknown) {
      next(error);
    }
  },

  /**
   * GET /api/challenges/code/:code
   * Get challenge by challenge code
   */
  getByCode: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { code } = req.params as Record<string, string>;

      const challenge = await Challenge.findByCode(code);

      if (!challenge) {
        return res.status(404).json({
          success: false,
          error: `Challenge with code ${code} not found`,
        });
      }

      res.json({
        success: true,
        data: challenge,
      });
    } catch (error: unknown) {
      next(error);
    }
  },

  /**
   * GET /api/challenges/top
   * Get top challenges by completion count
   */
  getTop: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const limit = parseInt(String(req.query.limit ?? '0'), 10) || 10;

      const challenges = await Challenge.getTop(limit);

      res.json({
        success: true,
        count: challenges.length,
        data: challenges,
      });
    } catch (error: unknown) {
      next(error);
    }
  },

  /**
   * GET /api/challenges/difficulty/:difficulty
   * Get challenges by difficulty level
   */
  getByDifficulty: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { difficulty } = req.params as Record<string, string>;

      const dbDifficulty = normaliseDifficulty(difficulty ?? '');

      if (!dbDifficulty) {
        return res.status(400).json({
          success: false,
          error: `Invalid difficulty. Must be one of: VERY_EASY, EASY, MEDIUM, HARD, VERY_HARD`,
        });
      }

      const challenges = await Challenge.getByDifficulty(dbDifficulty);

      res.json({
        success: true,
        difficulty: dbDifficulty,
        count: challenges.length,
        data: challenges,
      });
    } catch (error: unknown) {
      next(error);
    }
  },

  /**
   * GET /api/challenges/search?q=term
   * Search challenges by title or description
   */
  search: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { q } = req.query as Record<string, string>;

      if (!q || q.trim().length === 0) {
        return res.status(400).json({
          success: false,
          error: 'Search query parameter "q" is required',
        });
      }

      const challenges = await Challenge.search(q.trim());

      res.json({
        success: true,
        query: q,
        count: challenges.length,
        data: challenges,
      });
    } catch (error: unknown) {
      next(error);
    }
  },

  /**
   * GET /api/challenges/stats
   * Get challenge statistics
   */
  getStatistics: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const stats = await Challenge.getStatistics();

      res.json({
        success: true,
        data: stats,
      });
    } catch (error: unknown) {
      next(error);
    }
  },

  /**
   * GET /api/challenges/performance
   * Get challenge performance analysis (for scatter plot)
   */
  getPerformanceAnalysis: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const performance = await Challenge.getPerformanceAnalysis();

      res.json({
        success: true,
        count: performance.length,
        data: performance,
      });
    } catch (error: unknown) {
      next(error);
    }
  },
};

export default challengeController;
