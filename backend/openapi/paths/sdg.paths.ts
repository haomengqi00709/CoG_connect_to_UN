import { registry } from '../registry.js';

const T = { tags: ['SDGs'] };
const idParam = {
  in: 'path' as const,
  name: 'id',
  required: true as const,
  schema: { type: 'string' as const },
};

registry.registerPath({
  ...T,
  method: 'get',
  path: '/api/sdgs',
  summary: 'Get all 17 SDGs',
  responses: { 200: { description: 'SDG list (cached 1 h)' } },
});

registry.registerPath({
  ...T,
  method: 'get',
  path: '/api/sdgs/{id}',
  summary: 'Get SDG by ID',
  parameters: [idParam],
  responses: { 200: { description: 'SDG found' }, 404: { description: 'Not found' } },
});

registry.registerPath({
  ...T,
  method: 'get',
  path: '/api/sdgs/{id}/details',
  summary: 'Get SDG with detailed stats and completion counts',
  parameters: [idParam],
  responses: { 200: { description: 'SDG with stats' } },
});

registry.registerPath({
  ...T,
  method: 'get',
  path: '/api/sdgs/{id}/challenges',
  summary: 'Get challenges mapped to an SDG',
  parameters: [idParam],
  responses: { 200: { description: 'Challenge list' } },
});

registry.registerPath({
  ...T,
  method: 'get',
  path: '/api/sdgs/{id}/actions',
  summary: 'Real-time completions feed for an SDG',
  parameters: [idParam],
  responses: { 200: { description: 'Recent completions' } },
});

registry.registerPath({
  ...T,
  method: 'get',
  path: '/api/sdgs/{id}/stats',
  summary: 'Time-series stats for an SDG',
  parameters: [idParam],
  responses: { 200: { description: 'Time-series stats' } },
});

registry.registerPath({
  ...T,
  method: 'get',
  path: '/api/sdgs/{id}/target-progress',
  summary: 'Live progress metrics against SDG targets',
  parameters: [idParam],
  responses: { 200: { description: 'Target progress' } },
});
