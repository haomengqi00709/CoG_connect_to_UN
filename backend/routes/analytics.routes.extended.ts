import express, { Request, Response, NextFunction, Router } from 'express';
const router: Router = express.Router();
import * as analyticsExtended from '../controllers/analytics.controller.extended.js';
import httpCache from '../middleware/httpCache.js';
import authenticate from '../middleware/authenticate.js';
import { authorizeAnalyst } from '../middleware/authorize.js';

/**
 * Extended Analytics Routes
 * Additional advanced analytics endpoints
 * @author Nishitha Thatha Anil
 */

// 5-min cache with 1-hour SWR for all extended analytics endpoints.
// These are aggregate / historical queries that tolerate a brief staleness window.
router.use(httpCache(300, 3600));

// ============================================
// GROUP A: ENGAGEMENT & ACTIVITY METRICS
// ============================================

// A1: User Growth Timeline
router.get('/engagement/user-growth', analyticsExtended.getUserGrowthTimeline);

// A2: Challenge Difficulty Distribution
router.get(
  '/engagement/difficulty-distribution',
  analyticsExtended.getChallengeDifficultyDistribution,
);

// A3: Social Engagement Trends
router.get('/engagement/social-trends', analyticsExtended.getSocialEngagementTrends);

// A4: Impact Value Distribution
router.get('/engagement/impact-distribution', analyticsExtended.getImpactValueDistribution);

// ============================================
// GROUP B: PERFORMANCE & COMPLETION METRICS
// ============================================

// B1: Challenge Completion Rate
router.get('/performance/completion-rate', analyticsExtended.getChallengeCompletionRate);

// B2: Completion Time Heatmap
router.get('/performance/time-heatmap', analyticsExtended.getCompletionTimeHeatmap);

// B3: Verification Status Breakdown
router.get('/performance/verification-status', analyticsExtended.getVerificationStatusBreakdown);

// B4: Average Time to Complete
router.get('/performance/avg-completion-time', analyticsExtended.getAverageCompletionTime);

// ============================================
// GROUP C: SDG IMPACT ANALYSIS
// ============================================

// C1: SDG Co-occurrence Network
router.get('/sdg/co-occurrence', analyticsExtended.getSDGCoOccurrence);

// C2: SDG Impact Over Time
router.get('/sdg/impact-timeline', analyticsExtended.getSDGImpactOverTime);

// C3: SDG Coverage by Age Group
router.get('/sdg/age-group-coverage', analyticsExtended.getSDGCoverageByAgeGroup);

// C4: Impact Unit Analysis
router.get('/sdg/impact-units', analyticsExtended.getImpactUnitAnalysis);

// C5: SDG Target Achievement Tracking
router.get('/sdg/target-achievement', analyticsExtended.getSDGTargetAchievement);
router.get('/sdg/indicator-achievement', analyticsExtended.getSDGIndicatorAchievement);

// ============================================
// GROUP D: USER & COMMUNITY INSIGHTS
// ============================================

// D1: Top Contributors by SDG (Radar Chart Data)
router.get('/community/top-contributors-sdg', analyticsExtended.getTopContributorsBySDG);

// D2: Follow Network Metrics
router.get('/community/network-metrics', analyticsExtended.getFollowNetworkMetrics);

// D5: Network Graph Data (nodes + edges for interactive visualisation)
router.get('/community/network-graph', analyticsExtended.getNetworkGraphData);

// D3: User Retention Cohort Analysis — ANALYST/ADMIN (sensitive retention data)
router.get(
  '/community/cohort-retention',
  authenticate,
  authorizeAnalyst,
  httpCache(0),
  analyticsExtended.getCohortRetention,
);

// D4: User Type Comparison
router.get('/community/user-type-comparison', analyticsExtended.getUserTypeComparison);

// ============================================
// GROUP E: CHALLENGE INSIGHTS
// ============================================

// E1: Challenge Popularity Trends
router.get('/challenges/popularity-trends', analyticsExtended.getChallengePopularityTrends);

// E2: Repeatable vs One-time Challenges
router.get('/challenges/repeatable-analysis', analyticsExtended.getRepeatableAnalysis);

// E3: Challenge Cost-Effectiveness
router.get('/challenges/cost-effectiveness', analyticsExtended.getChallengeCostEffectiveness);

// E4: Featured Challenge Performance
router.get('/challenges/featured-performance', analyticsExtended.getFeaturedChallengePerformance);

// ============================================
// GROUP F: GEOGRAPHIC & LOCATION
// ============================================

// F1: Global Impact Map Data
router.get('/geographic/impact-map', analyticsExtended.getGlobalImpactMapData);

// F2: Top Locations by Activity
router.get('/geographic/top-locations', analyticsExtended.getTopLocationsByActivity);

// F3: Urban vs Rural Participation
router.get('/geographic/urban-rural', analyticsExtended.getUrbanRuralParticipation);

// F4: SDG Focus by Geography
router.get('/geographic/sdg-by-location', analyticsExtended.getSDGFocusByGeography);

// F5: Regional SDG Distribution (by Country)
router.get('/geographic/regional-sdg', analyticsExtended.getRegionalSDGDistribution);

// F6: SDG Diversity by Location
router.get('/geographic/sdg-diversity', analyticsExtended.getSDGDiversityByLocation);

// ============================================
// GROUP G: GAMIFICATION & ACHIEVEMENTS
// ============================================

// G1: Points Distribution Histogram
router.get('/gamification/points-distribution', analyticsExtended.getPointsDistribution);

// G2: Streak Analysis
router.get('/gamification/streaks', analyticsExtended.getStreakAnalysis);

// G3: Challenge Badge Eligibility
router.get('/gamification/badge-eligibility', analyticsExtended.getBadgeEligibility);

export default router;

// ============================================
// GROUP H: VIEW-BACKED ENDPOINTS
// ============================================

// H1: Post Engagement (vw_post_engagement)
router.get('/content-engagement', analyticsExtended.getContentEngagement);

// H2: SDG Target Stats (vw_challenge_sdg_targets)
router.get('/sdg-targets', analyticsExtended.getSDGTargetStats);
