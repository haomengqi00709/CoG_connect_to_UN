#!/usr/bin/env node
// @author Nishitha Thatha Anil

/**
 * Remote database setup — Prisma + TypeScript stack.
 * Opens its own SSH tunnel, runs the requested steps, then closes it.
 * No need to run 'pnpm tunnel' separately.
 *
 * Usage (from repo root):
 *   pnpm db:remote:reset   # drop + recreate + full setup  ← most common
 *   pnpm db:remote         # full setup without resetting
 *   pnpm db:remote:schema  # prisma db push + apply.sql only
 *   pnpm db:remote:seed    # foundation seed only
 *   pnpm db:remote:mock    # mock data only
 *   pnpm db:remote:dry     # test connection only (no changes)
 *
 * 'pnpm tunnel' still exists as a separate long-running tunnel
 * for interactive development (pnpm dev:remote).
 */

const { execSync, spawn } = require('child_process');
const { confirm } = require('./lib/confirm');
const { Client } = require('pg');
const fs = require('fs');
const os = require('os');
const path = require('path');

// ── Flags ─────────────────────────────────────────────────────────────────
const RESET = process.argv.includes('--reset');
const DRY_RUN = process.argv.includes('--dry-run');
const SCHEMA = process.argv.includes('--schema');
const SEED = process.argv.includes('--seed');
const MOCK = process.argv.includes('--mock');
const IMPORT = process.argv.includes('--import'); // CoGs action map (21 real challenges + expert indicators)
const CLASSIFY = process.argv.includes('--classify'); // AI-backfill indicator mappings (needs LLM_API_KEY)
// No specific flag = full setup (schema + seed + import + mock)
const FULL = !RESET && !SCHEMA && !SEED && !MOCK && !IMPORT && !CLASSIFY && !DRY_RUN;

const REPO_ROOT = path.resolve(__dirname, '..');
const BACKEND = path.resolve(REPO_ROOT, 'backend');
const SQL_FILE = path.join(BACKEND, 'prisma', 'sql', 'apply.sql');

// ── Load backend/.env.remote first — all infra config lives there ─────────
// Parse full .env.remote and inject as env vars into execSync —
// avoids depending on the `dotenv` CLI being in PATH.
// .env.remote already has DATABASE_URL=...@127.0.0.1:15432/...?sslmode=no-verify
// which is exactly the tunnel URL with correct SSL settings — use it as-is.
const envRemotePath = path.join(BACKEND, '.env.remote');
const remoteEnvVars = {};
if (fs.existsSync(envRemotePath)) {
  fs.readFileSync(envRemotePath, 'utf8')
    .split('\n')
    .forEach((line) => {
      const m = line.match(/^([A-Z_][A-Z0-9_]*)=(.*)$/);
      if (m) remoteEnvVars[m[1]] = m[2].trim();
    });
} else {
  console.error(`ERROR: backend/.env.remote not found at ${envRemotePath}`);
  console.error(
    '       Copy backend/.env.remote.example → backend/.env.remote and fill in values.',
  );
  process.exit(1);
}

// ── Infrastructure config (all values from .env.remote) ──────────────────
const SSH_HOST = remoteEnvVars.EC2_HOST;
const SSH_PORT = 22;
const SSH_USER = 'ubuntu';
const SSH_KEY = fs.existsSync(path.join(REPO_ROOT, 'keys', 'cogs-ec2.pem'))
  ? path.join(REPO_ROOT, 'keys', 'cogs-ec2.pem')
  : path.join(os.homedir(), '.ssh', 'cogs-ec2.pem');

const RDS_HOST = remoteEnvVars.RDS_HOST;
const RDS_PORT = 5432;
const LOCAL_PORT = 15432;

const DB_NAME = remoteEnvVars.DB_NAME || 'cog_analytics';
const DB_USER = remoteEnvVars.DB_USER;
const DB_PASS = remoteEnvVars.DB_PASSWORD;
const DB_URL = `postgresql://${DB_USER}:${DB_PASS}@127.0.0.1:${LOCAL_PORT}/${DB_NAME}`;
const DB_ADMIN = `postgresql://${DB_USER}:${DB_PASS}@127.0.0.1:${LOCAL_PORT}/postgres`;

