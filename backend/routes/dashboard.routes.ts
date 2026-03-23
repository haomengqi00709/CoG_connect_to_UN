import express, { Request, Response, NextFunction, Router } from 'express';
const router: Router = express.Router();
import dashboardController from '../controllers/dashboard.controller.js';

/**
 * Dashboard Routes - Enhanced Schema
 * Base path: /api/dashboard
 * @author Nishitha Thatha Anil
 */

// GET /api/dashboard/summary - Get overall summary
router.get('/summary', dashboardController.getSummary);

// GET /api/dashboard/analytics - Get comprehensive analytics
router.get('/analytics', dashboardController.getAnalytics);

// GET /api/dashboard/trends - Get trend data
router.get('/trends', dashboardController.getTrends);

// GET /api/dashboard/leaderboard - Get leaderboards
router.get('/leaderboard', dashboardController.getLeaderboard);

// GET /api/dashboard/impact - Get total impact metrics
router.get('/impact', dashboardController.getImpact);

// GET /api/dashboard/impact-distribution - Get impact distribution over time
router.get('/impact-distribution', dashboardController.getImpactDistribution);

// GET /api/dashboard/geographic - Get geographic impact data
router.get('/geographic', dashboardController.getGeographic);

// GET /api/dashboard/user-stats - Get user participation statistics
router.get('/user-stats', dashboardController.getUserStats);

// ============================================
// HIGH PRIORITY ANALYTICS ROUTES
// ============================================

// GET /api/dashboard/user-growth - A1: User Growth Timeline
router.get('/user-growth', dashboardController.getUserGrowth);

// GET /api/dashboard/completion-rates - B1: Challenge Completion Rates
router.get('/completion-rates', dashboardController.getCompletionRates);

// GET /api/dashboard/sdg-impact-timeline - C2: SDG Impact Over Time
router.get('/sdg-impact-timeline', dashboardController.getSDGImpactTimeline);

// GET /api/dashboard/social-engagement - A3: Social Engagement Timeline
router.get('/social-engagement', dashboardController.getSocialEngagement);

// GET /api/dashboard/top-contributors-sdg - D1: Top Contributors by SDG
router.get('/top-contributors-sdg', dashboardController.getTopContributorsSDG);

// GET /api/dashboard/verification-status - B3: Verification Status Breakdown
router.get('/verification-status', dashboardController.getVerificationStatus);

// GET /api/dashboard/avg-completion-time - B4: Average Completion Time
router.get('/avg-completion-time', dashboardController.getAvgCompletionTime);

// GET /api/dashboard/points-distribution - G1: Points Distribution Histogram
router.get('/points-distribution', dashboardController.getPointsDistribution);

// ============================================
// NEW ANALYTICS ROUTES - PRIORITY 1
// ============================================

// GET /api/dashboard/difficulty-distribution - Challenge difficulty distribution
router.get('/difficulty-distribution', dashboardController.getDifficultyDistribution);

// GET /api/dashboard/user-type-comparison - USER vs EXPERT comparison
router.get('/user-type-comparison', dashboardController.getUserTypeComparison);

// GET /api/dashboard/streak-analysis - User activity streaks
router.get('/streak-analysis', dashboardController.getStreakAnalysis);

// GET /api/dashboard/completion-time-heatmap - Completion patterns by day/hour
router.get('/completion-time-heatmap', dashboardController.getCompletionTimeHeatmap);

// ============================================
// NEW ANALYTICS ROUTES - PRIORITY 2
// ============================================

// GET /api/dashboard/cohort-retention - Cohort retention analysis
router.get('/cohort-retention', dashboardController.getCohortRetention);

// GET /api/dashboard/challenge-popularity-trends - Challenge popularity over time
router.get('/challenge-popularity-trends', dashboardController.getChallengePopularityTrends);

// GET /api/dashboard/urban-rural-participation - Geographic participation
router.get('/urban-rural-participation', dashboardController.getUrbanRuralParticipation);

// GET /api/dashboard/comment-analytics - Comment engagement metrics
router.get('/comment-analytics', dashboardController.getCommentAnalytics);

// ============================================
// NEW ANALYTICS ROUTES - PRIORITY 3
// ============================================

// GET /api/dashboard/sdg-co-occurrence - SDG co-occurrence matrix
router.get('/sdg-co-occurrence', dashboardController.getSDGCoOccurrence);

// GET /api/dashboard/top-locations - Top locations by activity
router.get('/top-locations', dashboardController.getTopLocations);

// GET /api/dashboard/follow-network - Social network metrics
router.get('/follow-network', dashboardController.getFollowNetwork);

// GET /api/dashboard/regional-sdg-distribution - Regional SDG activity
router.get('/regional-sdg-distribution', dashboardController.getRegionalSDGDistribution);

// GET /api/dashboard/global-impact-map - Choropleth map data
router.get('/global-impact-map', dashboardController.getGlobalImpactMap);

// GET /api/dashboard/sdg-target-achievement - SDG target achievement tracking
router.get('/sdg-target-achievement', dashboardController.getSDGTargetAchievement);

export default router;
