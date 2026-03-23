/**
 * OpenAPI spec generator.
 * Imports all path files (side-effects register schemas + paths),
 * then writes openapi.yaml to the project root.
 *
 * Usage:
 *   npx tsx openapi/generate.ts
 *   npm run docs:generate
 */

import { OpenApiGeneratorV3 } from '@asteasolutions/zod-to-openapi';
import * as yaml from 'yaml';
import * as fs from 'fs';
import * as path from 'path';

import { registry } from './registry.js';

// ── Import all schema + path registration files (order matters for $ref resolution)
import './schemas';
import './paths/auth.paths';
import './paths/users.paths';
import './paths/posts.paths';
import './paths/social.paths';
import './paths/challenges.paths';

// ── Generate ──────────────────────────────────────────────────────────────────

const generator = new OpenApiGeneratorV3(registry.definitions);

const document = generator.generateDocument({
  openapi: '3.0.3',
  info: {
    title: 'COGS API',
    version: '3.0.0',
    description: [
      'REST API for the COGS (Community of Guardians) SDG platform.',
      '',
      '**Authentication**: All private endpoints require a Bearer token.',
      'Obtain tokens via `POST /api/auth/login` or `POST /api/auth/register`.',
      '',
      '**Response format**: All responses return `{ success: boolean, data?, message?, errors? }`.',
      '',
      '**Field naming**: All request bodies and responses use **camelCase**.',
    ].join('\n'),
    contact: { name: 'Nishitha Thatha Anil' },
  },
  servers: [
    { url: 'http://localhost:3000', description: 'Local development' },
    { url: 'http://localhost:4010', description: 'Prism mock server' },
  ],
  tags: [
    { name: 'Auth', description: 'Registration, login, tokens, Google OAuth' },
    { name: 'Users', description: 'User profiles, follow/unfollow, leaderboard' },
    { name: 'Posts', description: 'Social posts with images' },
    { name: 'Social', description: 'Likes and comments' },
    { name: 'UserChallenges', description: 'Challenge participation — join, complete, verify' },
  ],
});

// ── Write ─────────────────────────────────────────────────────────────────────

const outPath = path.resolve(process.cwd(), 'openapi.yaml');
fs.writeFileSync(outPath, yaml.stringify(document, { lineWidth: 120 }), 'utf8');

console.log(`✅ openapi.yaml written → ${outPath}`);
console.log(`   Schemas:  ${registry.definitions.filter((d) => d.type === 'schema').length}`);
console.log(`   Paths:    ${Object.keys(document.paths ?? {}).length}`);
