import { z } from 'zod';
import { registry } from '../registry.js';

const auth = [{ BearerAuth: [] }];
const T = { tags: ['Notifications'], security: auth };
const idParam = {
  in: 'path' as const,
  name: 'id',
  required: true as const,
  schema: { type: 'string' as const },
};

registry.registerPath({
  ...T,
  method: 'get',
  path: '/api/notifications',
  summary: 'List notifications (newest first)',
  parameters: [
    { in: 'query', name: 'page', schema: { type: 'integer', default: 1 } },
    { in: 'query', name: 'limit', schema: { type: 'integer', default: 20, maximum: 50 } },
  ],
  responses: { 200: { description: 'Paginated notifications' } },
});
registry.registerPath({
  ...T,
  method: 'get',
  path: '/api/notifications/count',
  summary: 'Unread notification count (for badge)',
  responses: { 200: { description: 'Unread count' } },
});
registry.registerPath({
  ...T,
  method: 'patch',
  path: '/api/notifications/read-all',
  summary: 'Mark all notifications as read',
  responses: { 200: { description: 'Updated count' } },
});
registry.registerPath({
  ...T,
  method: 'patch',
  path: '/api/notifications/{id}/read',
  summary: 'Mark a single notification as read',
  parameters: [idParam],
  responses: { 200: { description: 'Updated notification' }, 404: { description: 'Not found' } },
});
registry.registerPath({
  ...T,
  method: 'delete',
  path: '/api/notifications/{id}',
  summary: 'Delete a notification',
  parameters: [idParam],
  responses: { 204: { description: 'Deleted' }, 404: { description: 'Not found' } },
});
