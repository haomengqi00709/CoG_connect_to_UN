#!/usr/bin/env node
// @author Nishitha Thatha Anil

/**
 * Setup script: creates schema and loads seed data
 * Run with --help to see all options.
 * You must pass --local or --remote explicitly — no default target.
 */

// ── Help (also shown when no target is given) ─────────────────
function printHelp() {
  console.log(`
Usage: node scripts/setup_db.js --local|--remote [options]

You must specify a target explicitly to avoid accidental changes.

LOCAL (direct connection to local PostgreSQL — no .env required):
  --local              Full setup: apply schema + all seed files
  --local --reset      Drop and recreate the DB first, then full setup
  --local --migrate    Apply pending migrations only (safe, no data loss)
  --local --dry-run    Check files and test connection without making changes

  Defaults (override with env vars):
    LOCAL_DB_NAME  default: sdg_dashboard
    LOCAL_DB_HOST  default: localhost
    LOCAL_DB_PORT  default: 5432
    LOCAL_DB_USER  default: current OS user ($USER)

  Examples:
    node scripts/setup_db.js --local --dry-run
    node scripts/setup_db.js --local --reset
    node scripts/setup_db.js --local
    LOCAL_DB_NAME=mydb node scripts/setup_db.js --local

REMOTE — AWS RDS via SSH tunnel (requires .env with SSH_KEY_PATH, DB_HOST, DB_NAME, DB_USER, DB_PASSWORD):
  --remote             Full setup: apply schema + all seed files
  --remote --dry-run   Check .env, .pem, files, and test tunnel without changes
  --remote --migrate   Apply pending migrations only (safe, no data loss)

  Examples:
    node scripts/setup_db.js --remote --dry-run
    node scripts/setup_db.js --remote --migrate
    node scripts/setup_db.js --remote

Quickstart (local):
  node scripts/setup_db.js --local --reset    # fresh local setup
  node scripts/setup_db.js --local            # re-run schema + seeds
  node scripts/setup_db.js --local --dry-run  # validate only
`);
}

if (process.argv.includes('--help') || process.argv.includes('-h')) {
  printHelp();
  process.exit(0);
}

const LOCAL_MODE  = process.argv.includes('--local');
const REMOTE_MODE = process.argv.includes('--remote');

if (!LOCAL_MODE && !REMOTE_MODE) {
  console.error('ERROR: You must specify --local or --remote.\n');
  printHelp();
  process.exit(1);
}

require('dotenv').config();
const { Client } = require('pg');
const fs   = require('fs');
const path = require('path');

// ── Flags ─────────────────────────────────────────────────────
const DRY_RUN      = process.argv.includes('--dry-run') || process.argv.includes('--dryrun');
const MIGRATE_ONLY = process.argv.includes('--migrate');
const RESET_DB     = process.argv.includes('--reset'); // --local only

// ── RDS / SSH config (used when not --local) ──────────────────
const SSH_HOST     = process.env.SSH_HOST; // required — set in .env or CI secrets
const SSH_PORT     = parseInt(process.env.SSH_PORT) || 22;
const SSH_USER     = process.env.SSH_USER || 'ubuntu';
const SSH_KEY_PATH = process.env.SSH_KEY_PATH;

const DB_HOST     = process.env.DB_HOST;
const DB_PORT     = parseInt(process.env.DB_PORT) || 5432;
const DB_NAME     = process.env.DB_NAME;
const DB_USER     = process.env.DB_USER;
const DB_PASSWORD = process.env.DB_PASSWORD;

const LOCAL_TUNNEL_PORT = 15433;

// ── Local config (used when --local) ─────────────────────────
const LOCAL_DB_HOST = process.env.LOCAL_DB_HOST || 'localhost';
const LOCAL_DB_PORT = parseInt(process.env.LOCAL_DB_PORT) || 5432;
const LOCAL_DB_NAME = process.env.LOCAL_DB_NAME || 'sdg_dashboard';
const LOCAL_DB_USER = process.env.LOCAL_DB_USER || process.env.USER;

// ── File paths ────────────────────────────────────────────────
const ROOT          = path.resolve(__dirname, '..');
const SCHEMA_FILE   = path.join(ROOT, 'schema.sql');
const MIGRATIONS_DIR = path.join(ROOT, 'migrations');

