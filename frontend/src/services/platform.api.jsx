// @author Nishitha Thatha Anil
import { api } from './client.jsx';

const q = (p = {}) => {
  const s = new URLSearchParams(p).toString();
  return s ? `?${s}` : '';
};

export const researchAPI = {
  getFeed: (p = {}) => api.get(`/research/feed${q(p)}`),
  getAll: (p = {}) => api.get(`/research${q(p)}`),
  getById: (id) => api.get(`/research/${id}`),
  getLessons: (id) => api.get(`/research/${id}/lessons`),
};

export const configAPI = {
  getAll: () => api.get('/config'),
  getKey: (key) => api.get(`/config/${key}`),
};

export const subscriptionAPI = {
  getOwn: () => api.get('/subscriptions'),
  subscribe: (sdgId) => api.post(`/subscriptions/${sdgId}`),
  unsubscribe: (sdgId) => api.delete(`/subscriptions/${sdgId}`),
  bulkReplace: (sdgIds) => api.put('/subscriptions', { sdgIds }),
};
