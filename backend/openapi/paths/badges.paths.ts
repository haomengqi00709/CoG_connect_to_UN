import { registry } from '../registry.js';

const T = { tags: ['Badges'] };
const auth = [{ BearerAuth: [] }];

registry.registerPath({
  ...T,
  method: 'get',
  path: '/api/badges',
  summary: 'All badge definitions ordered by category and threshold (cached 1 h)',
  responses: { 200: { description: 'Badge list' } },
});
registry.registerPath({
  ...T,
  tags: ['Badges'],
  security: auth,
  method: 'get',
  path: '/api/badges/me',
  summary: "Current user's earned badges",
  responses: { 200: { description: 'Earned badges' } },
});
registry.registerPath({
  ...T,
  method: 'get',
  path: '/api/badges/user/{userId}',
  summary: 'Get badges earned by a specific user',
  parameters: [{ in: 'path', name: 'userId', required: true, schema: { type: 'string' } }],
  responses: { 200: { description: 'User badges' } },
});
