import { api } from './client.jsx';

export const sdgAPI = {
  getAll: () => api.get('/sdgs'),
  getById: (id) => api.get(`/sdgs/${id}`),
  getDetails: (id) => api.get(`/sdgs/${id}/details`),
  getChallenges: (id) => api.get(`/sdgs/${id}/challenges`),
  getActions: (id, params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return api.get(`/sdgs/${id}/actions${qs ? `?${qs}` : ''}`);
  },
  getStats: (id, period = 'month') => api.get(`/sdgs/${id}/stats?period=${period}`),
  getTargetProgress: (id) => api.get(`/sdgs/${id}/target-progress`),
  getIndicatorProgress: (id) => api.get(`/sdgs/${id}/indicator-progress`),
};

export const challengeAPI = {
  getAll: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return api.get(`/challenges${qs ? `?${qs}` : ''}`);
  },
  getTop: (limit = 10) => api.get(`/challenges/top?limit=${limit}`),
  getById: (id) => api.get(`/challenges/${id}`),
  getByCode: (code) => api.get(`/challenges/code/${code}`),
  search: (query) => api.get(`/challenges/search?q=${encodeURIComponent(query)}`),
  getByDifficulty: (difficulty) => api.get(`/challenges/difficulty/${difficulty}`),
  getStats: () => api.get('/challenges/stats'),
  getPerformanceAnalysis: () => api.get('/challenges/performance'),
  // Public AI demo: map a challenge (title + SDG numbers) → UN indicator(s).
  suggestIndicators: (data) => api.post('/challenges/suggest-indicators', data),
};

export const userChallengeAPI = {
  getAll: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return api.get(`/user-challenges${qs ? `?${qs}` : ''}`);
  },
  getById: (id) => api.get(`/user-challenges/${id}`),
  join: (data) => api.post('/user-challenges/join', data),
  complete: (id, data) => api.post(`/user-challenges/${id}/complete`, data),
  verify: (id, data) => api.post(`/user-challenges/${id}/verify`, data),
  update: (id, data) => api.put(`/user-challenges/${id}`, data),
  delete: (id) => api.delete(`/user-challenges/${id}`),
  count: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return api.get(`/user-challenges/count${qs ? `?${qs}` : ''}`);
  },
  getUserActive: (userId) => api.get(`/user-challenges/user/${userId}/active`),
  getUserCompleted: (userId, params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return api.get(`/user-challenges/user/${userId}/completed${qs ? `?${qs}` : ''}`);
  },
  hasUserJoined: (userId, challengeId) =>
    api.get(`/user-challenges?user_id=${userId}&challenge_id=${challengeId}`),
  getTimeline: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return api.get(`/user-challenges/analytics/timeline${qs ? `?${qs}` : ''}`);
  },
  getLocations: () => api.get('/user-challenges/analytics/locations'),
  getRecent: (limit = 10) => api.get(`/user-challenges/analytics/recent?limit=${limit}`),
  getStatistics: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return api.get(`/user-challenges/analytics/statistics${qs ? `?${qs}` : ''}`);
  },
};
