import { api, API_BASE } from './client.jsx';

export const adminAPI = {
  getDashboard: () => api.get('/admin/dashboard'),
  getAnalyticsReport: () => api.get('/admin/analytics/report'),
  getUsers: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return api.get(`/admin/users${qs ? `?${qs}` : ''}`);
  },
  getUserById: (id) => api.get(`/admin/users/${id}`),
  getChallenges: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return api.get(`/admin/challenges${qs ? `?${qs}` : ''}`);
  },
  getChallengeById: (id) => api.get(`/admin/challenges/${id}`),
  createChallenge: (data) => api.post('/admin/challenges', data),
  updateChallenge: (id, data) => api.put(`/admin/challenges/${id}`, data),
  // Live AI: suggest specific UN indicators for a challenge's SDG(s).
  // id may be a saved challenge id, or 'new' with { title, description, sdgNumbers }.
  suggestIndicators: (id, data = {}) =>
    api.post(`/admin/challenges/${id || 'new'}/suggest-indicators`, data),
  deleteChallenge: (id) => api.delete(`/admin/challenges/${id}`),
  getUserChallenges: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return api.get(`/admin/user-challenges${qs ? `?${qs}` : ''}`);
  },
};

export const dbAPI = {
  getStats: () => api.get('/db/stats'),
  getTables: () => api.get('/db/tables'),
  getTable: (name, params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return api.get(`/db/tables/${name}${qs ? `?${qs}` : ''}`);
  },
  runQuery: (sql) => api.post('/db/query', { sql }),
  getQueryStats: () => api.get('/db/query-stats'),
};

export const healthCheck = () => fetch(`${API_BASE}/health`).then((r) => r.json());
