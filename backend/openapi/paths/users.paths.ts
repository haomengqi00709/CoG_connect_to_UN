import { z } from 'zod';
import { registry } from '../registry.js';
import { UserSchema, UpdateProfileBodySchema, ErrorResponseSchema } from '../schemas.js';

const idParam = {
  in: 'path' as const,
  name: 'id',
  required: true as const,
  schema: { type: 'string' as const },
};
const T = { tags: ['Users'] };

registry.registerPath({
  ...T,
  method: 'get',
  path: '/api/users',
  summary: 'List users with optional filters',
  parameters: [
    { in: 'query', name: 'userType', schema: { type: 'string' } },
    { in: 'query', name: 'search', schema: { type: 'string' } },
    { in: 'query', name: 'limit', schema: { type: 'integer', default: 50 } },
    { in: 'query', name: 'offset', schema: { type: 'integer', default: 0 } },
  ],
  responses: {
    200: {
      description: 'User list',
      content: {
        'application/json': {
          schema: z.object({
            success: z.literal(true),
            data: z.array(UserSchema),
          }),
        },
      },
    },
  },
});

registry.registerPath({
  ...T,
  method: 'get',
  path: '/api/users/{id}',
  summary: 'Get user by ID',
  parameters: [idParam],
  responses: {
    200: {
      description: 'User found',
      content: {
        'application/json': {
          schema: z.object({
            success: z.literal(true),
            data: UserSchema,
          }),
        },
      },
    },
    404: {
      description: 'Not found',
      content: { 'application/json': { schema: ErrorResponseSchema } },
    },
  },
});

registry.registerPath({
  ...T,
  method: 'get',
  path: '/api/users/{id}/profile',
  summary: 'Get user profile with leaderboard stats',
  parameters: [idParam],
  responses: {
    200: { description: 'Profile with stats' },
    404: {
      description: 'Not found',
      content: { 'application/json': { schema: ErrorResponseSchema } },
    },
  },
});

registry.registerPath({
  ...T,
  method: 'put',
  path: '/api/users/{id}',
  summary: 'Update own profile (name, avatarUrl, bio, password)',
  security: [{ BearerAuth: [] }],
  parameters: [idParam],
  request: { body: { content: { 'application/json': { schema: UpdateProfileBodySchema } } } },
  responses: {
    200: {
      description: 'Profile updated',
      content: {
        'application/json': {
          schema: z.object({
            success: z.literal(true),
            data: UserSchema,
          }),
        },
      },
    },
    400: {
      description: 'Validation error',
      content: { 'application/json': { schema: ErrorResponseSchema } },
    },
    403: { description: 'Can only update own profile' },
  },
});

registry.registerPath({
  ...T,
  method: 'post',
  path: '/api/users/{id}/follow',
  summary: 'Follow a user',
  security: [{ BearerAuth: [] }],
  parameters: [idParam],
  responses: { 200: { description: 'Followed' }, 401: { description: 'Not authenticated' } },
});

registry.registerPath({
  ...T,
  method: 'post',
  path: '/api/users/{id}/unfollow',
  summary: 'Unfollow a user',
  security: [{ BearerAuth: [] }],
  parameters: [idParam],
  responses: { 200: { description: 'Unfollowed' } },
});

registry.registerPath({
  ...T,
  method: 'get',
  path: '/api/users/{id}/followers',
  summary: 'Get followers of a user',
  parameters: [idParam, { in: 'query', name: 'limit', schema: { type: 'integer', default: 50 } }],
  responses: { 200: { description: 'Follower list' } },
});

registry.registerPath({
  ...T,
  method: 'get',
  path: '/api/users/{id}/following',
  summary: 'Get users that this user is following',
  parameters: [idParam, { in: 'query', name: 'limit', schema: { type: 'integer', default: 50 } }],
  responses: { 200: { description: 'Following list' } },
});
