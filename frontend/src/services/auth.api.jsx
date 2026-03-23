import { api } from './client.jsx';

export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  googleAuth: (data) => api.post('/auth/google', data),
  verify: () => api.post('/auth/verify'),
  refresh: (refreshToken) => api.post('/auth/refresh', { refresh_token: refreshToken }),
  logout: () => api.post('/auth/logout'),
};

export const userAPI = {
  getAll: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return api.get(`/users${qs ? `?${qs}` : ''}`);
  },
  getById: (id) => api.get(`/users/${id}`),
  getProfile: (id) => api.get(`/users/${id}/profile`),
  update: (id, data) => api.put(`/users/${id}`, data),
  follow: (id, data) => api.post(`/users/${id}/follow`, data),
  unfollow: (id, data) => api.post(`/users/${id}/unfollow`, data),
  getFollowers: (id, limit = 50) => api.get(`/users/${id}/followers?limit=${limit}`),
  getFollowing: (id, limit = 50) => api.get(`/users/${id}/following?limit=${limit}`),
  isFollowing: (followerId, followingId) =>
    api.get(`/users/${followerId}/is-following/${followingId}`),
  addPoints: (id, points) => api.post(`/users/${id}/points`, { points }),
  getStreak: (id) => api.get(`/users/${id}/streak`),
};

export const badgeAPI = {
  getAll: () => api.get('/badges'),
  getByUser: (userId) => api.get(`/badges/user/${userId}`),
  getOwn: () => api.get('/badges/me'),
};