const SEED_FILES = [
  'seeds/01_users.sql',
  'seeds/01b_users_extended.sql',
  'seeds/01c_users_extended2.sql',
  'seeds/02_sdgs.sql',
  'seeds/03_targets.sql',
  'seeds/04_indicators.sql',
  'seeds/05_challenges.sql',
  'seeds/06_challenge_sdg_mappings.sql',
  'seeds/07_user_challenges.sql',
  'seeds/07b_user_challenges_extended.sql',
  'seeds/08_follows.sql',
  'seeds/08b_follows_extended.sql',
  'seeds/09_posts.sql',
  'seeds/09b_posts_extended.sql',
  'seeds/10_post_images.sql',
  'seeds/11_likes.sql',
  'seeds/11b_likes_extended.sql',
  'seeds/12_comments.sql',
  'seeds/13_page_layouts.sql',
  'seeds/14_app_configs.sql',
  // Generated seeds (run generate_seeds.js to create/refresh these)
  'seeds/20_generated_users.sql',
  'seeds/21_generated_follows.sql',
  'seeds/22_generated_user_challenges.sql',
  'seeds/23_generated_posts.sql',
  'seeds/24_generated_likes.sql',
  'seeds/25_generated_comments.sql',
  // Manual overrides — run last so they take effect after generated data
  'seeds/26_nishitha_top_user.sql',
].map(f => path.join(ROOT, f));

// ── Guard: .pem key required for remote mode ────────────────
if (REMOTE_MODE && !DRY_RUN && (!SSH_KEY_PATH || !fs.existsSync(SSH_KEY_PATH))) {
  console.error(`ERROR: .pem file not found at: ${SSH_KEY_PATH}`);
  console.error('Set SSH_KEY_PATH in your .env file, or use --local for local PostgreSQL.');
  process.exit(1);
}

// ── Guard: --reset only makes sense with --local ─────────────
if (RESET_DB && !LOCAL_MODE) {
  console.error('ERROR: --reset is only supported with --local.');
  process.exit(1);
}

// ─────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────

function makeLocalClient(database) {
  return new Client({
    host: LOCAL_DB_HOST,
    port: LOCAL_DB_PORT,
    database: database || LOCAL_DB_NAME,
    user: LOCAL_DB_USER,
    connectionTimeoutMillis: 5000,
  });
}

function makeRdsClient(tunnelPort) {
  return new Client({
    host: '127.0.0.1',
    port: tunnelPort,
    database: DB_NAME,
    user: DB_USER,
    password: DB_PASSWORD,
    connectionTimeoutMillis: 15000,
    query_timeout: 300000,     // 5 min — large seed files can take time
    statement_timeout: 300000,
    ssl: { rejectUnauthorized: false }, // tunnel connects to 127.0.0.1; cert hostname won't match RDS endpoint
  });
}

async function runMigrations(client) {
  if (!fs.existsSync(MIGRATIONS_DIR)) {
    console.log('  INFO: No migrations/ directory found — nothing to apply.');
    return;
  }

  const migFiles = fs.readdirSync(MIGRATIONS_DIR).filter(f => f.endsWith('.sql')).sort();
  if (migFiles.length === 0) {
    console.log('  INFO: No migration files found.');
    return;
  }

  let applied = new Set();
  try {
    const res = await client.query('SELECT version FROM schema_migrations');
    res.rows.forEach(r => applied.add(r.version));
  } catch {
    console.log('  WARN: Could not read schema_migrations — will apply all files');
  }

  let appliedCount = 0;
  let skippedCount = 0;
  for (const f of migFiles) {
    const version = f.replace('.sql', '');
    if (applied.has(version)) {
      console.log(`  SKIP (already applied): migrations/${f}`);
      skippedCount++;
      continue;
    }
    const sql = fs.readFileSync(path.join(MIGRATIONS_DIR, f), 'utf8');
    await client.query(sql);
    console.log(`  OK: migrations/${f}`);
    appliedCount++;
  }
  console.log('');
  console.log(`=== Migration Complete: ${appliedCount} applied, ${skippedCount} skipped ===`);
}

