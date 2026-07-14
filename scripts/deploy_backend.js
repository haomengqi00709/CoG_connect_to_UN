#!/usr/bin/env node
// @author Nishitha Thatha Anil

/**
 * Deploy backend to EC2 — TypeScript + Prisma + ESM stack.
 *
 * Usage:
 *   pnpm deploy:backend          interactive (shows summary + confirmation)
 *   pnpm deploy:backend --yes    skip confirmation (CI / GitHub Actions)
 *   pnpm deploy:backend:dry      validate only, no changes
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const { confirm } = require('./lib/confirm');
const { makeSSH, ok, fail, info, step } = require('./lib/ssh');

// ── Paths ──────────────────────────────────────────────────────────────────
const REPO_ROOT = path.resolve(__dirname, '..');
const LOCAL_BACKEND = path.resolve(REPO_ROOT, 'backend');
const LOCKFILE = path.join(REPO_ROOT, 'pnpm-lock.yaml');

const { ssh, rsync, SSH_KEY, SSH_HOST, SSH_USER } = makeSSH(REPO_ROOT);

// ── Config ─────────────────────────────────────────────────────────────────
const REMOTE_DIR = '/var/www/sdg-analytics-api';
const PM2_NAME = 'sdg-api'; // matches ecosystem.config.cjs app name
const DRY_RUN = process.argv.includes('--dry-run');

const DEPLOY_ITEMS = ['dist/', 'prisma/', 'package.json', 'ecosystem.config.cjs'];

// ── Read credentials from backend/.env.remote ──────────────────────────────
const envRemote = path.join(LOCAL_BACKEND, '.env.remote');
if (!fs.existsSync(envRemote)) {
  console.error(`ERROR: backend/.env.remote not found at ${envRemote}`);
  process.exit(1);
}
const envVars = {};
fs.readFileSync(envRemote, 'utf8')
  .split('\n')
  .forEach((line) => {
    const m = line.match(/^([A-Z_][A-Z0-9_]*)=(.*)$/);
    if (m) envVars[m[1]] = m[2].trim();
  });

const RDS_HOST = envVars.RDS_HOST;
if (!RDS_HOST) {
  console.error('ERROR: RDS_HOST not set in backend/.env.remote');
  process.exit(1);
}
const RDS_PORT = envVars.RDS_PORT || '5432';
const DB_NAME = envVars.DB_NAME || 'cog_analytics';
const DB_USER = envVars.DB_USER || 'cog_db_admin';
const DB_PASS = envVars.DB_PASSWORD || '';

const PROD_ENV = [
  'PORT=3000',
  'NODE_ENV=production',
  '',
  `DATABASE_URL=postgresql://${DB_USER}:${DB_PASS}@${RDS_HOST}:${RDS_PORT}/${DB_NAME}?sslmode=no-verify`,
  `DB_HOST=${RDS_HOST}`,
  `DB_PORT=${RDS_PORT}`,
  `DB_NAME=${DB_NAME}`,
  `DB_USER=${DB_USER}`,
  `DB_PASSWORD=${DB_PASS}`,
  '',
  `JWT_SECRET=${envVars.JWT_SECRET || ''}`,
  `JWT_EXPIRES_IN=${envVars.JWT_EXPIRES_IN || '15m'}`,
  `JWT_REFRESH_SECRET=${envVars.JWT_REFRESH_SECRET || ''}`,
  `JWT_REFRESH_EXPIRES_IN=${envVars.JWT_REFRESH_EXPIRES_IN || '7d'}`,
  '',
  `GOOGLE_CLIENT_ID=${envVars.GOOGLE_CLIENT_ID || ''}`,
  '',
  `ADMIN_KEY=${envVars.ADMIN_KEY || ''}`,
  '',
  `CORS_ORIGINS=http://${SSH_HOST},http://${SSH_HOST}:3000`,
  `ALLOWED_ORIGINS=http://${SSH_HOST},http://${SSH_HOST}:3000`,
  '',
  // AI indicator classifier — Kimi (Moonshot), OpenAI-compatible.
  `LLM_API_KEY=${envVars.LLM_API_KEY || ''}`,
  `LLM_BASE_URL=${envVars.LLM_BASE_URL || 'https://api.moonshot.ai/v1'}`,
  `LLM_MODEL=${envVars.LLM_MODEL || 'kimi-k2.5'}`,
  '',
  'LOG_LEVEL=info',
  'LOG_QUERIES=false',
  'API_VERSION=v1',
].join('\n');

// ── Main ────────────────────────────────────────────────────────────────────
(async () => {
  console.log('\n🚀  CoGs Backend Deploy\n');
  console.log(`  Key    : ${SSH_KEY}`);
  console.log(`  Target : ${SSH_USER}@${SSH_HOST}:${REMOTE_DIR}`);
  console.log(`  PM2    : ${PM2_NAME}`);
  if (DRY_RUN) console.log('\n  *** DRY RUN — no changes will be made ***');

  // ── Pre-flight checks ────────────────────────────────────────────────
  let hasError = false;
  step('Step 1: Local checks');

  if (!fs.existsSync(SSH_KEY)) {
    fail(`SSH key not found: ${SSH_KEY}`);
    hasError = true;
  } else ok(`SSH key: ${SSH_KEY}`);

  for (const item of DEPLOY_ITEMS.filter((i) => i !== 'dist/')) {
    const full = path.join(LOCAL_BACKEND, item.replace(/\/$/, ''));
    if (fs.existsSync(full)) ok(item);
    else {
      fail(`Missing: ${item}`);
      hasError = true;
    }
  }
  if (fs.existsSync(LOCKFILE))
    ok('pnpm-lock.yaml (repo root — not deployed, server resolves deps independently)');
  // Note: root lockfile is NOT copied to server — it covers all workspace packages
  // and would cause ERR_PNPM_OUTDATED_LOCKFILE on the standalone backend install.

  if (hasError) {
    console.log('\n❌  Fix the issues above before deploying.\n');
    process.exit(1);
  }

  // ── Build TypeScript (always — catches TS errors in both dry and real) ──
  step('Step 2: Building TypeScript');
  try {
    execSync('pnpm --filter sdg-dashboard-backend build', { cwd: REPO_ROOT, stdio: 'inherit' });
    const distDir = path.join(LOCAL_BACKEND, 'dist');
    ok(`TypeScript compiled → dist/ (${fs.readdirSync(distDir).length} files)`);
  } catch {
    fail('TypeScript build failed — fix errors before deploying');
    process.exit(1);
  }

  // ── SSH connectivity ─────────────────────────────────────────────────
  step('Step 3: SSH connectivity');
  const ping = ssh(
    'echo SSH_OK && node --version && which pnpm && pm2 --version 2>/dev/null || echo "pm2:missing"',
  );
  if (ping.status !== 0) {
    fail(`SSH failed: ${ping.stderr}`);
    hasError = true;
  } else {
    const lines = ping.stdout.trim().split('\n');
    ok('SSH connection established');
    ok(`Node.js: ${lines[1] || 'unknown'}`);
    info(`pnpm: ${lines[2]?.includes('/') ? 'installed' : 'will install'}`);
    info(`PM2: ${lines[3]?.includes('missing') ? 'not running yet' : lines[3]}`);
  }

  step('Step 4: Remote server state');
  const remote = ssh(`
    echo "DIR:$([ -d ${REMOTE_DIR} ] && echo exists || echo missing)";
    echo "DISK:$(df -h / | tail -1 | awk '{print $4}') free";
    echo "MEM:$(free -h | awk '/^Mem:/{print $7}') available";
    echo "PM2:$(pm2 list 2>/dev/null | grep ${PM2_NAME} | head -1 || echo not_running)"
  `);
  if (remote.status === 0) {
    remote.stdout
      .trim()
      .split('\n')
      .forEach((line) => {
        if (line.startsWith('DIR:')) info(`Remote dir: ${line.slice(4)}`);
        if (line.startsWith('DISK:')) info(`Disk free: ${line.slice(5)}`);
        if (line.startsWith('MEM:')) info(`Mem free: ${line.slice(4)}`);
        if (line.startsWith('PM2:'))
          info(
            `PM2: ${line.slice(4).includes('not_running') ? 'not running (will start)' : 'running (will restart)'}`,
          );
      });
  }

  if (hasError) {
    console.log('\n❌  Fix the issues above before deploying.\n');
    process.exit(1);
  }

  if (DRY_RUN) {
    console.log('\n✅  Dry run complete — build succeeded, SSH verified, ready to deploy.');
    console.log('    Run without --dry-run to deploy.\n');
    return;
  }

  // ── Confirmation prompt ──────────────────────────────────────────────
  await confirm({
    title: 'Deploy Backend → EC2',
    danger: `This will overwrite the running backend on ${SSH_HOST}.`,
    items: [
      'Build TypeScript → dist/',
      `rsync dist/, prisma/, package.json, ecosystem.config.cjs → ${REMOTE_DIR}`,
      'Write .env on server (direct RDS connection)',
      'pnpm install --prod (gets correct Linux Prisma engines)',
      'prisma generate on server',
      `PM2 restart via ecosystem.config.cjs`,
      'Health check on :3000',
    ],
  });

  // ── Prepare remote dir ───────────────────────────────────────────────
  step('Step 5: Preparing remote directory');
  const mkdir = ssh(`sudo mkdir -p ${REMOTE_DIR} && sudo chown ubuntu:ubuntu ${REMOTE_DIR}`);
  if (mkdir.status !== 0) {
    fail(`mkdir failed: ${mkdir.stderr}`);
    process.exit(1);
  }
  ok(`${REMOTE_DIR} ready`);

  // ── rsync files ──────────────────────────────────────────────────────
  step('Step 6: Copying files');

  // Deploy a cleaned package.json: strip workspace:* deps (e.g. @sdg/types)
  // since pnpm can't resolve them outside the monorepo. The compiled dist/
  // already has all types baked in — workspace packages are compile-time only.
  const pkgSrc = path.join(LOCAL_BACKEND, 'package.json');
  const pkg = JSON.parse(fs.readFileSync(pkgSrc, 'utf8'));
  const isWorkspace = (v) => typeof v === 'string' && v.startsWith('workspace:');
  for (const section of ['dependencies', 'devDependencies', 'peerDependencies']) {
    if (pkg[section]) {
      for (const [name, ver] of Object.entries(pkg[section])) {
        if (isWorkspace(ver)) {
          delete pkg[section][name];
          info(`Stripped workspace dep: ${name}`);
        }
      }
    }
  }
  const tmpPkg = `/tmp/sdg_backend_pkg_${Date.now()}.json`;
  fs.writeFileSync(tmpPkg, JSON.stringify(pkg, null, 2));
  const { spawnSync: spawnSyncPkg } = require('child_process');
  const scpPkg = spawnSyncPkg(
    'scp',
    [
      '-i',
      SSH_KEY,
      '-o',
      'StrictHostKeyChecking=no',
      tmpPkg,
      `${SSH_USER}@${SSH_HOST}:${REMOTE_DIR}/package.json`,
    ],
    { encoding: 'utf8' },
  );
  fs.unlinkSync(tmpPkg);
  if (scpPkg.status !== 0) {
    fail(`Failed copying package.json: ${scpPkg.stderr}`);
    process.exit(1);
  }
  ok('Synced package.json (workspace:* deps stripped)');

  for (const item of DEPLOY_ITEMS.filter((i) => i !== 'package.json')) {
    const src = path.join(LOCAL_BACKEND, item.replace(/\/$/, ''));
    const srcArg = item.endsWith('/') ? `${src}/` : src;
    const destArg = item.endsWith('/') ? `${REMOTE_DIR}/${item.slice(0, -1)}` : REMOTE_DIR;
    const result = rsync(srcArg, destArg);
    if (result.status !== 0) {
      fail(`Failed copying ${item}: ${result.stderr}`);
      process.exit(1);
    }
    ok(`Synced ${item}`);
  }

  // ── Write .env ───────────────────────────────────────────────────────
  step('Step 7: Writing .env on server');
  const tmpEnv = `/tmp/sdg_backend_${Date.now()}.env`;
  fs.writeFileSync(tmpEnv, PROD_ENV, 'utf8');
  const { spawnSync } = require('child_process');
  const scpEnv = spawnSync(
    'scp',
    [
      '-i',
      SSH_KEY,
      '-o',
      'StrictHostKeyChecking=no',
      tmpEnv,
      `${SSH_USER}@${SSH_HOST}:${REMOTE_DIR}/.env`,
    ],
    { encoding: 'utf8' },
  );
  fs.unlinkSync(tmpEnv);
  if (scpEnv.status !== 0) {
    fail(`Write .env failed: ${scpEnv.stderr}`);
    process.exit(1);
  }
  ok('.env written (direct RDS connection)');

  // ── Install + prisma generate ────────────────────────────────────────
  step('Step 8: Installing dependencies on server');
  const install = ssh(
    `
    set -e
    if ! command -v pnpm &> /dev/null; then
      echo "Installing pnpm..."
      npm install -g pnpm@10.24.0 --registry https://registry.npmjs.org
    fi
    cd ${REMOTE_DIR}
    pnpm install --prod --registry https://registry.npmjs.org
    pnpm exec prisma generate
  `,
    { stdio: 'inherit' },
  );
  if (install.status !== 0) {
    fail('Install failed');
    process.exit(1);
  }
  ok('Dependencies installed and Prisma client generated');

  // ── PM2 ──────────────────────────────────────────────────────────────
  step('Step 9: Starting with PM2');
  const pm2 = ssh(`
    cd ${REMOTE_DIR}
    # Always delete + re-start to ensure the new script path (dist/server.js)
    # is used. pm2 restart keeps the OLD script path from the previous start.
    pm2 delete ${PM2_NAME} 2>/dev/null || true
    pm2 start ecosystem.config.cjs --env production
    pm2 save
  `);
  if (pm2.status !== 0) {
    fail(`PM2 failed: ${pm2.stderr}`);
    process.exit(1);
  }
  ok(`PM2 process "${PM2_NAME}" started`);

  // ── Health check ─────────────────────────────────────────────────────
  step('Step 10: Health check');
  await new Promise((r) => setTimeout(r, 4000));
  const health = ssh(`curl -sf http://localhost:3000/health`);
  if (health.status === 0) {
    ok(`Health check passed: ${health.stdout.trim()}`);
  } else {
    fail('Health check failed');
    fail(
      `Check logs: ssh -i ${SSH_KEY} ${SSH_USER}@${SSH_HOST} "pm2 logs ${PM2_NAME} --lines 30 --nostream"`,
    );
    process.exit(1);
  }

  console.log('\n✅  Backend deployed!\n');
  console.log(`  API:      http://${SSH_HOST}:3000`);
  console.log(`  PM2 logs: ssh -i ${SSH_KEY} ${SSH_USER}@${SSH_HOST} "pm2 logs ${PM2_NAME}"`);
  console.log('');
})();
