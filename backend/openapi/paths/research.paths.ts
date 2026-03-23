import { z } from 'zod';
import { registry } from '../registry.js';

const T = { tags: ['Research'] };
const auth = [{ BearerAuth: [] }];
const idParam = {
  in: 'path' as const,
  name: 'id',
  required: true as const,
  schema: { type: 'string' as const },
};
const pagination = [
  { in: 'query' as const, name: 'page', schema: { type: 'integer' as const, default: 1 } },
  {
    in: 'query' as const,
    name: 'limit',
    schema: { type: 'integer' as const, default: 20, maximum: 50 },
  },
];

// Research papers
registry.registerPath({
  ...T,
  method: 'get',
  path: '/api/research',
  summary: 'List published research papers',
  parameters: [
    ...pagination,
    { in: 'query', name: 'sdgId', schema: { type: 'string' } },
    { in: 'query', name: 'search', schema: { type: 'string' } },
    { in: 'query', name: 'tag', schema: { type: 'string' } },
  ],
  responses: { 200: { description: 'Paginated paper list' } },
});
registry.registerPath({
  ...T,
  method: 'get',
  path: '/api/research/feed',
  summary: 'Latest published papers (subscription-boosted)',
  parameters: [...pagination, { in: 'query', name: 'sdgId', schema: { type: 'string' } }],
  responses: { 200: { description: 'Research feed' } },
});
registry.registerPath({
  ...T,
  method: 'get',
  path: '/api/research/{id}',
  summary: 'Get research paper with lessons',
  parameters: [idParam],
  responses: { 200: { description: 'Paper detail' }, 404: { description: 'Not found' } },
});
registry.registerPath({
  tags: ['Research'],
  security: auth,
  method: 'put',
  path: '/api/research/{id}',
  summary: 'Update paper metadata (EXPERT owner or ADMIN)',
  parameters: [idParam],
  responses: { 200: { description: 'Updated' }, 403: { description: 'Forbidden' } },
});
registry.registerPath({
  tags: ['Research'],
  security: auth,
  method: 'delete',
  path: '/api/research/{id}',
  summary: 'Archive a research paper (ADMIN only)',
  parameters: [idParam],
  responses: { 200: { description: 'Archived' }, 403: { description: 'Forbidden' } },
});

// Lessons
registry.registerPath({
  ...T,
  method: 'get',
  path: '/api/research/lessons',
  summary: 'List published lessons',
  parameters: [
    { in: 'query', name: 'limit', schema: { type: 'integer', default: 20 } },
    { in: 'query', name: 'offset', schema: { type: 'integer', default: 0 } },
    { in: 'query', name: 'sdg_id', schema: { type: 'string' } },
  ],
  responses: { 200: { description: 'Lesson list' } },
});
registry.registerPath({
  ...T,
  method: 'get',
  path: '/api/research/lessons/{id}',
  summary: 'Get a single lesson',
  parameters: [idParam],
  responses: { 200: { description: 'Lesson found' }, 404: { description: 'Not found' } },
});
registry.registerPath({
  tags: ['Research'],
  security: auth,
  method: 'put',
  path: '/api/research/lessons/{id}',
  summary: 'Update lesson (ADMIN)',
  parameters: [idParam],
  responses: { 200: { description: 'Updated' }, 403: { description: 'Forbidden' } },
});
registry.registerPath({
  ...T,
  method: 'get',
  path: '/api/research/{id}/lessons',
  summary: 'Get all lessons for a paper',
  parameters: [idParam],
  responses: { 200: { description: 'Lessons' } },
});
registry.registerPath({
  tags: ['Research'],
  security: auth,
  method: 'post',
  path: '/api/research/{id}/lessons',
  summary: 'Create a lesson for a paper (ADMIN)',
  parameters: [idParam],
  responses: { 201: { description: 'Lesson created' }, 403: { description: 'Forbidden' } },
});

// Submissions
registry.registerPath({
  tags: ['Research'],
  security: auth,
  method: 'get',
  path: '/api/research/submissions',
  summary: 'Own submissions (EXPERT) or all (ADMIN)',
  parameters: pagination,
  responses: { 200: { description: 'Submission list' } },
});
registry.registerPath({
  tags: ['Research'],
  security: auth,
  method: 'get',
  path: '/api/research/submissions/{id}',
  summary: 'Get submission by ID',
  parameters: [idParam],
  responses: { 200: { description: 'Submission' }, 404: { description: 'Not found' } },
});
registry.registerPath({
  tags: ['Research'],
  security: auth,
  method: 'post',
  path: '/api/research/submissions',
  summary: 'Create draft submission with research paper (EXPERT)',
  responses: { 201: { description: 'Submission created' }, 409: { description: 'Duplicate DOI' } },
});
registry.registerPath({
  tags: ['Research'],
  security: auth,
  method: 'put',
  path: '/api/research/submissions/{id}',
  summary: 'Update or submit for review (EXPERT)',
  parameters: [idParam],
  request: {
    body: {
      content: {
        'application/json': {
          schema: z.object({ notes: z.string().optional(), submit: z.boolean().optional() }),
        },
      },
    },
  },
  responses: { 200: { description: 'Updated' } },
});
registry.registerPath({
  tags: ['Research'],
  security: auth,
  method: 'post',
  path: '/api/research/submissions/{id}/review',
  summary: 'Approve / reject submission (ADMIN)',
  parameters: [idParam],
  request: {
    body: {
      content: {
        'application/json': {
          schema: z.object({
            action: z.enum(['approve', 'reject', 'request_changes']),
            reviewNotes: z.string().optional(),
          }),
        },
      },
    },
  },
  responses: { 200: { description: 'Reviewed' }, 403: { description: 'Forbidden' } },
});
