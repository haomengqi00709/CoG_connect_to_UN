/**
 * OpenAPI registry — single source of truth for schema + path registration.
 * Import this everywhere that registers schemas or paths.
 */
import { extendZodWithOpenApi, OpenAPIRegistry } from '@asteasolutions/zod-to-openapi';
import { z } from 'zod';

extendZodWithOpenApi(z);

export const registry = new OpenAPIRegistry();
