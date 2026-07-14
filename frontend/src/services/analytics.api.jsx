import { api } from './client.jsx';

const q = (params) => {
  const s = new URLSearchParams(params).toString();
  return s ? `?${s}` : '';
};

export const analyticsAPI = {
  // Core
  getDashboardSummary: () => api.get('/analytics/dashboard'),
  getUserLeaderboard: (p = {}) => api.get(`/analytics/leaderboard${q(p)}`),
  getUserRank: (userId) => api.get(`/analytics/users/${userId}/rank`),
  getUserActivityTimeline: (userId, p = {}) =>
    api.get(`/analytics/users/${userId}/timeline${q(p)}`),
  getSDGSummary: () => api.get('/analytics/sdgs'),
  getTopSDGs: (limit = 10) => api.get(`/analytics/sdgs/top?limit=${limit}`),
  getSDGDistribution: () => api.get('/analytics/sdgs/distribution'),
  getSDGStats: (sdgId) => api.get(`/analytics/sdgs/${sdgId}`),
  getChallengePerformance: (p = {}) => api.get(`/analytics/challenges${q(p)}`),
  getTopChallenges: (limit = 10) => api.get(`/analytics/challenges/top?limit=${limit}`),
  getChallengesWithSDGs: (p = {}) => api.get(`/analytics/challenges/sdgs${q(p)}`),
  getChallengeStats: (challengeId) => api.get(`/analytics/challenges/${challengeId}`),
  getCompletionsTimeline: (p = {}) => api.get(`/analytics/timeline/completions${q(p)}`),
  getRecentCompletions: (limit = 20) => api.get(`/analytics/recent/completions?limit=${limit}`),
  getRecentUsers: (limit = 10) => api.get(`/analytics/recent/users?limit=${limit}`),

  // Group A — Engagement
  getUserGrowthTimeline: (p = {}) => api.get(`/analytics/engagement/user-growth${q(p)}`),
  getChallengeDifficultyDistribution: () =>
    api.get('/analytics/engagement/difficulty-distribution'),
  getSocialEngagementTrends: (p = {}) => api.get(`/analytics/engagement/social-trends${q(p)}`),
  getImpactValueDistribution: () => api.get('/analytics/engagement/impact-distribution'),

  // Group B — Performance
  getChallengeCompletionRate: (p = {}) => api.get(`/analytics/performance/completion-rate${q(p)}`),
  getCompletionTimeHeatmap: (p = {}) => api.get(`/analytics/performance/time-heatmap${q(p)}`),
  getVerificationStatusBreakdown: (p = {}) =>
    api.get(`/analytics/performance/verification-status${q(p)}`),
  getAverageCompletionTime: () => api.get('/analytics/performance/avg-completion-time'),

  // Group C — SDG Impact
  getSDGCoOccurrence: () => api.get('/analytics/sdg/co-occurrence'),
  getSDGImpactOverTime: (p = {}) => api.get(`/analytics/sdg/impact-timeline${q(p)}`),
  getSDGCoverageByAgeGroup: () => api.get('/analytics/sdg/age-group-coverage'),
  getImpactUnitAnalysis: () => api.get('/analytics/sdg/impact-units'),
  getSDGTargetAchievement: () => api.get('/analytics/sdg/target-achievement'),
  getSDGIndicatorAchievement: () => api.get('/analytics/sdg/indicator-achievement'),

  // Group D — Community
  getTopContributorsBySDG: (p = {}) => api.get(`/analytics/community/top-contributors-sdg${q(p)}`),
  getFollowNetworkMetrics: () => api.get('/analytics/community/network-metrics'),
  getNetworkGraphData: (limit = 80) => api.get(`/analytics/community/network-graph?limit=${limit}`),
  getCohortRetention: () => api.get('/analytics/community/cohort-retention'),
  getUserTypeComparison: () => api.get('/analytics/community/user-type-comparison'),

  // Group E — Challenges
  getChallengePopularityTrends: (p = {}) =>
    api.get(`/analytics/challenges/popularity-trends${q(p)}`),
  getRepeatableAnalysis: () => api.get('/analytics/challenges/repeatable-analysis'),
  getChallengeCostEffectiveness: () => api.get('/analytics/challenges/cost-effectiveness'),
  getFeaturedChallengePerformance: () => api.get('/analytics/challenges/featured-performance'),

  // Group F — Geographic
  getGlobalImpactMapData: () => api.get('/analytics/geographic/impact-map'),
  getTopLocationsByActivity: (p = {}) => api.get(`/analytics/geographic/top-locations${q(p)}`),
  getUrbanRuralParticipation: () => api.get('/analytics/geographic/urban-rural'),
  getSDGFocusByGeography: (p = {}) => api.get(`/analytics/geographic/sdg-by-location${q(p)}`),
  getRegionalSDGDistribution: () => api.get('/analytics/geographic/regional-sdg'),
  getSDGDiversityByLocation: (p = {}) => api.get(`/analytics/geographic/sdg-diversity${q(p)}`),

  // Group G — Gamification
  getPointsDistribution: () => api.get('/analytics/gamification/points-distribution'),
  getStreakAnalysis: () => api.get('/analytics/gamification/streaks'),
  getBadgeEligibility: (userId) =>
    api.get(`/analytics/gamification/badge-eligibility?userId=${userId}`),

  // Comprehensive — Platform
  getPlatformSummary: () => api.get('/analytics/platform/summary'),

  // Comprehensive — Users
  getUserActivityScores: (p = {}) => api.get(`/analytics/users/activity-scores${q(p)}`),
  getUserLifecycle: (p = {}) => api.get(`/analytics/users/lifecycle${q(p)}`),
  getUserRFMSegments: () => api.get('/analytics/users/rfm-segments'),
  getUserPersonas: () => api.get('/analytics/users/personas'),
  getUserInfluenceScores: () => api.get('/analytics/users/influence-scores'),

  // Comprehensive — Challenges
  getChallengeCompletionRateDetail: () => api.get('/analytics/challenges/completion-rate-detail'),
  getChallengeDifficultyAnalysis: () => api.get('/analytics/challenges/difficulty-analysis'),
  getChallengePopularityRanking: () => api.get('/analytics/challenges/popularity-ranking'),

  // Comprehensive — SDG
  getSDGProgressDashboard: () => api.get('/analytics/sdg/progress-dashboard'),
  getSDGCoverageGaps: () => api.get('/analytics/sdg/coverage-gaps'),

  // Comprehensive — Social
  getPostPerformance: () => api.get('/analytics/social/post-performance'),
  getSocialActivitySummary: () => api.get('/analytics/social/activity-summary'),
  getTopContentCreators: () => api.get('/analytics/social/top-creators'),

  // Comprehensive — Temporal
  getPlatformGrowthTrends: () => api.get('/analytics/temporal/platform-growth'),
  getActivityHeatmap: () => api.get('/analytics/temporal/activity-heatmap'),
  getWoWTrends: () => api.get('/analytics/temporal/wow-trends'),

  // Comprehensive — Verification
  getVerificationPerformance: () => api.get('/analytics/verification/performance'),
  getDataQualityMetrics: () => api.get('/analytics/verification/data-quality'),

  // Comprehensive — Network
  getNetworkOverview: () => api.get('/analytics/network/overview'),
  getNetworkCentrality: () => api.get('/analytics/network/centrality'),

  // Comprehensive — Predictive
  getChurnRiskPrediction: () => api.get('/analytics/predictive/churn-risk'),
  getCompletionLikelihood: () => api.get('/analytics/predictive/completion-likelihood'),
  getSDGProgressProjection: () => api.get('/analytics/predictive/sdg-projection'),

  // Comprehensive — Comparative
  getUserPercentileRankings: (p = {}) => api.get(`/analytics/comparative/user-percentiles${q(p)}`),
  getMonthOverMonth: () => api.get('/analytics/comparative/month-over-month'),

  // Comprehensive — Cross-dimensional
  getAffinityMatrix: () => api.get('/analytics/cross/affinity-matrix'),
  getSuccessCorrelations: () => api.get('/analytics/cross/success-correlations'),

  // Expert contributions (ANALYST/ADMIN)
  getExpertContributions: (p = {}) => api.get(`/analytics/experts${q(p)}`),

  // Moderation + admin tools (ANALYST/ADMIN)
  getModerationMetrics: () => api.get('/analytics/moderation'),
  refreshAnalyticsViews: (type = 'all') => api.post(`/analytics/refresh?type=${type}`),
};