// Validate required env vars
const missing = ['EC2_HOST', 'RDS_HOST', 'DB_USER', 'DB_PASSWORD'].filter((k) => !remoteEnvVars[k]);
if (missing.length) {
  console.error(`ERROR: Missing required keys in backend/.env.remote: ${missing.join(', ')}`);
  process.exit(1);
}
const REMOTE_ENV = {
  ...process.env,
  ...remoteEnvVars, // includes DATABASE_URL with ?sslmode=no-verify → tunnel
  NODE_ENV: 'development',
};

// ── Validate key ──────────────────────────────────────────────────────────
if (!fs.existsSync(SSH_KEY)) {
  console.error('ERROR: SSH key not found. Place it at:');
  console.error(`  ${path.join(REPO_ROOT, 'keys', 'cogs-ec2.pem')}  ← preferred`);
  console.error(`  ${path.join(os.homedir(), '.ssh', 'cogs-ec2.pem')}  ← fallback`);
  process.exit(1);
}

// ── Helpers ───────────────────────────────────────────────────────────────
function run(label, cmd, cwd = BACKEND, env = REMOTE_ENV) {
  console.log(`\n▶  ${label}`);
  try {
    execSync(cmd, { cwd, stdio: 'inherit', env });
    console.log(`✅  ${label} done`);
  } catch {
    console.error(`❌  ${label} failed`);
    process.exit(1);
  }
}

async function pgQuery(connStr, sql) {
  const client = new Client({ connectionString: connStr, ssl: { rejectUnauthorized: false } });
  await client.connect();
  await client.query(sql);
  await client.end();
}

