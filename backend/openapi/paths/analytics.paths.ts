import { registry } from '../registry.js';

const T = { tags: ['Analytics'] };
const TA = { tags: ['Analytics'], security: [{ BearerAuth: [] }] };
const p = (name: string, description?: string) => ({
  in: 'query' as const,
  name,
  schema: { type: 'string' as const },
  description,
});
const pInt = (name: string, def?: number) => ({
  in: 'query' as const,
  name,
  schema: { type: 'integer' as const, ...(def !== undefined && { default: def }) },
});

registry.registerPath({
  ...T,
  method: 'get',
  path: '/api/analytics/dashboard',
  summary: 'Overall dashboard summary statistics',
  responses: { 200: { description: 'Dashboard summary' } },
});
registry.registerPath({
  ...T,
  method: 'get',
  path: '/api/analytics/leaderboard',
  summary: 'Top users by SDG points',
  parameters: [pInt('limit', 50), pInt('offset', 0)],
  responses: { 200: { description: 'Leaderboard' } },
});
registry.registerPath({
  ...T,
  method: 'get',
  path: '/api/analytics/users/{userId}/rank',
  summary: 'Get rank and stats for a user',
  parameters: [{ in: 'path', name: 'userId', required: true, schema: { type: 'string' } }],
  responses: { 200: { description: 'User rank' } },
});
registry.registerPath({
  ...T,
  method: 'get',
  path: '/api/analytics/users/{userId}/timeline',
  summary: 'User activity timeline',
  parameters: [
    { in: 'path', name: 'userId', required: true, schema: { type: 'string' } },
    p('interval', 'day | week | month'),
    pInt('limit', 30),
  ],
  responses: { 200: { description: 'Activity timeline' } },
});
registry.registerPath({
  ...T,
  method: 'get',
  path: '/api/analytics/sdgs',
  summary: 'All SDGs with statistics',
  responses: { 200: { description: 'SDG stats' } },
});
registry.registerPath({
  ...T,
  method: 'get',
  path: '/api/analytics/sdgs/top',
  summary: 'Top SDGs by completion count',
  parameters: [pInt('limit', 10)],
  responses: { 200: { description: 'Top SDGs' } },
});
registry.registerPath({
  ...T,
  method: 'get',
  path: '/api/analytics/sdgs/distribution',
  summary: 'SDG distribution (pie chart data)',
  responses: { 200: { description: 'Distribution data' } },
});
registry.registerPath({
  ...T,
  method: 'get',
  path: '/api/analytics/sdgs/{sdgId}',
  summary: 'Stats for a specific SDG',
  parameters: [{ in: 'path', name: 'sdgId', required: true, schema: { type: 'string' } }],
  responses: { 200: { description: 'SDG stats' } },
});
registry.registerPath({
  ...T,
  method: 'get',
  path: '/api/analytics/challenges',
  summary: 'Challenge performance statistics',
  parameters: [pInt('limit', 50), pInt('offset', 0)],
  responses: { 200: { description: 'Challenge performance' } },
});
registry.registerPath({
  ...T,
  method: 'get',
  path: '/api/analytics/challenges/top',
  summary: 'Top performing challenges',
  parameters: [pInt('limit', 10)],
  responses: { 200: { description: 'Top challenges' } },
});
registry.registerPath({
  ...T,
  method: 'get',
  path: '/api/analytics/challenges/sdgs',
  summary: 'Challenges with their SDG mappings',
  parameters: [p('is_active')],
  responses: { 200: { description: 'Challenges with SDGs' } },
});
registry.registerPath({
  ...T,
  method: 'get',
  path: '/api/analytics/challenges/{challengeId}',
  summary: 'Stats for a specific challenge',
  parameters: [{ in: 'path', name: 'challengeId', required: true, schema: { type: 'string' } }],
  responses: { 200: { description: 'Challenge stats' } },
});
registry.registerPath({
  ...T,
  method: 'get',
  path: '/api/analytics/timeline/completions',
  summary: 'Completions timeline for charts',
  parameters: [p('interval', 'day | week | month'), pInt('limit', 30)],
  responses: { 200: { description: 'Timeline data' } },
});
registry.registerPath({
  ...T,
  method: 'get',
  path: '/api/analytics/recent/completions',
  summary: 'Recent completions across all users',
  parameters: [pInt('limit', 20)],
  responses: { 200: { description: 'Recent completions' } },
});
registry.registerPath({
  ...T,
  method: 'get',
  path: '/api/analytics/recent/users',
  summary: 'Recent user registrations',
  parameters: [pInt('limit', 20)],
  responses: { 200: { description: 'Recent users' } },
});
registry.registerPath({
  ...TA,
  method: 'get',
  path: '/api/analytics/moderation',
  summary: 'Moderation workload metrics (ANALYST/ADMIN)',
  responses: { 200: { description: 'Moderation metrics' }, 403: { description: 'Forbidden' } },
});
registry.registerPath({
  ...TA,
  method: 'post',
  path: '/api/analytics/refresh',
  summary: 'Manually refresh materialized views (ANALYST/ADMIN)',
  parameters: [p('type', 'summary | analytics | all (default: all)')],
  responses: {
    200: { description: 'Refresh results' },
    400: { description: 'Invalid type' },
    403: { description: 'Forbidden' },
  },
});
registry.registerPath({
  ...TA,
  method: 'get',
  path: '/api/analytics/experts',
  summary: 'Expert contribution quality metrics (ANALYST/ADMIN)',
  parameters: [{ in: 'query', name: 'limit', schema: { type: 'integer', default: 50 } }],
  responses: { 200: { description: 'Expert stats' }, 403: { description: 'Forbidden' } },
});
