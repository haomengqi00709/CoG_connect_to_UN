import { api } from './client.jsx';

const qs = (params) => new URLSearchParams(params).toString();
const q = (params) => (qs(params) ? `?${qs(params)}` : '');

export const dashboardAPI = {
  getSummary: () => api.get('/dashboard/summary'),
  getAnalytics: () => api.get('/dashboard/analytics'),
  getTrends: (p = {}) => api.get(`/dashboard/trends${q(p)}`),
  getLeaderboard: (cat = 'challenges', limit = 10) =>
    api.get(`/dashboard/leaderboard?category=${cat}&limit=${limit}`),
  getImpact: () => api.get('/dashboard/impact'),
  getUserGrowth: (p = {}) => api.get(`/dashboard/user-growth${q(p)}`),
  getCompletionRates: (p = {}) => api.get(`/dashboard/completion-rates${q(p)}`),
  getSDGImpactTimeline: (p = {}) => api.get(`/dashboard/sdg-impact-timeline${q(p)}`),
  getSocialEngagement: (p = {}) => api.get(`/dashboard/social-engagement${q(p)}`),
  getTopContributorsSDG: (p = {}) => api.get(`/dashboard/top-contributors-sdg${q(p)}`),
  getVerificationStatus: () => api.get('/dashboard/verification-status'),
  getAvgCompletionTime: (p = {}) => api.get(`/dashboard/avg-completion-time${q(p)}`),
  getPointsDistribution: () => api.get('/dashboard/points-distribution'),
};
