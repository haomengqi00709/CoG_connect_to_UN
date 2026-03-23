import { z } from 'zod';
import { registry } from '../registry.js';

const T = { tags: ['Admin'], security: [{ BearerAuth: [] }] };
const idParam = {
  in: 'path' as const,
  name: 'id',
  required: true as const,
  schema: { type: 'string' as const },
};
const adminNote = 'Requires ADMIN role (Bearer JWT or X-Admin-Key header)';

registry.registerPath({
  ...T,
  method: 'get',
  path: '/api/admin/dashboard',
  summary: `Admin dashboard overview — stats, recent actions, top challenges (${adminNote})`,
  responses: { 200: { description: 'Admin dashboard data' }, 401: { description: 'Unauthorized' } },
});

// Challenges management
registry.registerPath({
  ...T,
  method: 'get',
  path: '/api/admin/challenges',
  summary: `List all challenges with completion stats (${adminNote})`,
  parameters: [
    { in: 'query', name: 'sdgId', schema: { type: 'string' } },
    { in: 'query', name: 'difficulty', schema: { type: 'string' } },
    { in: 'query', name: 'search', schema: { type: 'string' } },
  ],
  responses: { 200: { description: 'Challenge list with stats' } },
});
registry.registerPath({
  ...T,
  method: 'get',
  path: '/api/admin/challenges/{id}',
  summary: 'Get challenge by ID (admin view)',
  parameters: [idParam],
  responses: { 200: { description: 'Challenge' }, 404: { description: 'Not found' } },
});
registry.registerPath({
  ...T,
  method: 'post',
  path: '/api/admin/challenges',
  summary: 'Create a challenge',
  responses: { 201: { description: 'Created' }, 400: { description: 'Validation error' } },
});
registry.registerPath({
  ...T,
  method: 'put',
  path: '/api/admin/challenges/{id}',
  summary: 'Update challenge fields',
  parameters: [idParam],
  responses: { 200: { description: 'Updated' }, 404: { description: 'Not found' } },
});
registry.registerPath({
  ...T,
  method: 'delete',
  path: '/api/admin/challenges/{id}',
  summary: 'Delete challenge (fails if user participations exist)',
  parameters: [idParam],
  responses: {
    200: { description: 'Deleted' },
    400: { description: 'Has participations' },
    404: { description: 'Not found' },
  },
});

// Analytics report
registry.registerPath({
  ...T,
  method: 'get',
  path: '/api/admin/analytics/report',
  summary: 'Analytics report with date range filter',
  parameters: [
    { in: 'query', name: 'from_date', schema: { type: 'string', format: 'date' } },
    { in: 'query', name: 'to_date', schema: { type: 'string', format: 'date' } },
  ],
  responses: { 200: { description: 'Monthly actions, SDG breakdown, location, top users' } },
});

// Users management
registry.registerPath({
  ...T,
  method: 'get',
  path: '/api/admin/users',
  summary: 'List users with action counts',
  parameters: [
    { in: 'query', name: 'search', schema: { type: 'string' } },
    { in: 'query', name: 'limit', schema: { type: 'integer', default: 50 } },
    { in: 'query', name: 'offset', schema: { type: 'integer', default: 0 } },
  ],
  responses: { 200: { description: 'User list' } },
});
registry.registerPath({
  ...T,
  method: 'get',
  path: '/api/admin/users/{id}',
  summary: 'Get user with full stats and challenge history',
  parameters: [idParam],
  responses: { 200: { description: 'User detail' }, 404: { description: 'Not found' } },
});
registry.registerPath({
  ...T,
  method: 'patch',
  path: '/api/admin/users/{id}/user-type',
  summary: 'Change user role',
  parameters: [idParam],
  request: {
    body: {
      content: {
        'application/json': {
          schema: z.object({
            user_type: z.enum([
              'USER',
              'EXPERT',
              'MODERATOR',
              'ANALYST',
              'ORGANIZATION',
              'RESEARCHER',
              'PARTNER',
              'ADMIN',
            ]),
          }),
        },
      },
    },
  },
  responses: { 200: { description: 'Updated' }, 404: { description: 'Not found' } },
});

// User challenges
registry.registerPath({
  ...T,
  method: 'get',
  path: '/api/admin/user-challenges',
  summary: 'List completed user challenges with filters',
  parameters: [
    { in: 'query', name: 'user_id', schema: { type: 'string' } },
    { in: 'query', name: 'challenge_id', schema: { type: 'string' } },
    { in: 'query', name: 'from_date', schema: { type: 'string', format: 'date' } },
    { in: 'query', name: 'to_date', schema: { type: 'string', format: 'date' } },
    { in: 'query', name: 'location', schema: { type: 'string' } },
    { in: 'query', name: 'verified', schema: { type: 'boolean' } },
    { in: 'query', name: 'limit', schema: { type: 'integer', default: 100 } },
    { in: 'query', name: 'offset', schema: { type: 'integer', default: 0 } },
  ],
  responses: { 200: { description: 'User challenge list' } },
});
