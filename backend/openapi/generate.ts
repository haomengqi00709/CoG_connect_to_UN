/**
 * OpenAPI spec generator.
 * Imports all path files (side-effects register schemas + paths),
 * then writes openapi.yaml to the project root.
 *
 * Usage:
 *   pnpm docs:generate
 *   pnpm build  ← runs this automatically before tsc
 */

import { OpenApiGeneratorV3 } from '@asteasolutions/zod-to-openapi';
import * as yaml from 'yaml';
import * as fs from 'fs';
import * as path from 'path';

import { registry } from './registry.js';

// ── Import all schema + path registration files (order matters for $ref resolution)
import './schemas.js';
import './paths/auth.paths.js';
import './paths/users.paths.js';
import './paths/posts.paths.js';
import './paths/social.paths.js';
import './paths/challenges.paths.js';
import './paths/challenges-catalog.paths.js';
import './paths/sdg.paths.js';
import './paths/analytics.paths.js';
import './paths/dashboard.paths.js';
import './paths/feed.paths.js';
import './paths/leaderboard.paths.js';
import './paths/notifications.paths.js';
import './paths/subscriptions.paths.js';
import './paths/badges.paths.js';
import './paths/research.paths.js';
import './paths/admin.paths.js';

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
    { name: 'Users', description: 'User profiles, follow/unfollow' },
    { name: 'Posts', description: 'Social posts with images' },
    { name: 'Social', description: 'Likes and comments' },
    { name: 'UserChallenges', description: 'Challenge participation — join, complete, verify' },
    { name: 'Challenges', description: 'Challenge catalog — browse and search' },
    { name: 'SDGs', description: 'The 17 UN Sustainable Development Goals' },
    { name: 'Analytics', description: 'Platform-wide analytics and metrics' },
    { name: 'Dashboard', description: 'Dashboard charts and aggregated stats' },
    { name: 'Feed', description: 'User and public post feeds' },
    { name: 'Leaderboard', description: 'User rankings by SDG points' },
    { name: 'Notifications', description: 'In-app notifications' },
    { name: 'Subscriptions', description: 'SDG notification subscriptions' },
    { name: 'Badges', description: 'Achievement badges' },
    { name: 'Research', description: 'Research papers, lessons, and expert submissions' },
    { name: 'Admin', description: 'Admin management endpoints (ADMIN role required)' },
  ],
});

// ── Write ─────────────────────────────────────────────────────────────────────

// Deep-clone via JSON to break all shared object references produced by
// zod-to-openapi — without this the yaml library emits YAML anchors/aliases
// which Scalar's CDN parser cannot handle.
const clean = JSON.parse(JSON.stringify(document));
const outPath = path.resolve(process.cwd(), 'openapi.yaml');
fs.writeFileSync(outPath, yaml.stringify(clean, { lineWidth: 120 }), 'utf8');

console.log(`✅ openapi.yaml written → ${outPath}`);
console.log(`   Schemas:  ${registry.definitions.filter((d) => d.type === 'schema').length}`);
console.log(`   Paths:    ${Object.keys(document.paths ?? {}).length}`);
