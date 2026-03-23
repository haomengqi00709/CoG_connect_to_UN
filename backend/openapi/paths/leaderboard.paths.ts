import { registry } from '../registry.js';

registry.registerPath({
  tags: ['Leaderboard'],
  method: 'get',
  path: '/api/leaderboard',
  summary: 'Top users ranked by SDG points (from materialized view)',
  parameters: [
    { in: 'query', name: 'limit', schema: { type: 'integer', default: 50, maximum: 100 } },
    { in: 'query', name: 'offset', schema: { type: 'integer', default: 0 } },
  ],
  responses: { 200: { description: 'Leaderboard with rank, points, completions' } },
});
