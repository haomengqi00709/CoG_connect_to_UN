import { z } from 'zod';
import { registry } from '../registry.js';
import {
  RegisterBodySchema,
  LoginBodySchema,
  GoogleAuthBodySchema,
  RefreshBodySchema,
  TokenResponseSchema,
  UserSchema,
  ErrorResponseSchema,
} from '../schemas.js';

const bearerAuth = registry.registerComponent('securitySchemes', 'BearerAuth', {
  type: 'http',
  scheme: 'bearer',
  bearerFormat: 'JWT',
});

const AuthTaggedOp = { tags: ['Auth'] };

registry.registerPath({
  ...AuthTaggedOp,
  method: 'post',
  path: '/api/auth/register',
  summary: 'Register a new user',
  request: { body: { content: { 'application/json': { schema: RegisterBodySchema } } } },
  responses: {
    201: {
      description: 'User registered — returns user + access/refresh tokens',
      content: {
        'application/json': {
          schema: z.object({
            success: z.literal(true),
            data: z.object({
              user: UserSchema,
              access_token: z.string(),
              refresh_token: z.string(),
            }),
          }),
        },
      },
    },
    400: {
      description: 'Validation error or duplicate email/username',
      content: { 'application/json': { schema: ErrorResponseSchema } },
    },
  },
});

registry.registerPath({
  ...AuthTaggedOp,
  method: 'post',
  path: '/api/auth/login',
  summary: 'Log in with email + password',
  request: { body: { content: { 'application/json': { schema: LoginBodySchema } } } },
  responses: {
    200: {
      description: 'Login successful — returns user + tokens',
      content: {
        'application/json': {
          schema: z.object({
            success: z.literal(true),
            data: z.object({
              user: UserSchema,
              access_token: z.string(),
              refresh_token: z.string(),
            }),
          }),
        },
      },
    },
    401: {
      description: 'Invalid credentials',
      content: { 'application/json': { schema: ErrorResponseSchema } },
    },
  },
});

registry.registerPath({
  ...AuthTaggedOp,
  method: 'post',
  path: '/api/auth/google',
  summary: 'Authenticate with Google ID token',
  request: { body: { content: { 'application/json': { schema: GoogleAuthBodySchema } } } },
  responses: {
    200: {
      description: 'Authenticated — returns user + tokens',
      content: {
        'application/json': {
          schema: z.object({
            success: z.literal(true),
            data: z.object({
              user: UserSchema,
              access_token: z.string(),
              refresh_token: z.string(),
            }),
          }),
        },
      },
    },
    401: {
      description: 'Invalid Google credential',
      content: { 'application/json': { schema: ErrorResponseSchema } },
    },
  },
});

registry.registerPath({
  ...AuthTaggedOp,
  method: 'post',
  path: '/api/auth/refresh',
  summary: 'Rotate refresh token and issue a new access token',
  request: { body: { content: { 'application/json': { schema: RefreshBodySchema } } } },
  responses: {
    200: {
      description: 'New tokens issued',
      content: {
        'application/json': {
          schema: z.object({
            success: z.literal(true),
            data: TokenResponseSchema,
          }),
        },
      },
    },
    401: {
      description: 'Invalid or expired refresh token',
      content: { 'application/json': { schema: ErrorResponseSchema } },
    },
  },
});

registry.registerPath({
  ...AuthTaggedOp,
  method: 'post',
  path: '/api/auth/verify',
  summary: 'Verify a Bearer token and return the current user',
  security: [{ BearerAuth: [] }],
  responses: {
    200: {
      description: 'Token valid',
      content: {
        'application/json': {
          schema: z.object({
            success: z.literal(true),
            data: z.object({ user: UserSchema }),
          }),
        },
      },
    },
    401: {
      description: 'Invalid token',
      content: { 'application/json': { schema: ErrorResponseSchema } },
    },
  },
});

registry.registerPath({
  ...AuthTaggedOp,
  method: 'post',
  path: '/api/auth/logout',
  summary: 'Revoke the current refresh token',
  security: [{ BearerAuth: [] }],
  responses: {
    200: { description: 'Logged out successfully' },
    401: { description: 'Not authenticated' },
  },
});
