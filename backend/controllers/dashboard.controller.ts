import { Request, Response, NextFunction } from 'express';
import _AnalyticsCore from '../models/analytics.model.js';
import _AnalyticsExt from '../models/analytics.model.extended.js';
// Merge core and extended analytics models so all Analytics.xyz() call sites below remain unchanged.
const Analytics = Object.assign({}, _AnalyticsCore, _AnalyticsExt);

/**
 * Dashboard Controller
 * Handles overall dashboard analytics and summaries
 * @author Nishitha Thatha Anil
 */

const dashboardController = {
  /**
   * GET /api/dashboard/summary
   * Get overall dashboard summary
   */
  getSummary: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const summary = await Analytics.getDashboardSummary();

      res.json({
        success: true,
        data: summary,
      });
    } catch (error: unknown) {
      next(error);
    }
  },

  /**
   * GET /api/dashboard/analytics
   * Get comprehensive analytics
   */
  getAnalytics: async (req: Request, res: Response, next: NextFunction) => {
    try {
      // Get various analytics in parallel
      const [sdgStats, topChallenges, userLeaderboard, recentCompletions] = await Promise.all([
        Analytics.getSDGSummary(),
        Analytics.getTopChallenges(10),
        Analytics.getUserLeaderboard({ limit: 10 }),
        Analytics.getRecentCompletions(20),
      ]);

      res.json({
        success: true,
        data: {
          sdgStats,
          topChallenges,
          userLeaderboard,
          recentCompletions,
        },
      });
    } catch (error: unknown) {
      next(error);
    }
  },

  /**
   * GET /api/dashboard/trends
   * Get trend data
   */
  getTrends: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { interval = 'day', limit = '30' } = req.query as Record<string, string>;

      const timeline = await Analytics.getCompletionsTimeline(interval, parseInt(limit));

      res.json({
        success: true,
        data: timeline,
      });
    } catch (error: unknown) {
      next(error);
    }
  },

  /**
   * GET /api/dashboard/leaderboard
   * Get user leaderboard
   */
  getLeaderboard: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { limit = '50', offset = '0' } = req.query as Record<string, string>;

      const leaderboard = await Analytics.getUserLeaderboard({
        limit: parseInt(limit),
        offset: parseInt(offset),
      });

      res.json({
        success: true,
        count: leaderboard.length,
        data: leaderboard,
      });
    } catch (error: unknown) {
      next(error);
    }
  },

  /**
   * GET /api/dashboard/impact
   * Get total impact metrics
   */
  getImpact: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const summary = await Analytics.getDashboardSummary();

      res.json({
        success: true,
        data: {
          total_impact: summary.total_impact,
          total_completions: summary.total_completions,
          active_challenges: summary.active_challenges,
          total_users: summary.total_users,
        },
      });
    } catch (error: unknown) {
      next(error);
    }
  },

  /**
   * GET /api/dashboard/impact-distribution
   * Get impact distribution over time
   */
  getImpactDistribution: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { interval = 'month', limit = '12' } = req.query as Record<string, string>;

      const distribution = await Analytics.getCompletionsTimeline(interval, parseInt(limit));

      res.json({
        success: true,
        interval,
        data: distribution,
      });
    } catch (error: unknown) {
      next(error);
    }
  },

  /**
   * GET /api/dashboard/geographic
   * Get geographic impact data (SDG distribution)
   */
  getGeographic: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const distribution = await Analytics.getSDGDistribution();

      res.json({
        success: true,
        data: distribution,
      });
    } catch (error: unknown) {
      next(error);
    }
  },

  /**
   * GET /api/dashboard/user-stats
   * Get user participation statistics
   */
  getUserStats: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const summary = await Analytics.getDashboardSummary();

      res.json({
        success: true,
        data: {
          total_users: summary.total_users,
          total_posts: summary.total_posts,
          total_follows: summary.total_follows,
          total_likes: summary.total_likes,
          total_comments: summary.total_comments,
          completions_last_7_days: summary.completions_last_7_days,
          completions_last_30_days: summary.completions_last_30_days,
        },
      });
    } catch (error: unknown) {
      next(error);
    }
  },

  // ============================================
  // HIGH PRIORITY ANALYTICS ENDPOINTS
  // ============================================

  /**
   * GET /api/dashboard/user-growth
   * A1 - User Growth Timeline
   */
  getUserGrowth: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { interval = 'day', limit = '90' } = req.query as Record<string, string>;
      const timeline = await Analytics.getUserGrowthTimeline(interval, parseInt(limit));

      res.json({
        success: true,
        data: timeline,
      });
    } catch (error: unknown) {
      next(error);
    }
  },

  /**
   * GET /api/dashboard/completion-rates
   * B1 - Challenge Completion Rates
   */
  getCompletionRates: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { limit = '15' } = req.query as Record<string, string>;
      const rates = await Analytics.getChallengeCompletionRates(parseInt(limit));

      res.json({
        success: true,
        data: rates,
      });
    } catch (error: unknown) {
      next(error);
    }
  },

  /**
   * GET /api/dashboard/sdg-impact-timeline
   * C2 - SDG Impact Over Time
   */
  getSDGImpactTimeline: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { months = '12' } = req.query as Record<string, string>;
      const timeline = await Analytics.getSDGImpactTimeline(parseInt(months));

      res.json({
        success: true,
        data: timeline,
      });
    } catch (error: unknown) {
      next(error);
    }
  },

  /**
   * GET /api/dashboard/social-engagement
   * A3 - Social Engagement Timeline
   */
  getSocialEngagement: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { days = '30' } = req.query as Record<string, string>;
      const timeline = await Analytics.getSocialEngagementTimeline(parseInt(days));

      res.json({
        success: true,
        data: timeline,
      });
    } catch (error: unknown) {
      next(error);
    }
  },

  /**
   * GET /api/dashboard/top-contributors-sdg
   * D1 - Top Contributors by SDG
   */
  getTopContributorsSDG: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { limit = '5' } = req.query as Record<string, string>;
      const contributors = await Analytics.getTopContributorsBySDG(parseInt(limit));

      res.json({
        success: true,
        data: contributors,
      });
    } catch (error: unknown) {
      next(error);
    }
  },

  /**
   * GET /api/dashboard/verification-status
   * B3 - Verification Status Breakdown
   */
  getVerificationStatus: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const breakdown = await Analytics.getVerificationStatusBreakdown();

      res.json({
        success: true,
        data: breakdown,
      });
    } catch (error: unknown) {
      next(error);
    }
  },

  /**
   * GET /api/dashboard/avg-completion-time
   * B4 - Average Completion Time vs Estimate
   */
  getAvgCompletionTime: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { limit = '10' } = req.query as Record<string, string>;
      const timeData = await Analytics.getAverageCompletionTime(parseInt(limit));

      res.json({
        success: true,
        data: timeData,
      });
    } catch (error: unknown) {
      next(error);
    }
  },

  /**
   * GET /api/dashboard/points-distribution
   * G1 - Points Distribution Histogram
   */
  getPointsDistribution: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const distribution = await Analytics.getPointsDistribution();

      res.json({
        success: true,
        data: distribution,
      });
    } catch (error: unknown) {
      next(error);
    }
  },

  // ============================================
  // NEW ANALYTICS ENDPOINTS - PRIORITY 1
  // ============================================

  /**
   * GET /api/dashboard/difficulty-distribution
   * Get challenge difficulty distribution and completion rates
   */
  getDifficultyDistribution: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const distribution = await Analytics.getChallengeDifficultyDistribution();

      res.json({
        success: true,
        data: distribution,
      });
    } catch (error: unknown) {
      next(error);
    }
  },

  /**
   * GET /api/dashboard/user-type-comparison
   * Compare USER vs EXPERT activity
   */
  getUserTypeComparison: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const comparison = await Analytics.getUserTypeComparison();

      res.json({
        success: true,
        data: comparison,
      });
    } catch (error: unknown) {
      next(error);
    }
  },

  /**
   * GET /api/dashboard/streak-analysis
   * Get user activity streak analysis
   */
  getStreakAnalysis: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const streaks = await Analytics.getStreakAnalysis();

      res.json({
        success: true,
        data: streaks,
      });
    } catch (error: unknown) {
      next(error);
    }
  },

  /**
   * GET /api/dashboard/completion-time-heatmap
   * Get completion patterns by day/hour
   */
  getCompletionTimeHeatmap: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { days = '90' } = req.query as Record<string, string>;
      const heatmap = await Analytics.getCompletionTimeHeatmap(parseInt(days));

      res.json({
        success: true,
        data: heatmap,
      });
    } catch (error: unknown) {
      next(error);
    }
  },

  // ============================================
  // NEW ANALYTICS ENDPOINTS - PRIORITY 2
  // ============================================

  /**
   * GET /api/dashboard/cohort-retention
   * Get cohort retention analysis
   */
  getCohortRetention: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { months = '6' } = req.query as Record<string, string>;
      const retention = await Analytics.getCohortRetention(parseInt(months));

      res.json({
        success: true,
        data: retention,
      });
    } catch (error: unknown) {
      next(error);
    }
  },

  /**
   * GET /api/dashboard/challenge-popularity-trends
   * Get challenge popularity over time
   */
  getChallengePopularityTrends: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { challengeIds, months = '6' } = req.query as Record<string, string>;
      const ids = challengeIds ? challengeIds.split(',').map((id) => id.trim()) : null;
      const trends = await Analytics.getChallengePopularityTrends(ids, parseInt(months));

      res.json({
        success: true,
        data: trends,
      });
    } catch (error: unknown) {
      next(error);
    }
  },

  /**
   * GET /api/dashboard/urban-rural-participation
   * Get geographic participation data
   */
  getUrbanRuralParticipation: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const participation = await Analytics.getUrbanRuralParticipation();

      res.json({
        success: true,
        data: participation,
      });
    } catch (error: unknown) {
      next(error);
    }
  },

  /**
   * GET /api/dashboard/comment-analytics
   * Get comment engagement metrics
   */
  getCommentAnalytics: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { days = '30' } = req.query as Record<string, string>;
      const analytics = await Analytics.getCommentAnalytics(parseInt(days));

      res.json({
        success: true,
        data: analytics,
      });
    } catch (error: unknown) {
      next(error);
    }
  },

  // ============================================
  // NEW ANALYTICS ENDPOINTS - PRIORITY 3
  // ============================================

  /**
   * GET /api/dashboard/sdg-co-occurrence
   * Get SDG co-occurrence matrix
   */
  getSDGCoOccurrence: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const coOccurrence = await Analytics.getSDGCoOccurrence();

      res.json({
        success: true,
        data: coOccurrence,
      });
    } catch (error: unknown) {
      next(error);
    }
  },

  /**
   * GET /api/dashboard/top-locations
   * Get top locations by activity
   */
  getTopLocations: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { limit = '20' } = req.query as Record<string, string>;
      const locations = await Analytics.getTopLocationsByActivity(parseInt(limit));

      res.json({
        success: true,
        data: locations,
      });
    } catch (error: unknown) {
      next(error);
    }
  },

  /**
   * GET /api/dashboard/follow-network
   * Get social network metrics
   */
  getFollowNetwork: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const network = await Analytics.getFollowNetworkMetrics();

      res.json({
        success: true,
        data: network,
      });
    } catch (error: unknown) {
      next(error);
    }
  },

  /**
   * GET /api/dashboard/regional-sdg-distribution
   * Get SDG activity by region
   */
  getRegionalSDGDistribution: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const distribution = await Analytics.getRegionalSDGDistribution();

      res.json({
        success: true,
        data: distribution,
      });
    } catch (error: unknown) {
      next(error);
    }
  },

  /**
   * GET /api/dashboard/global-impact-map
   * Get data for choropleth map
   */
  getGlobalImpactMap: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const mapData = await Analytics.getGlobalImpactMapData();

      res.json({
        success: true,
        data: mapData,
      });
    } catch (error: unknown) {
      next(error);
    }
  },

  /**
   * GET /api/dashboard/sdg-target-achievement
   * Get SDG target achievement tracking across all SDGs
   */
  getSDGTargetAchievement: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const targetData = await Analytics.getSDGTargetAchievement();

      res.json({
        success: true,
        data: targetData,
      });
    } catch (error: unknown) {
      next(error);
    }
  },
};

export default dashboardController;
