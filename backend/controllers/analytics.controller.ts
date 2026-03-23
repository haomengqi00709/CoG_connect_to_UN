import { Request, Response } from 'express';
import Analytics from '../models/analytics.model.js';
import { handleError, validateInterval } from '../utils/controllerHelpers.js';

/**
 * Analytics Controller
 * Handles analytics and dashboard statistics endpoints
 * @author Nishitha Thatha Anil
 */

export const getDashboardSummary = async (req: Request, res: Response) => {
  try {
    const summary = await Analytics.getDashboardSummary();
    res.json({ success: true, data: summary });
  } catch (error: unknown) {
    handleError(res, 'fetching dashboard summary', error);
  }
};

export const getUserLeaderboard = async (req: Request, res: Response) => {
  try {
    const limit = parseInt(String(req.query.limit ?? '0'), 10) || 50;
    const offset = parseInt(String(req.query.offset ?? '0'), 10) || 0;

    const leaderboard = await Analytics.getUserLeaderboard({ limit, offset });

    res.json({ success: true, data: leaderboard, pagination: { limit, offset } });
  } catch (error: unknown) {
    handleError(res, 'fetching leaderboard', error);
  }
};

export const getUserRank = async (req: Request, res: Response) => {
  try {
    const { userId } = req.params as Record<string, string>;
    const userRank = await Analytics.getUserRank(userId);

    if (!userRank) {
      return res
        .status(404)
        .json({ success: false, message: 'User not found or has no completions' });
    }

    res.json({ success: true, data: userRank });
  } catch (error: unknown) {
    handleError(res, 'fetching user rank', error);
  }
};

/**
 * GET /api/analytics/sdgs
 * Returns aggregate summary stats used by SDGSummary.jsx
 */
export const getSDGSummary = async (req: Request, res: Response) => {
  try {
    const rows = await Analytics.getSDGSummary();

    const total_contributions = rows.reduce(
      (sum, r) => sum + (Number(r.total_completions) || 0),
      0,
    );
    const total_challenges = rows.reduce((sum, r) => sum + (Number(r.total_challenges) || 0), 0);

    res.json({ success: true, data: { total_contributions, total_challenges } });
  } catch (error: unknown) {
    handleError(res, 'fetching SDG summary', error);
  }
};

/**
 * GET /api/analytics/sdgs/top
 * Returns top SDGs with field names expected by SDGSummary.jsx and ImpactTimeline.jsx
 */
export const getTopSDGs = async (req: Request, res: Response) => {
  try {
    const limit = parseInt(String(req.query.limit ?? '0'), 10) || 10;
    const rows = await Analytics.getTopSDGs(limit);

    const topSDGs = rows.map((r) => ({
      sdg_number: r.sdgNumber,
      name: r.name,
      total_contributions: Number(r.total_completions) || 0,
      total_challenges: Number(r.total_challenges) || 0,
      color: r.color,
    }));

    res.json({ success: true, data: topSDGs });
  } catch (error: unknown) {
    handleError(res, 'fetching top SDGs', error);
  }
};

export const getSDGStats = async (req: Request, res: Response) => {
  try {
    const { sdgId } = req.params as Record<string, string>;
    const stats = await Analytics.getSDGStats(sdgId);

    if (!stats) {
      return res.status(404).json({ success: false, message: 'SDG not found' });
    }

    res.json({ success: true, data: stats });
  } catch (error: unknown) {
    handleError(res, 'fetching SDG stats', error);
  }
};

export const getChallengePerformance = async (req: Request, res: Response) => {
  try {
    const limit = parseInt(String(req.query.limit ?? '0'), 10) || 50;
    const offset = parseInt(String(req.query.offset ?? '0'), 10) || 0;

    const challenges = await Analytics.getChallengePerformance({ limit, offset });

    res.json({ success: true, data: challenges, pagination: { limit, offset } });
  } catch (error: unknown) {
    handleError(res, 'fetching challenge performance', error);
  }
};

