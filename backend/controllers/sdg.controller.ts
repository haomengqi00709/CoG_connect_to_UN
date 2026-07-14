import { Request, Response, NextFunction } from 'express';
import SDG from '../models/sdg.model.js';

/**
 * SDG Controller
 * Handles HTTP requests for SDG endpoints
 * @author Nishitha Thatha Anil
 */

const sdgController = {
  /**
   * GET /api/sdgs
   * Get all SDGs with summary statistics
   */
  getAll: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const sdgs = await SDG.findAll();

      res.json({
        success: true,
        count: sdgs.length,
        data: sdgs,
      });
    } catch (error: unknown) {
      next(error);
    }
  },

  /**
   * GET /api/sdgs/:id
   * Get single SDG by ID
   */
  getById: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params as Record<string, string>;

      // Validate ID
      if (parseInt(id, 10) < 1 || parseInt(id, 10) > 17) {
        return res.status(400).json({
          success: false,
          error: 'Invalid SDG ID. Must be between 1 and 17.',
        });
      }

      const sdg = await SDG.findById(id);

      if (!sdg) {
        return res.status(404).json({
          success: false,
          error: `SDG ${id} not found`,
        });
      }

      res.json({
        success: true,
        data: sdg,
      });
    } catch (error: unknown) {
      next(error);
    }
  },

  /**
   * GET /api/sdgs/:id/details
   * Get SDG with detailed statistics
   */
  getDetails: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params as Record<string, string>;

      if (parseInt(id, 10) < 1 || parseInt(id, 10) > 17) {
        return res.status(400).json({
          success: false,
          error: 'Invalid SDG ID. Must be between 1 and 17.',
        });
      }

      const sdg = await SDG.findByIdWithStats(id);

      if (!sdg) {
        return res.status(404).json({
          success: false,
          error: `SDG ${id} not found`,
        });
      }

      // Get related data
      const [targets, indicators, challenges] = await Promise.all([
        SDG.getTargets(id),
        SDG.getIndicators(id),
        SDG.getChallenges(id),
      ]);

      res.json({
        success: true,
        data: {
          sdg,
          targets,
          indicators,
          challenges,
        },
      });
    } catch (error: unknown) {
      next(error);
    }
  },

  /**
   * GET /api/sdgs/:id/challenges
   * Get challenges for an SDG
   */
  getChallenges: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params as Record<string, string>;

      if (parseInt(id, 10) < 1 || parseInt(id, 10) > 17) {
        return res.status(400).json({
          success: false,
          error: 'Invalid SDG ID',
        });
      }

      const challenges = await SDG.getChallenges(id);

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
   * GET /api/sdgs/:id/actions
   * Get completions for an SDG
   */
  getActions: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params as Record<string, string>;
      const limit = parseInt(String(req.query.limit ?? '0'), 10) || 100;
      const offset = parseInt(String(req.query.offset ?? '0'), 10) || 0;

      if (parseInt(id, 10) < 1 || parseInt(id, 10) > 17) {
        return res.status(400).json({
          success: false,
          error: 'Invalid SDG ID',
        });
      }

      const actions = await SDG.getCompletions(id, { limit, offset });

      res.json({
        success: true,
        count: actions.length,
        limit,
        offset,
        data: actions,
      });
    } catch (error: unknown) {
      next(error);
    }
  },

  /**
   * GET /api/sdgs/:id/stats
   * Get statistics for an SDG over time
   */
  getStats: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params as Record<string, string>;
      const period = (req.query.period as string) || 'month'; // day, week, month

      if (parseInt(id, 10) < 1 || parseInt(id, 10) > 17) {
        return res.status(400).json({
          success: false,
          error: 'Invalid SDG ID',
        });
      }

      const stats = await SDG.getStatsByPeriod(id, period);

      res.json({
        success: true,
        period,
        data: stats,
      });
    } catch (error: unknown) {
      next(error);
    }
  },

  /**
   * GET /api/sdgs/:id/target-progress
   * Get progress metrics for each target under this SDG
   */
  getTargetProgress: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params as Record<string, string>;

      if (parseInt(id, 10) < 1 || parseInt(id, 10) > 17) {
        return res.status(400).json({
          success: false,
          error: 'Invalid SDG ID',
        });
      }

      const targetProgress = await SDG.getTargetProgress(id);

      res.json({
        success: true,
        count: targetProgress.length,
        data: targetProgress,
      });
    } catch (error: unknown) {
      next(error);
    }
  },

  // GET /api/sdgs/:id/indicator-progress
  // Indicator-level rollup: how many challenges/completions map to each UN
  // indicator under this SDG (the "actions → measurable indicator" view).
  getIndicatorProgress: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params as Record<string, string>;
      const indicatorProgress = await SDG.getIndicatorProgress(id);
      res.json({
        success: true,
        count: indicatorProgress.length,
        data: indicatorProgress,
      });
    } catch (error: unknown) {
      next(error);
    }
  },
};

export default sdgController;
