import { z } from 'zod';
import { registry } from '../registry.js';
import {
  JoinChallengeBodySchema,
  CompleteChallengeBodySchema,
  VerifyChallengeBodySchema,
  RejectChallengeBodySchema,
  ErrorResponseSchema,
} from '../schemas.js';

const T = { tags: ['UserChallenges'] };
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
  path: '/api/user-challenges',
  summary: 'List user challenge participations with filters',
  parameters: [
    { in: 'query', name: 'userId', schema: { type: 'string' } },
    { in: 'query', name: 'challengeId', schema: { type: 'string' } },
    { in: 'query', name: 'completed', schema: { type: 'boolean' } },
    { in: 'query', name: 'verificationStatus', schema: { type: 'string' } },
    ...pagination,
  ],
  responses: { 200: { description: 'UserChallenge list' } },
});

registry.registerPath({
  ...T,
  method: 'post',
  path: '/api/user-challenges/join',
  summary: 'Join a challenge',
  security: [{ BearerAuth: [] }],
  request: { body: { content: { 'application/json': { schema: JoinChallengeBodySchema } } } },
  responses: {
    201: { description: 'Challenge joined' },
    400: {
      description: 'Already joined or validation error',
      content: { 'application/json': { schema: ErrorResponseSchema } },
    },
  },
});

registry.registerPath({
  ...T,
  method: 'get',
  path: '/api/user-challenges/{id}',
  summary: 'Get a user challenge by ID',
  parameters: [idParam],
  responses: { 200: { description: 'UserChallenge found' }, 404: { description: 'Not found' } },
});

registry.registerPath({
  ...T,
  method: 'post',
  path: '/api/user-challenges/{id}/complete',
  summary: 'Submit a challenge completion with proof and impact data',
  security: [{ BearerAuth: [] }],
  parameters: [idParam],
  request: { body: { content: { 'application/json': { schema: CompleteChallengeBodySchema } } } },
  responses: {
    200: { description: 'Challenge completed' },
    400: {
      description: 'Validation error',
      content: { 'application/json': { schema: ErrorResponseSchema } },
    },
  },
});

registry.registerPath({
  ...T,
  method: 'post',
  path: '/api/user-challenges/{id}/verify',
  summary: 'Verify a completed challenge (EXPERT / ADMIN only)',
  security: [{ BearerAuth: [] }],
  parameters: [idParam],
  request: { body: { content: { 'application/json': { schema: VerifyChallengeBodySchema } } } },
  responses: { 200: { description: 'Challenge verified' } },
});

registry.registerPath({
  ...T,
  method: 'post',
  path: '/api/user-challenges/{id}/reject',
  summary: 'Reject a completed challenge (EXPERT / ADMIN only)',
  security: [{ BearerAuth: [] }],
  parameters: [idParam],
  request: { body: { content: { 'application/json': { schema: RejectChallengeBodySchema } } } },
  responses: {
    200: { description: 'Challenge rejected' },
    400: {
      description: 'Validation error',
      content: { 'application/json': { schema: ErrorResponseSchema } },
    },
  },
});

registry.registerPath({
  ...T,
  method: 'put',
  path: '/api/user-challenges/{id}',
  summary: 'Update editable fields on a user challenge',
  security: [{ BearerAuth: [] }],
  parameters: [idParam],
  request: {
    body: {
      content: {
        'application/json': {
          schema: z.object({
            quantity: z.number().nonnegative().optional(),
            unit: z.string().optional().nullable(),
            location: z.string().optional().nullable(),
            latitude: z.number().optional().nullable(),
            longitude: z.number().optional().nullable(),
            impactDescription: z.string().optional().nullable(),
            notes: z.string().optional().nullable(),
            proofUrl: z.string().url().optional().nullable(),
          }),
        },
      },
    },
  },
  responses: { 200: { description: 'Updated' } },
});

registry.registerPath({
  ...T,
  method: 'delete',
  path: '/api/user-challenges/{id}',
  summary: 'Delete a user challenge',
  security: [{ BearerAuth: [] }],
  parameters: [idParam],
  responses: { 200: { description: 'Deleted' } },
});
