#!/usr/bin/env node
// @author Nishitha Thatha Anil

/**
 * Local database setup with confirmation prompt.
 * Wraps the pnpm prisma:* scripts with a summary before running.
 *
 * Usage:
 *   pnpm db:local:reset    drop + full setup + mock  ← most common
 *   pnpm db:local          full setup + mock (no reset)
 *   pnpm db:local:mock     mock data only
 *   pnpm db:local:seed     foundation seed only
 *   pnpm db:local --yes    skip confirmation (CI)
 */

const { execSync } = require('child_process');
const path = require('path');

const { confirm } = require('./lib/confirm');

const REPO_ROOT = path.resolve(__dirname, '..');
const BACKEND = path.resolve(REPO_ROOT, 'backend');

const RESET = process.argv.includes('--reset');
const SEED = process.argv.includes('--seed');
const MOCK = process.argv.includes('--mock');
const FULL = !RESET && !SEED && !MOCK;

function run(label, cmd) {
  console.log(`\n▶  ${label}`);
  try {
    execSync(cmd, { cwd: BACKEND, stdio: 'inherit' });
    console.log(`✅  ${label} done`);
  } catch {
    console.error(`❌  ${label} failed`);
    process.exit(1);
  }
}

(async () => {
  console.log('\n🗄   CoGs Local DB Setup\n');
  if (RESET) console.log('  Mode: RESET — drop + full setup + mock');
  if (SEED && !RESET) console.log('  Mode: seed only');
  if (MOCK && !RESET) console.log('  Mode: mock only');
  if (FULL) console.log('  Mode: full setup + mock (no reset)');

  // ── Confirmation ───────────────────────────────────────────────────
  if (RESET) {
    await confirm({
      title: 'Local DB Reset',
      danger: 'This will drop and recreate the local sdg_dashboard database.',
      items: [
        'prisma db push --force-reset  (drops ALL tables)',
        'apply.sql (views, indexes, triggers)',
        'prisma/seed.ts (SDGs, Targets, Badges, Layouts)',
        'prisma/mock/index.ts (users, challenges, posts, social, research)',
      ],
    });
  } else if (FULL) {
    await confirm({
      title: 'Local DB Full Setup',
      items: [
        'prisma db push',
        'apply.sql (views, indexes, triggers)',
        'prisma/seed.ts',
        'prisma/mock/index.ts',
      ],
    });
  } else if (MOCK) {
    await confirm({
      title: 'Local DB — Mock Seed',
      items: ['prisma/mock/index.ts (adds/refreshes mock data)'],
    });
  } else if (SEED) {
    await confirm({
      title: 'Local DB — Foundation Seed',
      items: ['prisma/seed.ts (SDGs, Targets, Badges, Layouts)'],
    });
  }

  // ── Run steps ──────────────────────────────────────────────────────
  if (RESET || FULL) {
    const pushCmd = RESET ? 'pnpm prisma:push:fresh' : 'pnpm prisma:push';
    run('prisma db push', pushCmd);
    run('apply.sql', 'pnpm prisma:sql');
    run('foundation seed', 'pnpm prisma:seed');
    run('mock seed', 'pnpm prisma:mock');
  } else if (SEED) {
    run('apply.sql', 'pnpm prisma:sql');
    run('foundation seed', 'pnpm prisma:seed');
  } else if (MOCK) {
    run('mock seed', 'pnpm prisma:mock');
  }

  console.log('\n✅  Done!\n');
})();
