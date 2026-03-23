import { api } from './client.jsx';

export const postAPI = {
  getAll: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return api.get(`/posts${qs ? `?${qs}` : ''}`);
  },
  getById: (id) => api.get(`/posts/${id}`),
  create: (data) => api.post('/posts', data),
  update: (id, data) => api.put(`/posts/${id}`, data),
  delete: (id) => api.delete(`/posts/${id}`),
  getByUser: (userId, params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return api.get(`/posts/user/${userId}${qs ? `?${qs}` : ''}`);
  },
  getByChallenge: (challengeId, params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return api.get(`/posts/challenge/${challengeId}${qs ? `?${qs}` : ''}`);
  },
  getStats: (postId) => api.get(`/posts/${postId}/stats`),
  isOwner: (postId, userId) => api.get(`/posts/${postId}/is-owner/${userId}`),
};

export const socialAPI = {
  // Likes
  like: (data) => api.post('/social/likes', data),
  unlike: (data) => api.request('/social/likes', { method: 'DELETE', body: JSON.stringify(data) }),
  getLikes: (postId, limit = 50) => api.get(`/social/posts/${postId}/likes?limit=${limit}`),
  getLikeCount: (postId) => api.get(`/social/posts/${postId}/likes/count`),
  hasUserLiked: (postId, userId) => api.get(`/social/posts/${postId}/likes/user/${userId}`),
  // Comments — canonical route: /api/posts/:postId/comments (CoGs REST pattern)
  createComment: (postId, content, parentId = null) =>
    api.post(`/posts/${postId}/comments`, { content, ...(parentId && { parentId }) }),
  getComment: (id) => api.get(`/social/comments/${id}`),
  getComments: (postId, params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return api.get(`/posts/${postId}/comments${qs ? `?${qs}` : ''}`);
  },
  getReplies: (parentId, params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return api.get(`/social/comments/${parentId}/replies${qs ? `?${qs}` : ''}`);
  },
  updateComment: (id, content) => api.put(`/social/comments/${id}`, { content }),
  deleteComment: (id) => api.delete(`/social/comments/${id}`),
  getCommentCount: (postId) => api.get(`/social/posts/${postId}/comments/count`),
  isCommentOwner: (commentId, userId) =>
    api.get(`/social/comments/${commentId}/is-owner/${userId}`),
};

export const feedAPI = {
  getUserFeed: (userId, params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return api.get(`/feed/user/${userId}${qs ? `?${qs}` : ''}`);
  },
  getPublicFeed: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return api.get(`/feed/public${qs ? `?${qs}` : ''}`);
  },
};