async function applySchemaAndSeeds(client) {
  console.log('Step: Applying schema...');
  const schemaSql = fs.readFileSync(SCHEMA_FILE, 'utf8');
  await client.query(schemaSql);
  console.log('OK: Schema applied');
  console.log('');

  console.log('Step: Loading seed data...');
  for (const seedFile of SEED_FILES) {
    const name = path.relative(ROOT, seedFile);
    if (!fs.existsSync(seedFile)) {
      console.log(`  SKIP (not found): ${name}`);
      continue;
    }
    const sql = fs.readFileSync(seedFile, 'utf8');
    await client.query(sql);
    console.log(`  OK: ${name}`);
  }

  console.log('');
  console.log('Step: Verifying row counts...');
  const tables = [
    'users', 'sdgs', 'targets', 'indicators',
    'challenges', 'challenge_sdg_mappings',
    'user_challenges', 'follows',
    'posts', 'post_images', 'likes', 'comments',
    'page_layouts', 'page_layout_overrides',
    'app_configs', 'cache_metadata', 'audit_log',
  ];
  for (const table of tables) {
    const res = await client.query(`SELECT COUNT(*) FROM ${table}`);
    console.log(`  ${table.padEnd(25)} ${res.rows[0].count} rows`);
  }

  console.log('');
  console.log('Step: Checking recorded migrations...');
  try {
    const migs = await client.query('SELECT version FROM schema_migrations ORDER BY version');
    if (migs.rows.length === 0) {
      console.log('  INFO: No migrations recorded');
    } else {
      for (const row of migs.rows) console.log(`  OK: ${row.version}`);
    }
  } catch {
    console.log('  INFO: schema_migrations table not present');
  }
}

// ─────────────────────────────────────────────────────────────
// Common dry-run file checks
// ─────────────────────────────────────────────────────────────
function checkFiles() {
  console.log('Step 1: Checking schema file...');
  if (fs.existsSync(SCHEMA_FILE)) {
    const size = fs.statSync(SCHEMA_FILE).size;
    console.log(`  OK: schema.sql (${(size / 1024).toFixed(1)} KB)`);
  } else {
    console.error('  MISSING: schema.sql');
    process.exit(1);
  }

  console.log('');
  console.log('Step 2: Checking seed files...');
  for (const seedFile of SEED_FILES) {
    const name = path.relative(ROOT, seedFile);
    if (fs.existsSync(seedFile)) {
      const size = fs.statSync(seedFile).size;
      console.log(`  OK: ${name} (${(size / 1024).toFixed(1)} KB)`);
    } else {
      console.log(`  SKIP (not found): ${name}`);
    }
  }

  console.log('');
  console.log('Step 3: Checking migrations...');
  if (fs.existsSync(MIGRATIONS_DIR)) {
    const migFiles = fs.readdirSync(MIGRATIONS_DIR).filter(f => f.endsWith('.sql')).sort();
    if (migFiles.length === 0) {
      console.log('  INFO: No migration files found');
    } else {
      for (const f of migFiles) {
        const size = fs.statSync(path.join(MIGRATIONS_DIR, f)).size;
        console.log(`  OK: migrations/${f} (${(size / 1024).toFixed(1)} KB)`);
      }
    }
  } else {
    console.log('  INFO: migrations/ directory not found');
  }
}

