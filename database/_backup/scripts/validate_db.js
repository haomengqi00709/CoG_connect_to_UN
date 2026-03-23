#!/usr/bin/env node
// @author Nishitha Thatha Anil

/**
 * Validate DB setup — checks tables, row counts, views, indexes, and constraints.
 *
 * Usage:
 *   node scripts/validate_db.js --local     validate local PostgreSQL
 *   node scripts/validate_db.js --remote    validate remote RDS via SSH tunnel
 */

// ── Help ──────────────────────────────────────────────────────
function printHelp() {
  console.log(`
Usage: node scripts/validate_db.js --local|--remote

  --local     Validate local PostgreSQL (no .env required)
  --remote    Validate remote RDS via SSH tunnel (requires .env)
  --help      Show this message

Local env vars (optional):
  LOCAL_DB_NAME  default: sdg_dashboard
  LOCAL_DB_HOST  default: localhost
  LOCAL_DB_PORT  default: 5432
  LOCAL_DB_USER  default: current OS user

Remote env vars (required):
  SSH_HOST, SSH_PORT, SSH_USER, SSH_KEY_PATH
  DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD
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

// ── Remote config ─────────────────────────────────────────────
const SSH_HOST     = process.env.SSH_HOST; // required — set in .env or CI secrets
const SSH_PORT     = parseInt(process.env.SSH_PORT) || 22;
const SSH_USER     = process.env.SSH_USER || 'ubuntu';
const SSH_KEY_PATH = process.env.SSH_KEY_PATH;

const DB_HOST     = process.env.DB_HOST;
const DB_PORT     = parseInt(process.env.DB_PORT) || 5432;
const DB_NAME     = process.env.DB_NAME;
const DB_USER     = process.env.DB_USER;
const DB_PASSWORD = process.env.DB_PASSWORD;

const LOCAL_TUNNEL_PORT = 15434;

// ── Local config ──────────────────────────────────────────────
const LOCAL_DB_HOST = process.env.LOCAL_DB_HOST || 'localhost';
const LOCAL_DB_PORT = parseInt(process.env.LOCAL_DB_PORT) || 5432;
const LOCAL_DB_NAME = process.env.LOCAL_DB_NAME || 'sdg_dashboard';
const LOCAL_DB_USER = process.env.LOCAL_DB_USER || process.env.USER;

// ─────────────────────────────────────────────────────────────
// Validation logic (shared between local and remote)
// ─────────────────────────────────────────────────────────────
async function validate(client) {

  // 1. Row counts
  console.log('1. Row Counts');
  console.log('─'.repeat(50));
  const tables = [
    'users', 'sdgs', 'targets', 'indicators',
    'challenges', 'challenge_sdg_mappings',
    'user_challenges', 'follows',
    'posts', 'post_images', 'likes', 'comments',
    'page_layouts', 'page_layout_overrides',
    'app_configs', 'cache_metadata',
    'audit_log', 'schema_migrations',
  ];
  // Tables pre-populated by schema (not seeds) — empty is acceptable
  const schemaPrepopulated = new Set([
    'audit_log', 'cache_metadata', 'schema_migrations',
    'page_layout_overrides',
  ]);
  let allPopulated = true;
  for (const table of tables) {
    try {
      const res = await client.query(`SELECT COUNT(*) FROM ${table}`);
      const count = parseInt(res.rows[0].count);
      const status = count > 0 ? 'OK' : (schemaPrepopulated.has(table) ? 'EMPTY' : 'WARN');
      if (count === 0 && !schemaPrepopulated.has(table)) allPopulated = false;
      console.log(`  ${status.padEnd(5)} ${table.padEnd(30)} ${count} rows`);
    } catch (err) {
      console.log(`  FAIL  ${table.padEnd(30)} ${err.message}`);
      allPopulated = false;
    }
  }

  // 2. Views
  console.log('');
  console.log('2. Views');
  console.log('─'.repeat(50));
  const views = [
    'vw_sdg_summary',
    'vw_challenge_performance',
    'vw_user_leaderboard',
    'vw_challenge_multi_sdg',
    'vw_user_feed',
  ];
  for (const view of views) {
    try {
      const res = await client.query(`SELECT COUNT(*) FROM ${view}`);
      console.log(`  OK    ${view.padEnd(32)} ${res.rows[0].count} rows`);
    } catch (err) {
      console.error(`  FAIL  ${view.padEnd(32)} ${err.message}`);
    }
  }

  // 3. Columns — user_challenges
  console.log('');
  console.log('3. user_challenges Columns');
  console.log('─'.repeat(50));
  const expectedCols = [
    'id', 'user_id', 'challenge_id', 'completed', 'completed_at', 'joined_at',
    'verification_status', 'verified_by', 'verified_at', 'verification_notes',
    'proof_url', 'proof_file_hash', 'proof_hash', 'proof_ipfs_cid',
    'proof_file_size', 'proof_mime_type',
    'rejection_reason', 'rejected_at', 'rejected_by',
    'blockchain_tx_id', 'blockchain_block', 'blockchain_chain_id',
    'blockchain_confirmed_at', 'blockchain_token_id',
    'updated_at',
  ];
  const colRes = await client.query(
    `SELECT column_name FROM information_schema.columns
     WHERE table_name = 'user_challenges' AND table_schema = 'public'`
  );
  const existingCols = new Set(colRes.rows.map(r => r.column_name));
  for (const col of expectedCols) {
    console.log(`  ${existingCols.has(col) ? 'OK' : 'FAIL'} user_challenges.${col}`);
  }

  // 4. Columns — page_layout_overrides
  console.log('');
  console.log('4. page_layout_overrides Columns');
  console.log('─'.repeat(50));
  const overrideCols = [
    'id', 'layout_id', 'user_id', 'user_type',
    'structure', 'is_active', 'created_at', 'updated_at',
  ];
  const overrideColRes = await client.query(
    `SELECT column_name FROM information_schema.columns
     WHERE table_name = 'page_layout_overrides' AND table_schema = 'public'`
  );
  const existingOverrideCols = new Set(overrideColRes.rows.map(r => r.column_name));
  for (const col of overrideCols) {
    console.log(`  ${existingOverrideCols.has(col) ? 'OK' : 'FAIL'} page_layout_overrides.${col}`);
  }

  // 5. Constraints
  console.log('');
  console.log('5. Constraints');
  console.log('─'.repeat(50));
  const expectedConstraints = [
    { table: 'follows',               name: 'chk_no_self_follow'          },
    { table: 'challenges',            name: 'chk_repetition_consistency'  },
    { table: 'challenges',            name: 'chk_participants_range'      },
    { table: 'targets',               name: 'unique_target_per_sdg'       },
    { table: 'indicators',            name: 'unique_indicator_per_sdg'    },
    { table: 'user_challenges',       name: 'unique_user_challenge'       },
    { table: 'user_challenges',       name: 'chk_completed_at'            },
    { table: 'user_challenges',       name: 'chk_latitude'                },
    { table: 'user_challenges',       name: 'chk_longitude'               },
    { table: 'user_challenges',       name: 'chk_verified_consistency'    },
    { table: 'user_challenges',       name: 'chk_rejected_consistency'    },
    { table: 'page_layout_overrides', name: 'chk_override_scope'          },
    { table: 'page_layout_overrides', name: 'unique_override_user'        },
    { table: 'page_layout_overrides', name: 'unique_override_user_type'   },
  ];
  const constraintRes = await client.query(
    `SELECT conname FROM pg_constraint
     JOIN pg_class ON pg_class.oid = pg_constraint.conrelid
     WHERE pg_class.relname = ANY($1)`,
    [expectedConstraints.map(c => c.table)]
  );
  const existingConstraints = new Set(constraintRes.rows.map(r => r.conname));
  for (const c of expectedConstraints) {
    console.log(`  ${existingConstraints.has(c.name) ? 'OK' : 'FAIL'} ${c.table}.${c.name}`);
  }

  // 6. Triggers
  console.log('');
  console.log('6. Triggers');
  console.log('─'.repeat(50));
  const expectedTriggers = [
    'trigger_users_updated_at',
    'trigger_sdgs_updated_at',
    'trigger_challenges_updated_at',
    'trigger_posts_updated_at',
    'trigger_comments_updated_at',
    'trigger_page_layouts_updated_at',
    'trigger_app_configs_updated_at',
    'trigger_user_challenges_updated_at',
    'trigger_layout_overrides_updated_at',
    'trigger_check_max_completions',
    'trigger_check_challenge_deadline',
  ];
  const triggerRes = await client.query(
    `SELECT trigger_name FROM information_schema.triggers
     WHERE trigger_schema = 'public'`
  );
  const existingTriggers = new Set(triggerRes.rows.map(r => r.trigger_name));
  for (const t of expectedTriggers) {
    console.log(`  ${existingTriggers.has(t) ? 'OK' : 'FAIL'} ${t}`);
  }

  // 7. Enums
  console.log('');
  console.log('7. Enum Types');
  console.log('─'.repeat(50));
  const expectedEnums = [
    'user_type', 'post_visibility', 'difficulty',
    'age_group', 'repetition_period', 'verification_status',
  ];
  const enumRes = await client.query(
    `SELECT typname FROM pg_type WHERE typtype = 'e' AND typnamespace = 'public'::regnamespace`
  );
  const existingEnums = new Set(enumRes.rows.map(r => r.typname));
  for (const e of expectedEnums) {
    console.log(`  ${existingEnums.has(e) ? 'OK' : 'FAIL'} ${e}`);
  }

  // 8. Spot checks
  console.log('');
  console.log('8. Spot Checks');
  console.log('─'.repeat(50));

  const sdgCount = await client.query('SELECT COUNT(*) FROM sdgs');
  const sdgOk = parseInt(sdgCount.rows[0].count) === 17;
  console.log(`  ${sdgOk ? 'OK' : 'FAIL'} SDGs = 17 (got ${sdgCount.rows[0].count})`);

  const topUser = await client.query(
    'SELECT username, sdg_points FROM users ORDER BY sdg_points DESC LIMIT 1'
  );
  if (topUser.rows.length > 0) {
    console.log(`  OK    Top user: ${topUser.rows[0].username} (${topUser.rows[0].sdg_points} pts)`);
  }

  const topSdg = await client.query(
    'SELECT name, total_completions FROM vw_sdg_summary ORDER BY total_completions DESC LIMIT 1'
  );
  if (topSdg.rows.length > 0) {
    console.log(`  OK    Top SDG: ${topSdg.rows[0].name} (${topSdg.rows[0].total_completions} completions)`);
  }

  const activeCount = await client.query('SELECT COUNT(*) FROM challenges WHERE is_active = true');
  console.log(`  OK    Active challenges: ${activeCount.rows[0].count}`);

  const verifiedCount = await client.query('SELECT COUNT(*) FROM users WHERE is_verified = true');
  console.log(`  OK    Verified users: ${verifiedCount.rows[0].count}`);

  const statusCounts = await client.query(
    `SELECT verification_status, COUNT(*) as cnt
     FROM user_challenges GROUP BY verification_status ORDER BY verification_status`
  );
  console.log('');
  console.log('  verification_status breakdown:');
  for (const row of statusCounts.rows) {
    console.log(`    ${row.verification_status.padEnd(28)} ${row.cnt}`);
  }

  // 9. Applied migrations
  console.log('');
  console.log('9. Applied Migrations');
  console.log('─'.repeat(50));
  const expectedMigrations = ['1.0.0', '001', '002', '003', '003_materialized_views', '004', '005', '006'];
  try {
    const migs = await client.query('SELECT version FROM schema_migrations ORDER BY version');
    const appliedMigs = new Set(migs.rows.map(r => r.version));
    for (const v of expectedMigrations) {
      console.log(`  ${appliedMigs.has(v) ? 'OK' : 'MISSING'} ${v}`);
    }
  } catch {
    console.log('  INFO: schema_migrations table not present');
  }

  // 10. Summary
  console.log('');
  console.log('─'.repeat(50));
  if (allPopulated) {
    console.log('RESULT: All seed tables populated — setup looks correct.');
  } else {
    console.log('RESULT: Some tables are empty — check seed files.');
  }
}

// ─────────────────────────────────────────────────────────────
// MAIN
// ─────────────────────────────────────────────────────────────
(async () => {
  console.log('--- SDG DB Validation ---');

  // ══ LOCAL MODE ════════════════════════════════════════════════
  if (LOCAL_MODE) {
    console.log(`Target: ${LOCAL_DB_NAME} on ${LOCAL_DB_HOST}:${LOCAL_DB_PORT} (${LOCAL_DB_USER})`);
    console.log('');

    const client = new Client({
      host: LOCAL_DB_HOST,
      port: LOCAL_DB_PORT,
      database: LOCAL_DB_NAME,
      user: LOCAL_DB_USER,
      connectionTimeoutMillis: 5000,
    });

    try {
      await client.connect();
      console.log('OK: Connected to local PostgreSQL');
      console.log('');
      await validate(client);
    } catch (err) {
      console.error('ERROR:', err.message);
      process.exit(1);
    } finally {
      await client.end();
    }
    return;
  }

  // ══ REMOTE MODE ═══════════════════════════════════════════════
  console.log(`Target: ${DB_NAME} on ${DB_HOST} via ${SSH_USER}@${SSH_HOST}`);
  console.log('');

  const { createTunnel } = require('tunnel-ssh');

  if (!SSH_KEY_PATH || !fs.existsSync(SSH_KEY_PATH)) {
    console.error(`ERROR: .pem file not found at: ${SSH_KEY_PATH}`);
    console.error('Set SSH_KEY_PATH in your .env file.');
    process.exit(1);
  }

  let server;
  try {
    [server] = await createTunnel(
      { autoClose: true },
      { host: '127.0.0.1', port: LOCAL_TUNNEL_PORT },
      { host: SSH_HOST, port: SSH_PORT, username: SSH_USER, privateKey: fs.readFileSync(SSH_KEY_PATH) },
      { srcAddr: '127.0.0.1', srcPort: LOCAL_TUNNEL_PORT, dstAddr: DB_HOST, dstPort: DB_PORT }
    );
    console.log('OK: SSH tunnel open');
  } catch (err) {
    console.error('FAILED: SSH tunnel —', err.message);
    process.exit(1);
  }

  const client = new Client({
    host: '127.0.0.1',
    port: LOCAL_TUNNEL_PORT,
    database: DB_NAME,
    user: DB_USER,
    password: DB_PASSWORD,
    connectionTimeoutMillis: 15000,
    ssl: { rejectUnauthorized: false }, // tunnel connects to 127.0.0.1; cert hostname won't match RDS endpoint
  });

  try {
    await client.connect();
    console.log('OK: Connected to PostgreSQL');
    console.log('');
    await validate(client);
  } catch (err) {
    console.error('ERROR:', err.message);
  } finally {
    await client.end();
    server.close();
    console.log('');
    console.log('Tunnel closed.');
  }
})();