export const getTopChallenges = async (req: Request, res: Response) => {
  try {
    const limit = parseInt(String(req.query.limit ?? '0'), 10) || 10;
    const topChallenges = await Analytics.getTopChallenges(limit);
    res.json({ success: true, data: topChallenges });
  } catch (error: unknown) {
    handleError(res, 'fetching top challenges', error);
  }
};

export const getChallengeStats = async (req: Request, res: Response) => {
  try {
    const { challengeId } = req.params as Record<string, string>;
    const stats = await Analytics.getChallengeStats(challengeId);

    if (!stats) {
      return res
        .status(404)
        .json({ success: false, message: 'Challenge not found or has no completions' });
    }

    res.json({ success: true, data: stats });
  } catch (error: unknown) {
    handleError(res, 'fetching challenge stats', error);
  }
};

export const getChallengesWithSDGs = async (req: Request, res: Response) => {
  try {
    const is_active = req.query.is_active !== 'false';
    const challenges = await Analytics.getChallengesWithSDGs({ is_active });
    res.json({ success: true, data: challenges });
  } catch (error: unknown) {
    handleError(res, 'fetching challenges with SDGs', error);
  }
};

/**
 * GET /api/analytics/timeline/completions
 */
export const getCompletionsTimeline = async (req: Request, res: Response) => {
  try {
    const interval = validateInterval(String(req.query.interval ?? 'day'));
    const limit = parseInt(String(req.query.limit ?? '0'), 10) || 30;
    const startDate = (req.query.startDate as string) || null;
    const endDate = (req.query.endDate as string) || null;

    const timeline = await Analytics.getCompletionsTimeline(interval, limit, startDate, endDate);

    res.json({ success: true, data: timeline });
  } catch (error: unknown) {
    handleError(res, 'fetching completions timeline', error);
  }
};

/**
 * GET /api/analytics/users/:userId/timeline
 */
export const getUserActivityTimeline = async (req: Request, res: Response) => {
  try {
    const { userId } = req.params as Record<string, string>;
    const interval = validateInterval(String(req.query.interval ?? 'week'));
    const limit = parseInt(String(req.query.limit ?? '0'), 10) || 12;

    const timeline = await Analytics.getUserActivityTimeline(userId, interval, limit);

    res.json({ success: true, data: timeline });
  } catch (error: unknown) {
    handleError(res, 'fetching user activity timeline', error);
  }
};

/**
 * GET /api/analytics/sdgs/distribution
 * Returns fields expected by GoalDistribution.jsx: goal_number, goal_name, count, percentage
 */
export const getSDGDistribution = async (req: Request, res: Response) => {
  try {
    const rows = await Analytics.getSDGDistribution();
    const totalCount = rows.reduce((sum, r) => sum + (Number(r.completion_count) || 0), 0);

    const distribution = rows.map((r) => {
      const completionCount = Number(r.completion_count) || 0;
      return {
        sdgNumber: r.sdgNumber,
        name: r.name,
        color: r.color,
        completionCount,
        totalImpact: r.total_impact ?? 0,
        percentage:
          totalCount > 0 ? parseFloat(((completionCount / totalCount) * 100).toFixed(1)) : 0,
      };
    });

    res.json({ success: true, data: distribution });
  } catch (error: unknown) {
    handleError(res, 'fetching SDG distribution', error);
  }
};

export const getRecentCompletions = async (req: Request, res: Response) => {
  try {
    const limit = parseInt(String(req.query.limit ?? '0'), 10) || 20;
    const completions = await Analytics.getRecentCompletions(limit);
    res.json({ success: true, data: completions });
  } catch (error: unknown) {
    handleError(res, 'fetching recent completions', error);
  }
};

export const getRecentUsers = async (req: Request, res: Response) => {
  try {
    const limit = parseInt(String(req.query.limit ?? '0'), 10) || 10;
    const users = await Analytics.getRecentUsers(limit);
    res.json({ success: true, data: users });
  } catch (error: unknown) {
    handleError(res, 'fetching recent users', error);
  }
};
