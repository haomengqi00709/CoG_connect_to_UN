import { z } from 'zod';
import { registry } from '../registry.js';

const auth = [{ BearerAuth: [] }];
const T = { tags: ['Subscriptions'], security: auth };
const sdgIdParam = {
  in: 'path' as const,
  name: 'sdgId',
  required: true as const,
  schema: { type: 'string' as const },
};

registry.registerPath({
  ...T,
  method: 'get',
  path: '/api/subscriptions',
  summary: "Get current user's subscribed SDGs",
  responses: { 200: { description: 'Subscribed SDG list' } },
});
registry.registerPath({
  ...T,
  method: 'post',
  path: '/api/subscriptions/{sdgId}',
  summary: 'Subscribe to an SDG (idempotent)',
  parameters: [sdgIdParam],
  responses: { 201: { description: 'Subscribed' }, 404: { description: 'SDG not found' } },
});
registry.registerPath({
  ...T,
  method: 'delete',
  path: '/api/subscriptions/{sdgId}',
  summary: 'Unsubscribe from an SDG',
  parameters: [sdgIdParam],
  responses: { 200: { description: 'Unsubscribed' } },
});
registry.registerPath({
  ...T,
  method: 'put',
  path: '/api/subscriptions',
  summary: 'Bulk-replace all subscriptions',
  request: {
    body: {
      content: {
        'application/json': { schema: z.object({ sdgIds: z.array(z.string()).max(17) }) },
      },
    },
  },
  responses: {
    200: { description: 'Subscriptions updated' },
    400: { description: 'Unknown SDG IDs' },
  },
});
