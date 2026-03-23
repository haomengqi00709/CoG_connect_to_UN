import { z } from 'zod';
import { registry } from '../registry.js';

const T = { tags: ['Challenges'] };
const idParam = {
  in: 'path' as const,
  name: 'id',
  required: true as const,
  schema: { type: 'string' as const },
};
const pagination = [
  { in: 'query' as const, name: 'limit', schema: { type: 'integer' as const, default: 50 } },
  { in: 'query' as const, name: 'offset', schema: { type: 'integer' as const, default: 0 } },
];

registry.registerPath({
  ...T,
  method: 'get',
  path: '/api/challenges',
  summary: 'List challenges with optional filters',
  parameters: [
    { in: 'query', name: 'sdg', schema: { type: 'string' }, description: 'Filter by SDG ID' },
    {
      in: 'query',
      name: 'difficulty',
      schema: { type: 'string', enum: ['BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'EXPERT'] },
    },
    { in: 'query', name: 'search', schema: { type: 'string' } },
    { in: 'query', name: 'isActive', schema: { type: 'boolean' } },
    ...pagination,
  ],
  responses: { 200: { description: 'Challenge list' } },
});

registry.registerPath({
  ...T,
  method: 'get',
  path: '/api/challenges/top',
  summary: 'Get top challenges by completion count',
  parameters: [{ in: 'query', name: 'limit', schema: { type: 'integer', default: 10 } }],
  responses: { 200: { description: 'Top challenges' } },
});

registry.registerPath({
  ...T,
  method: 'get',
  path: '/api/challenges/stats',
  summary: 'Get challenge statistics overview',
  responses: { 200: { description: 'Challenge stats' } },
});

registry.registerPath({
  ...T,
  method: 'get',
  path: '/api/challenges/performance',
  summary: 'Get challenge performance analysis',
  responses: { 200: { description: 'Performance analysis' } },
});

registry.registerPath({
  ...T,
  method: 'get',
  path: '/api/challenges/search',
  summary: 'Search challenges by keyword',
  parameters: [{ in: 'query', name: 'q', schema: { type: 'string' } }, ...pagination],
  responses: { 200: { description: 'Search results' } },
});

registry.registerPath({
  ...T,
  method: 'get',
  path: '/api/challenges/difficulty/{difficulty}',
  summary: 'Get challenges filtered by difficulty',
  parameters: [
    {
      in: 'path',
      name: 'difficulty',
      required: true,
      schema: { type: 'string', enum: ['BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'EXPERT'] },
    },
  ],
  responses: { 200: { description: 'Challenges by difficulty' } },
});

registry.registerPath({
  ...T,
  method: 'get',
  path: '/api/challenges/code/{code}',
  summary: 'Get challenge by challenge code',
  parameters: [{ in: 'path', name: 'code', required: true, schema: { type: 'string' } }],
  responses: { 200: { description: 'Challenge found' }, 404: { description: 'Not found' } },
});

registry.registerPath({
  ...T,
  method: 'get',
  path: '/api/challenges/{id}',
  summary: 'Get challenge by ID',
  parameters: [idParam],
  responses: { 200: { description: 'Challenge found' }, 404: { description: 'Not found' } },
});

registry.registerPath({
  ...T,
  method: 'patch',
  path: '/api/challenges/{id}/progress',
  summary: "Update proof/notes/quantity on caller's UserChallenge record",
  security: [{ BearerAuth: [] }],
  parameters: [idParam],
  request: {
    body: {
      content: {
        'application/json': {
          schema: z.object({
            proofUrl: z.string().url().optional(),
            notes: z.string().max(2000).optional(),
            quantity: z.number().optional(),
            unit: z.string().max(50).optional(),
            impactDescription: z.string().max(1000).optional(),
          }),
        },
      },
    },
  },
  responses: {
    200: { description: 'Progress updated' },
    404: { description: 'Challenge not joined' },
  },
});
