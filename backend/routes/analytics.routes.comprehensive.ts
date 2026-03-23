import express, { Request, Response, NextFunction, Router } from 'express';
const router: Router = express.Router();
import * as c from '../controllers/analytics.controller.comprehensive.js';
import httpCache from '../middleware/httpCache.js';
import authenticate from '../middleware/authenticate.js';
import { authorizeAnalyst } from '../middleware/authorize.js';

/**
 * Comprehensive Analytics Routes
 * Implements analytics from ANALYTICS_COMPREHENSIVE.md sections 1-11
 *
 * Access levels (matching CoGs):
 *   PUBLIC       — safe aggregates, no PII, no individual-level predictions
 *   ANALYST/ADMIN — user lifecycle, RFM, behavioral, predictive, verification quality
 *
 * @author Nishitha Thatha Anil
 */

// 5-min cache with 1-hour SWR for all comprehensive analytics endpoints.
router.use(httpCache(300, 3600));

// ============================================
// PLATFORM SUMMARY (all-in-one)
// ============================================

// Full platform metrics in one call — PUBLIC
router.get('/platform/summary', c.getPlatformSummary);

// ============================================
// SECTION 1: USER ANALYTICS
// ============================================

// 1.1.1 Activity scores with engagement tier — PUBLIC (aggregate, no PII)
router.get('/users/activity-scores', c.getUserActivityScores);

// 1.1.2 Lifecycle stage classification — ANALYST/ADMIN (exposes individual user segments)
router.get('/users/lifecycle', authenticate, authorizeAnalyst, httpCache(0), c.getUserLifecycle);

// 1.2.1 RFM segmentation — ANALYST/ADMIN (personal behavioral data)
router.get(
  '/users/rfm-segments',
  authenticate,
  authorizeAnalyst,
  httpCache(0),
  c.getUserRFMSegments,
);

// 1.2.2 Behavioral personas — ANALYST/ADMIN (individual behavioral classification)
router.get('/users/personas', authenticate, authorizeAnalyst, httpCache(0), c.getUserPersonas);

// 1.3.2 Influence scores and tiers — ANALYST/ADMIN (individual influence rankings)
router.get(
  '/users/influence-scores',
  authenticate,
  authorizeAnalyst,
  httpCache(0),
  c.getUserInfluenceScores,
);

// ============================================
// SECTION 2: CHALLENGE ANALYTICS
// ============================================

// 2.1.1 Detailed completion rate with abandonment and verification — PUBLIC
router.get('/challenges/completion-rate-detail', c.getChallengeCompletionRateDetail);

// 2.1.2 Difficulty vs. actual success (validation) — PUBLIC
router.get('/challenges/difficulty-analysis', c.getChallengeDifficultyAnalysis);

// 2.1.3 Popularity ranking with trending status — PUBLIC
router.get('/challenges/popularity-ranking', c.getChallengePopularityRanking);

// ============================================
// SECTION 3: SDG IMPACT ANALYTICS
// ============================================

// SDG progress dashboard with target coverage — PUBLIC
router.get('/sdg/progress-dashboard', c.getSDGProgressDashboard);

// SDG coverage gaps (which targets have no challenges) — PUBLIC
router.get('/sdg/coverage-gaps', c.getSDGCoverageGaps);

// ============================================
// SECTION 4: SOCIAL ENGAGEMENT ANALYTICS
// ============================================

// 4.1.1 Post performance (engagement score, virality tier) — PUBLIC
router.get('/social/post-performance', c.getPostPerformance);

// Social activity summary stats — PUBLIC
router.get('/social/activity-summary', c.getSocialActivitySummary);

// Top content creators by engagement — PUBLIC
router.get('/social/top-creators', c.getTopContentCreators);

// ============================================
// SECTION 6: TEMPORAL ANALYTICS
// ============================================

// 6.1.1 Platform growth trends MoM with 3-month moving average — PUBLIC
router.get('/temporal/platform-growth', c.getPlatformGrowthTrends);

// Activity heatmap by hour of day × day of week — PUBLIC
router.get('/temporal/activity-heatmap', c.getActivityHeatmap);

// Week-over-week trends — PUBLIC
router.get('/temporal/wow-trends', c.getWoWTrends);

// ============================================
// SECTION 7: VERIFICATION & QUALITY ANALYTICS
// ============================================

// 7.1 Expert verification performance — ANALYST/ADMIN (exposes internal ops metrics)
router.get(
  '/verification/performance',
  authenticate,
  authorizeAnalyst,
  httpCache(0),
  c.getVerificationPerformance,
);

// 7.2 Data quality / completeness metrics — ANALYST/ADMIN (internal data health)
router.get(
  '/verification/data-quality',
  authenticate,
  authorizeAnalyst,
  httpCache(0),
  c.getDataQualityMetrics,
);

// ============================================
// SECTION 8: NETWORK ANALYTICS
// ============================================

// 8.1.1 Full network overview (density, health, type) — PUBLIC (aggregate)
router.get('/network/overview', c.getNetworkOverview);

// 8.1.2 User centrality scores — ANALYST/ADMIN (individual influence/rank scores)
router.get(
  '/network/centrality',
  authenticate,
  authorizeAnalyst,
  httpCache(0),
  c.getNetworkCentrality,
);

// ============================================
// SECTION 9: PREDICTIVE ANALYTICS
// ============================================

// 9.1 Churn risk prediction — ANALYST/ADMIN (predictive PII)
router.get(
  '/predictive/churn-risk',
  authenticate,
  authorizeAnalyst,
  httpCache(0),
  c.getChurnRiskPrediction,
);

// 9.2 Challenge completion likelihood — ANALYST/ADMIN (predictive PII)
router.get(
  '/predictive/completion-likelihood',
  authenticate,
  authorizeAnalyst,
  httpCache(0),
  c.getCompletionLikelihood,
);

// 9.3 SDG progress projection (3-month and annual) — PUBLIC (aggregate projection)
router.get('/predictive/sdg-projection', c.getSDGProgressProjection);

// ============================================
// SECTION 10: COMPARATIVE ANALYTICS
// ============================================

// 10.1 User percentile rankings — PUBLIC (aggregate rankings, no individual PII)
router.get('/comparative/user-percentiles', c.getUserPercentileRankings);

// 10.3 Month-over-month comparison — PUBLIC
router.get('/comparative/month-over-month', c.getMonthOverMonth);

// ============================================
// SECTION 11: CROSS-DIMENSIONAL ANALYTICS
// ============================================

// 11.1 User–Challenge–SDG affinity matrix — PUBLIC (aggregate patterns)
router.get('/cross/affinity-matrix', c.getAffinityMatrix);

// 11.3 Success factor correlations — PUBLIC (aggregate correlations)
router.get('/cross/success-correlations', c.getSuccessCorrelations);

export default router;
