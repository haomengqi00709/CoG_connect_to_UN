import { z } from 'zod';
import { registry } from '../registry.js';
import {
  PostSchema,
  CreatePostBodySchema,
  UpdatePostBodySchema,
  ErrorResponseSchema,
} from '../schemas.js';

const T = { tags: ['Posts'] };
const idParam = {
  in: 'path' as const,
  name: 'id',
  required: true as const,
  schema: { type: 'string' as const },
};
const userIdParam = {
  in: 'path' as const,
  name: 'userId',
  required: true as const,
  schema: { type: 'string' as const },
};
const pagination = [
  { in: 'query' as const, name: 'limit', schema: { type: 'integer' as const, default: 20 } },
  { in: 'query' as const, name: 'offset', schema: { type: 'integer' as const, default: 0 } },
];

registry.registerPath({
  ...T,
  method: 'get',
  path: '/api/posts',
  summary: 'Get public posts feed',
  parameters: [
    { in: 'query', name: 'userId', schema: { type: 'string' } },
    { in: 'query', name: 'sdgId', schema: { type: 'string' } },
    {
      in: 'query',
      name: 'visibility',
      schema: { type: 'string', enum: ['PUBLIC', 'PRIVATE'], default: 'PUBLIC' },
    },
    ...pagination,
  ],
  responses: {
    200: {
      description: 'Post list',
      content: {
        'application/json': {
          schema: z.object({
            success: z.literal(true),
            data: z.array(PostSchema),
          }),
        },
      },
    },
  },
});

registry.registerPath({
  ...T,
  method: 'get',
  path: '/api/posts/{id}',
  summary: 'Get post by ID with like/comment counts and images',
  parameters: [idParam],
  responses: {
    200: {
      description: 'Post found',
      content: {
        'application/json': {
          schema: z.object({
            success: z.literal(true),
            data: PostSchema,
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
  method: 'post',
  path: '/api/posts',
  summary: 'Create a new post (with optional images)',
  security: [{ BearerAuth: [] }],
  request: { body: { content: { 'application/json': { schema: CreatePostBodySchema } } } },
  responses: {
    201: {
      description: 'Post created',
      content: {
        'application/json': {
          schema: z.object({
            success: z.literal(true),
            data: PostSchema,
          }),
        },
      },
    },
    400: {
      description: 'Validation error',
      content: { 'application/json': { schema: ErrorResponseSchema } },
    },
  },
});

registry.registerPath({
  ...T,
  method: 'put',
  path: '/api/posts/{id}',
  summary: 'Update post caption, SDG or visibility',
  security: [{ BearerAuth: [] }],
  parameters: [idParam],
  request: { body: { content: { 'application/json': { schema: UpdatePostBodySchema } } } },
  responses: {
    200: { description: 'Post updated' },
    400: {
      description: 'Validation error',
      content: { 'application/json': { schema: ErrorResponseSchema } },
    },
    404: { description: 'Not found' },
  },
});

registry.registerPath({
  ...T,
  method: 'delete',
  path: '/api/posts/{id}',
  summary: 'Delete a post',
  security: [{ BearerAuth: [] }],
  parameters: [idParam],
  responses: { 200: { description: 'Deleted' }, 404: { description: 'Not found' } },
});

registry.registerPath({
  ...T,
  method: 'get',
  path: '/api/posts/user/{userId}',
  summary: 'Get posts by a specific user',
  parameters: [userIdParam, ...pagination],
  responses: { 200: { description: 'Post list' } },
});
