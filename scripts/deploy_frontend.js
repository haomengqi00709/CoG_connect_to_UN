#!/usr/bin/env node
// @author Nishitha Thatha Anil

/**
 * Deploy frontend to EC2 — Vite build → nginx.
 *
 * Usage:
 *   pnpm deploy:frontend          interactive (shows summary + confirmation)
 *   pnpm deploy:frontend --yes    skip confirmation (CI / GitHub Actions)
 *   pnpm deploy:frontend:dry      validate only, no changes
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const { confirm } = require('./lib/confirm');
const { makeSSH, ok, fail, info, step } = require('./lib/ssh');

// ── Paths ──────────────────────────────────────────────────────────────────
const REPO_ROOT = path.resolve(__dirname, '..');
const LOCAL_BUILD = path.join(REPO_ROOT, 'frontend', 'build');
const LOCAL_FRONTEND = path.join(REPO_ROOT, 'frontend');

const { ssh, rsync, SSH_KEY, SSH_HOST, SSH_USER } = makeSSH(REPO_ROOT);

// ── Config ─────────────────────────────────────────────────────────────────
const REMOTE_DIR = '/var/www/sdg-analytics-frontend'; // nginx: root /var/www/sdg-analytics-frontend (sdg-analytics site)
const DRY_RUN = process.argv.includes('--dry-run');

// nginx proxies /api → :3000 — frontend uses same-origin /api, no port needed
const VITE_API_URL = `http://${SSH_HOST}/api`;
const VITE_API_BASE = `http://${SSH_HOST}`; // needed by ApiDocs.jsx iframe src

// ── Main ────────────────────────────────────────────────────────────────────
(async () => {
  console.log('\n🌐  CoGs Frontend Deploy\n');
  console.log(`  Key          : ${SSH_KEY}`);
  console.log(`  Target       : ${SSH_USER}@${SSH_HOST}:${REMOTE_DIR}`);
  console.log(`  API URL      : ${VITE_API_URL}`);
  if (DRY_RUN) console.log('\n  *** DRY RUN — no changes will be made ***');

  // ── Pre-flight checks ────────────────────────────────────────────────
  let hasError = false;
  step('Step 1: Local checks');

  if (!fs.existsSync(SSH_KEY)) {
    fail(`SSH key not found: ${SSH_KEY}`);
    hasError = true;
  } else ok(`SSH key: ${SSH_KEY}`);

  if (!fs.existsSync(path.join(LOCAL_FRONTEND, 'package.json'))) {
    fail('frontend/package.json not found');
    hasError = true;
  } else ok('frontend/package.json found');

  if (hasError) {
    console.log('\n❌  Fix the issues above.\n');
    process.exit(1);
  }

  // ── Build Vite (always — catches build errors in both dry and real) ────
  step('Step 2: Building frontend');
  try {
    execSync('pnpm --filter frontend build', {
      cwd: REPO_ROOT,
      stdio: 'inherit',
      env: { ...process.env, VITE_API_URL, VITE_API_BASE },
    });
    const buildDir = path.join(REPO_ROOT, 'frontend', 'build');
    ok(`Vite build complete → frontend/build/ (${fs.readdirSync(buildDir).length} items)`);
  } catch {
    fail('Vite build failed — fix errors before deploying');
    process.exit(1);
  }

  step('Step 3: SSH connectivity');
  const ping = ssh('echo SSH_OK && nginx -v 2>&1 | head -1');
  if (ping.status !== 0) {
    fail(`SSH failed: ${ping.stderr}`);
    hasError = true;
  } else {
    ok('SSH connection established');
    info(`nginx: ${ping.stdout.trim().split('\n')[1] || 'installed'}`);
  }

  step('Step 4: Remote nginx state');
  const remote = ssh(`
    echo "DIR:$([ -d ${REMOTE_DIR} ] && echo exists || echo missing)";
    echo "NGINX:$(systemctl is-active nginx)";
    echo "DISK:$(df -h /var | tail -1 | awk '{print $4}') free"
  `);
  if (remote.status === 0) {
    remote.stdout
      .trim()
      .split('\n')
      .forEach((line) => {
        if (line.startsWith('DIR:')) info(`Remote dir: ${line.slice(4)}`);
        if (line.startsWith('NGINX:')) info(`nginx: ${line.slice(6)}`);
        if (line.startsWith('DISK:')) info(`Disk free: ${line.slice(5)}`);
      });
  }

  if (hasError) {
    console.log('\n❌  Fix the issues above.\n');
    process.exit(1);
  }

  if (DRY_RUN) {
    console.log('\n✅  Dry run complete — build succeeded, SSH + nginx verified, ready to deploy.');
    console.log('    Run without --dry-run to deploy.\n');
    return;
  }

  // ── Confirmation prompt ──────────────────────────────────────────────
  await confirm({
    title: 'Deploy Frontend → EC2',
    danger: `This will replace the live frontend on ${SSH_HOST}.`,
    items: [
      `Build already done ✅`,
      `rsync frontend/build/ → ${REMOTE_DIR} on EC2`,
      'sudo nginx -t && systemctl reload nginx',
      'HTTP 200 smoke test',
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

  // ── rsync build/ ─────────────────────────────────────────────────────
  step('Step 6: Copying build to EC2');
  const syncResult = rsync(`${LOCAL_BUILD}/`, REMOTE_DIR);
  if (syncResult.status !== 0) {
    fail(`rsync failed: ${syncResult.stderr}`);
    process.exit(1);
  }
  ok(`Synced ${fs.readdirSync(LOCAL_BUILD).length} items → ${REMOTE_DIR}`);

  // ── Reload nginx ─────────────────────────────────────────────────────
  step('Step 7: Reloading nginx');
  const reload = ssh('sudo nginx -t && sudo systemctl reload nginx');
  if (reload.status !== 0) {
    fail(`nginx reload failed: ${reload.stderr}`);
    process.exit(1);
  }
  ok('nginx reloaded');

  // ── Smoke test ───────────────────────────────────────────────────────
  step('Step 8: Smoke test');
  await new Promise((r) => setTimeout(r, 1000));
  const smoke = ssh(`curl -sf -o /dev/null -w "%{http_code}" http://localhost/`);
  if (smoke.status === 0 && smoke.stdout.trim() === '200') {
    ok('HTTP 200 — frontend is live');
  } else {
    info(`HTTP ${smoke.stdout.trim() || 'unknown'} — check nginx config if unexpected`);
  }

  console.log('\n✅  Frontend deployed!\n');
  console.log(`  URL: http://${SSH_HOST}\n`);
})();
