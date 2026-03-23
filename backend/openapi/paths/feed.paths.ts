import { registry } from '../registry.js';

const auth = [{ BearerAuth: [] }];
const T = { tags: ['Feed'] };

registry.registerPath({
  ...T,
  method: 'get',
  path: '/api/feed/user/{userId}',
  summary: "User's personalized feed (posts from followed users + own posts)",
  security: auth,
  parameters: [
    { in: 'path', name: 'userId', required: true, schema: { type: 'string' } },
    { in: 'query', name: 'limit', schema: { type: 'integer', default: 20 } },
    { in: 'query', name: 'offset', schema: { type: 'integer', default: 0 } },
  ],
  responses: { 200: { description: 'Personalized feed' } },
});

registry.registerPath({
  ...T,
  method: 'get',
  path: '/api/feed/public',
  summary: 'Public feed — all public posts',
  parameters: [
    { in: 'query', name: 'limit', schema: { type: 'integer', default: 20 } },
    { in: 'query', name: 'offset', schema: { type: 'integer', default: 0 } },
  ],
  responses: { 200: { description: 'Public feed' } },
});
