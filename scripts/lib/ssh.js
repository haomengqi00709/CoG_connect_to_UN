// @author Nishitha Thatha Anil
/**
 * Shared SSH/rsync helpers for deploy scripts.
 *
 * Usage:
 *   const { makeSSH, ok, fail, info, step } = require('./lib/ssh');
 *   const { ssh, rsync, SSH_KEY, SSH_HOST, SSH_USER } = makeSSH(REPO_ROOT);
 */

const { spawnSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

// ── EC2 connection — loaded from backend/.env.remote ─────────────────────
const SSH_USER = 'ubuntu';

function loadEnvRemote(repoRoot) {
  const envPath = path.join(repoRoot, 'backend', '.env.remote');
  const vars = {};
  if (fs.existsSync(envPath)) {
    fs.readFileSync(envPath, 'utf8')
      .split('\n')
      .forEach((line) => {
        const m = line.match(/^([A-Z_][A-Z0-9_]*)=(.*)$/);
        if (m) vars[m[1]] = m[2].trim();
      });
  }
  return vars;
}

/** Resolve the SSH key: keys/cogs-ec2.pem in repo, fallback to ~/.ssh */
function resolveKey(repoRoot) {
  const inRepo = path.join(repoRoot, 'keys', 'cogs-ec2.pem');
  const inSsh = path.join(os.homedir(), '.ssh', 'cogs-ec2.pem');
  return fs.existsSync(inRepo) ? inRepo : inSsh;
}

/**
 * Build SSH + rsync helpers pre-configured for the CoGs EC2 instance.
 * Reads EC2_HOST from backend/.env.remote.
 * @param {string} repoRoot  absolute path to the repo root
 */
function makeSSH(repoRoot) {
  const env = loadEnvRemote(repoRoot);
  const SSH_HOST = env.EC2_HOST;
  if (!SSH_HOST) {
    console.error('ERROR: EC2_HOST not set in backend/.env.remote');
    console.error('       Copy backend/.env.remote.example → backend/.env.remote and fill in values.');
    process.exit(1);
  }
  const SSH_KEY = resolveKey(repoRoot);

  const ssh = (cmd, opts = {}) =>
    spawnSync(
      'ssh',
      ['-i', SSH_KEY, '-o', 'StrictHostKeyChecking=no', `${SSH_USER}@${SSH_HOST}`, cmd],
      { encoding: 'utf8', ...opts },
    );

  const rsync = (src, dest) =>
    spawnSync(
      'rsync',
      [
        '-az',
        '--delete',
        '-e',
        `ssh -i ${SSH_KEY} -o StrictHostKeyChecking=no`,
        '--exclude=.DS_Store',
        '--exclude=__MACOSX',
        src,
        `${SSH_USER}@${SSH_HOST}:${dest}`,
      ],
      { encoding: 'utf8' },
    );

  return { ssh, rsync, SSH_KEY, SSH_HOST, SSH_USER };
}

// ── Console helpers ───────────────────────────────────────────────────────
const ok = (msg) => console.log(`  ✅  ${msg}`);
const fail = (msg) => console.error(`  ❌  ${msg}`);
const info = (msg) => console.log(`  ℹ️   ${msg}`);
const step = (msg) => {
  console.log('');
  console.log(`── ${msg}`);
};

module.exports = { makeSSH, resolveKey, loadEnvRemote, SSH_USER, ok, fail, info, step };