// ─────────────────────────────────────────────────────────────
// MAIN
// ─────────────────────────────────────────────────────────────
(async () => {
  console.log('--- SDG Analytics DB Setup ---');
  if (LOCAL_MODE)    console.log('*** LOCAL MODE — connecting directly to local PostgreSQL ***');
  if (REMOTE_MODE)   console.log('*** REMOTE MODE — connecting via SSH tunnel to RDS ***');
  if (DRY_RUN)       console.log('*** DRY RUN MODE — no changes will be made ***');
  if (MIGRATE_ONLY)  console.log('*** MIGRATE MODE — applying pending migrations only ***');
  if (RESET_DB)      console.log('*** RESET — database will be dropped and recreated ***');

  if (LOCAL_MODE) {
    console.log(`Target DB : ${LOCAL_DB_NAME} on ${LOCAL_DB_HOST}:${LOCAL_DB_PORT}`);
    console.log(`DB user   : ${LOCAL_DB_USER}`);
  } else {
    console.log(`Target DB : ${DB_NAME} on ${DB_HOST}`);
    console.log(`Via SSH   : ${SSH_USER}@${SSH_HOST}`);
  }
  console.log('');

  // ════════════════════════════════════════════════════════════
  // LOCAL MODE
  // ════════════════════════════════════════════════════════════
  if (LOCAL_MODE) {

    // ── LOCAL DRY RUN ───────────────────────────────────────
    if (DRY_RUN) {
      checkFiles();

      console.log('');
      console.log('Step 4: Testing local DB connection...');
      const client = makeLocalClient();
      try {
        await client.connect();
        const res = await client.query('SELECT current_database(), current_user, version()');
        const row = res.rows[0];
        console.log(`  OK: Connected — ${row.current_database} as ${row.current_user}`);
        console.log(`  OK: ${row.version.split(' ').slice(0, 2).join(' ')}`);
        const tables = await client.query(`SELECT COUNT(*) FROM pg_tables WHERE schemaname = 'public'`);
        console.log(`  INFO: Current table count in public schema: ${tables.rows[0].count}`);
      } catch (err) {
        console.error(`  FAILED: ${err.message}`);
        console.error('  Is PostgreSQL running? Try: brew services start postgresql@14');
        process.exit(1);
      } finally {
        await client.end();
      }

      console.log('');
      console.log('=== Dry Run Complete ===');
      console.log('Run with --local to set up, or --local --reset to drop and recreate.');
      return;
    }

    // ── LOCAL RESET: drop + recreate DB ─────────────────────
    if (RESET_DB) {
      console.log(`Step 1: Dropping and recreating database '${LOCAL_DB_NAME}'...`);

      // Connect to maintenance DB to drop/create
      const admin = makeLocalClient('postgres');
      try {
        await admin.connect();

        // Terminate open connections to target DB
        await admin.query(
          `SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname = $1 AND pid <> pg_backend_pid()`,
          [LOCAL_DB_NAME]
        );

        await admin.query(`DROP DATABASE IF EXISTS "${LOCAL_DB_NAME}"`);
        console.log(`  OK: Dropped '${LOCAL_DB_NAME}'`);

        await admin.query(`CREATE DATABASE "${LOCAL_DB_NAME}"`);
        console.log(`  OK: Created '${LOCAL_DB_NAME}'`);
      } catch (err) {
        console.error(`  FAILED: ${err.message}`);
        process.exit(1);
      } finally {
        await admin.end();
      }
      console.log('');
    }

    // ── LOCAL MIGRATE ────────────────────────────────────────
    if (MIGRATE_ONLY) {
      console.log('Step: Running pending migrations...');
      const client = makeLocalClient();
      try {
        await client.connect();
        console.log('OK: Connected to local PostgreSQL');
        console.log('');
        await runMigrations(client);
      } catch (err) {
        console.error('');
        console.error('MIGRATE FAILED:', err.message);
        process.exit(1);
      } finally {
        await client.end();
      }
      return;
    }

    // ── LOCAL FULL SETUP ─────────────────────────────────────
    const client = makeLocalClient();
    try {
      await client.connect();
      console.log('OK: Connected to local PostgreSQL');
      console.log(`    ${LOCAL_DB_USER}@${LOCAL_DB_HOST}:${LOCAL_DB_PORT}/${LOCAL_DB_NAME}`);
      console.log('');
      await applySchemaAndSeeds(client);
      console.log('');
      console.log('=== Setup Complete ===');
      console.log(`Connect: psql ${LOCAL_DB_NAME}`);
      console.log(`Backend: DATABASE_URL=postgresql://${LOCAL_DB_USER}@${LOCAL_DB_HOST}:${LOCAL_DB_PORT}/${LOCAL_DB_NAME}`);
    } catch (err) {
      console.error('');
      console.error('SETUP FAILED:', err.message);
      process.exit(1);
    } finally {
      await client.end();
    }
    return;
  }

  // ════════════════════════════════════════════════════════════
  // REMOTE MODE (SSH tunnel to RDS)
  // ════════════════════════════════════════════════════════════
  const { createTunnel } = require('tunnel-ssh');

  // ── RDS DRY RUN ─────────────────────────────────────────────
  if (DRY_RUN) {
    console.log('Step 1: Checking .env config...');
    const required = { SSH_KEY_PATH, DB_HOST, DB_NAME, DB_USER, DB_PASSWORD };
    let configOk = true;
    for (const [key, val] of Object.entries(required)) {
      if (!val) { console.error(`  MISSING: ${key}`); configOk = false; }
      else console.log(`  OK: ${key}=${key.includes('PASSWORD') ? '***' : val}`);
    }
    if (!configOk) process.exit(1);

    console.log('');
    console.log('Step 2: Checking .pem file...');
    if (fs.existsSync(SSH_KEY_PATH)) {
      console.log(`  OK: ${SSH_KEY_PATH}`);
    } else {
      console.error(`  MISSING: ${SSH_KEY_PATH}`);
      process.exit(1);
    }

    console.log('');
    checkFiles();

    console.log('');
    console.log('Step 4: Testing SSH tunnel + DB connection...');
    let server;
    try {
      [server] = await createTunnel(
        { autoClose: true },
        { host: '127.0.0.1', port: LOCAL_TUNNEL_PORT },
        { host: SSH_HOST, port: SSH_PORT, username: SSH_USER, privateKey: fs.readFileSync(SSH_KEY_PATH) },
        { srcAddr: '127.0.0.1', srcPort: LOCAL_TUNNEL_PORT, dstAddr: DB_HOST, dstPort: DB_PORT }
      );
      console.log('  OK: SSH tunnel open');
    } catch (err) {
      console.error(`  FAILED: SSH tunnel — ${err.message}`);
      process.exit(1);
    }

    const client = makeRdsClient(LOCAL_TUNNEL_PORT);
    try {
      await client.connect();
      const res = await client.query('SELECT current_database(), current_user, version()');
      const row = res.rows[0];
      console.log(`  OK: Connected — ${row.current_database} as ${row.current_user}`);
      console.log(`  OK: ${row.version.split(' ').slice(0, 2).join(' ')}`);
      const tables = await client.query(`SELECT COUNT(*) FROM pg_tables WHERE schemaname = 'public'`);
      console.log(`  INFO: Current table count in public schema: ${tables.rows[0].count}`);
    } catch (err) {
      console.error(`  FAILED: DB connection — ${err.message}`);
    } finally {
      await client.end();
      server.close();
    }

    console.log('');
    console.log('=== Dry Run Complete — everything looks good ===');
    console.log('Run without --dry-run for full setup, or with --migrate to apply migrations only.');
    return;
  }

  // ── Open SSH tunnel ─────────────────────────────────────────
  console.log('Step 1: Opening SSH tunnel...');
  let server;
  try {
    [server] = await createTunnel(
      { autoClose: true },
      { host: '127.0.0.1', port: LOCAL_TUNNEL_PORT },
      { host: SSH_HOST, port: SSH_PORT, username: SSH_USER, privateKey: fs.readFileSync(SSH_KEY_PATH) },
      { srcAddr: '127.0.0.1', srcPort: LOCAL_TUNNEL_PORT, dstAddr: DB_HOST, dstPort: DB_PORT }
    );
    console.log(`OK: Tunnel open on local port ${LOCAL_TUNNEL_PORT}`);
  } catch (err) {
    console.error('FAILED: SSH tunnel error:', err.message);
    process.exit(1);
  }

  const client = makeRdsClient(LOCAL_TUNNEL_PORT);
  try {
    await client.connect();
    console.log('OK: Connected to PostgreSQL');
    console.log('');

    if (MIGRATE_ONLY) {
      console.log('Step 2: Running pending migrations...');
      await runMigrations(client);
      return;
    }

    await applySchemaAndSeeds(client);
    console.log('');
    console.log('=== Setup Complete ===');

  } catch (err) {
    console.error('');
    console.error('SETUP FAILED:', err.message);
  } finally {
    await client.end();
    server.close();
    console.log('Tunnel closed.');
  }
})();