// ── Main ──────────────────────────────────────────────────────────────────
(async () => {
  console.log('\n🛠   CoGs Remote DB Setup\n');
  console.log(`  Key: ${SSH_KEY}`);
  if (RESET) console.log('  Mode: RESET — drop + recreate + full setup');
  if (DRY_RUN) console.log('  Mode: DRY RUN — connection test only');
  if (SCHEMA) console.log('  Mode: schema only (prisma db push + apply.sql)');
  if (SEED) console.log('  Mode: seed only (foundation seed)');
  if (MOCK) console.log('  Mode: mock only (mock data)');
  if (IMPORT)
    console.log('  Mode: import only (CoGs action map — real challenges + expert indicators)');
  if (CLASSIFY) console.log('  Mode: classify only (AI indicator backfill)');
  if (FULL) console.log('  Mode: full setup (schema + seed + import + mock, no reset)');

  // ── Open tunnel (native SSH process — not Node.js in-memory) ────────
  // Using a real OS ssh process means execSync child processes can freely
  // connect to 127.0.0.1:15432 without the Node.js event loop blocking.
  console.log('\n─── Opening SSH tunnel...');
  const sshProc = spawn(
    'ssh',
    [
      '-N',
      '-L',
      `${LOCAL_PORT}:${RDS_HOST}:${RDS_PORT}`,
      '-i',
      SSH_KEY,
      '-o',
      'StrictHostKeyChecking=no',
      '-o',
      'ExitOnForwardFailure=yes',
      `${SSH_USER}@${SSH_HOST}`,
    ],
    { stdio: 'ignore' },
  );

  sshProc.on('error', (err) => {
    console.error(`❌  SSH process error: ${err.message}`);
    process.exit(1);
  });

  // Give ssh a moment to establish the tunnel
  await new Promise((r) => setTimeout(r, 2500));
  console.log(`✅  Tunnel open on 127.0.0.1:${LOCAL_PORT}`);

  const close = () => {
    sshProc.kill();
  };

  try {
    // ── Test connection ──────────────────────────────────────────────
    {
      const client = new Client({ connectionString: DB_URL, ssl: { rejectUnauthorized: false } });
      try {
        await client.connect();
        const r = await client.query('SELECT current_database(), current_user');
        const { current_database, current_user } = r.rows[0];
        console.log(`✅  Connected: ${current_database} as ${current_user}`);
        await client.end();
      } catch (err) {
        console.error(`❌  Cannot connect: ${err.message}`);
        close();
        process.exit(1);
      }
    }

    if (DRY_RUN) {
      console.log('\n✅  Dry run complete — tunnel and DB reachable.\n');
      return;
    }

    // ── Confirmation for destructive operations ──────────────────────
    if (RESET) {
      const steps = [
        `Drop database "${DB_NAME}" on RDS`,
        `Recreate database "${DB_NAME}"`,
        'prisma db push (create all tables)',
        'apply.sql (views, indexes, triggers)',
        'prisma/seed.ts (SDGs, Targets, Indicators, Badges, Layouts)',
        'prisma/scripts/importActionMap.ts (real CoGs challenges + expert indicators)',
        'prisma/mock/index.ts (users, challenges, posts, social, research)',
      ];
      await confirm({
        title: 'Remote DB Reset',
        danger: `This will permanently destroy all data in "${DB_NAME}" on RDS.`,
        items: steps,
      });
    } else {
      const steps = [];
      if (SCHEMA || FULL) steps.push('prisma db push', 'apply.sql');
      if (SEED || FULL) steps.push('prisma/seed.ts');
      if (IMPORT || FULL) steps.push('prisma/scripts/importActionMap.ts');
      if (CLASSIFY) steps.push('prisma/scripts/classifyChallenges.ts (AI backfill)');
      if (MOCK || FULL) steps.push('prisma/mock/index.ts');
      if (steps.length > 0) {
        await confirm({
          title: 'Remote DB Update',
          items: steps.map((s) => `Run ${s}`),
        });
      }
    }

    // ── Reset: drop + recreate ───────────────────────────────────────
    if (RESET) {
      console.log('\n─── Resetting database...');
      await pgQuery(
        DB_ADMIN,
        `SELECT pg_terminate_backend(pid)
         FROM pg_stat_activity
         WHERE datname = '${DB_NAME}' AND pid <> pg_backend_pid()`,
      );
      await pgQuery(DB_ADMIN, `DROP DATABASE IF EXISTS "${DB_NAME}"`);
      console.log(`  Dropped:  ${DB_NAME}`);
      await pgQuery(DB_ADMIN, `CREATE DATABASE "${DB_NAME}"`);
      console.log(`  Created:  ${DB_NAME}`);
    }

    // ── Prisma schema push ───────────────────────────────────────────
    // Use --url flag — prisma.config.ts causes Prisma to skip env var
    // loading, so DATABASE_URL injection is ignored without --url.
    if (RESET || SCHEMA || FULL) {
      console.log('\n─── Prisma schema push...');
      run('prisma db push', 'pnpm exec prisma db push --accept-data-loss');
    }

    // ── SQL features ─────────────────────────────────────────────────
    if (RESET || SCHEMA || FULL) {
      console.log('\n─── Applying SQL features (views, indexes, triggers)...');
      run('apply.sql', `psql "${DB_URL}" -f "${SQL_FILE}"`);
    }

    // ── Foundation seed ──────────────────────────────────────────────
    if (RESET || SEED || FULL) {
      console.log('\n─── Foundation seed (SDGs, Targets, Indicators, Badges, Layouts)...');
      run('prisma seed', 'pnpm exec tsx prisma/seed.ts');
    }

    // ── Action map import (real challenges + expert indicators) ──────
    if (RESET || IMPORT || FULL) {
      console.log('\n─── Importing CoGs action map (real challenges + expert indicators)...');
      run('import action map', 'pnpm exec tsx prisma/scripts/importActionMap.ts');
    }

    // ── AI indicator backfill (needs LLM_API_KEY in .env.remote) ─────
    if (CLASSIFY) {
      console.log('\n─── AI indicator backfill (Kimi)...');
      run('classify challenges', 'pnpm exec tsx prisma/scripts/classifyChallenges.ts');
    }

    // ── Mock data ────────────────────────────────────────────────────
    if (RESET || MOCK || FULL) {
      console.log('\n─── Mock seed (users, challenges, posts, social, research)...');
      run('mock seed', 'pnpm exec tsx prisma/mock/index.ts');
    }

    console.log('\n✅  Done!\n');
    console.log('  Backend: pnpm dev:remote');
    console.log(`  DB:      ${DB_URL.replace(/:[^:@]+@/, ':***@')}\n`);
  } finally {
    close();
    console.log('  Tunnel closed.');
  }
})();
