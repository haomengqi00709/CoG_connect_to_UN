import { z } from 'zod';
import { registry } from '../registry.js';
import { LikeBodySchema, CreateCommentBodySchema, ErrorResponseSchema } from '../schemas.js';

const T = { tags: ['Social'] };
const postIdParam = {
  in: 'path' as const,
  name: 'postId',
  required: true as const,
  schema: { type: 'string' as const },
};
const commentIdParam = {
  in: 'path' as const,
  name: 'id',
  required: true as const,
  schema: { type: 'string' as const },
};
const parentIdParam = {
  in: 'path' as const,
  name: 'parentId',
  required: true as const,
  schema: { type: 'string' as const },
};
const pagination = [
  { in: 'query' as const, name: 'limit', schema: { type: 'integer' as const, default: 50 } },
  { in: 'query' as const, name: 'offset', schema: { type: 'integer' as const, default: 0 } },
];

// ── Likes ─────────────────────────────────────────────────────────────────────

registry.registerPath({
  ...T,
  method: 'post',
  path: '/api/social/likes',
  summary: 'Like a post',
  security: [{ BearerAuth: [] }],
  request: { body: { content: { 'application/json': { schema: LikeBodySchema } } } },
  responses: {
    201: { description: 'Post liked' },
    400: {
      description: 'Validation error',
      content: { 'application/json': { schema: ErrorResponseSchema } },
    },
  },
});

registry.registerPath({
  ...T,
  method: 'delete',
  path: '/api/social/likes',
  summary: 'Unlike a post',
  security: [{ BearerAuth: [] }],
  request: { body: { content: { 'application/json': { schema: LikeBodySchema } } } },
  responses: { 200: { description: 'Post unliked' } },
});

registry.registerPath({
  ...T,
  method: 'get',
  path: '/api/social/posts/{postId}/likes',
  summary: 'Get users who liked a post',
  parameters: [postIdParam, ...pagination],
  responses: { 200: { description: 'Like list' } },
});

registry.registerPath({
  ...T,
  method: 'get',
  path: '/api/social/posts/{postId}/likes/count',
  summary: 'Get like count for a post',
  parameters: [postIdParam],
  responses: {
    200: {
      description: 'Like count',
      content: {
        'application/json': {
          schema: z.object({
            success: z.literal(true),
            data: z.object({ count: z.number().int() }),
          }),
        },
      },
    },
  },
});

// ── Comments ──────────────────────────────────────────────────────────────────

registry.registerPath({
  ...T,
  method: 'post',
  path: '/api/social/comments',
  summary: 'Create a comment (supports threaded replies via parentId)',
  security: [{ BearerAuth: [] }],
  request: { body: { content: { 'application/json': { schema: CreateCommentBodySchema } } } },
  responses: {
    201: { description: 'Comment created' },
    400: {
      description: 'Validation error',
      content: { 'application/json': { schema: ErrorResponseSchema } },
    },
  },
});

registry.registerPath({
  ...T,
  method: 'get',
  path: '/api/social/posts/{postId}/comments',
  summary: 'Get top-level comments on a post (excludes replies)',
  parameters: [postIdParam, ...pagination],
  responses: { 200: { description: 'Comment list with reply counts' } },
});

registry.registerPath({
  ...T,
  method: 'get',
  path: '/api/social/comments/{id}',
  summary: 'Get a single comment',
  parameters: [commentIdParam],
  responses: {
    200: { description: 'Comment found' },
    404: { description: 'Not found' },
  },
});

registry.registerPath({
  ...T,
  method: 'get',
  path: '/api/social/comments/{parentId}/replies',
  summary: 'Get replies to a comment',
  parameters: [parentIdParam, ...pagination],
  responses: { 200: { description: 'Reply list' } },
});

registry.registerPath({
  ...T,
  method: 'put',
  path: '/api/social/comments/{id}',
  summary: 'Edit a comment',
  security: [{ BearerAuth: [] }],
  parameters: [commentIdParam],
  request: {
    body: {
      content: {
        'application/json': {
          schema: z.object({
            content: z.string().min(1).max(2000),
          }),
        },
      },
    },
  },
  responses: { 200: { description: 'Comment updated' }, 404: { description: 'Not found' } },
});

registry.registerPath({
  ...T,
  method: 'delete',
  path: '/api/social/comments/{id}',
  summary: 'Soft-delete a comment',
  security: [{ BearerAuth: [] }],
  parameters: [commentIdParam],
  responses: { 200: { description: 'Comment deleted' } },
});
