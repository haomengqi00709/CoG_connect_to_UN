#!/usr/bin/env node
// @author Nishitha Thatha Anil
/**
 * SSH tunnel — forwards 127.0.0.1:15432 → AWS RDS via EC2 jump host.
 *
 * Usage (from repo root):
 *   node scripts/tunnel.js
 *
 * Keep this terminal open while developing against the remote DB.
 * Backend: use pnpm dev:remote (loads backend/.env.remote → port 15432)
 */

const { createTunnel } = require('tunnel-ssh');
const fs = require('fs');
const os = require('os');
const path = require('path');

// ── Load backend/.env.remote — all infra config lives there ──────────────
const REPO_ROOT = path.resolve(__dirname, '..');
const envRemotePath = path.join(REPO_ROOT, 'backend', '.env.remote');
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
  console.error('       Copy backend/.env.remote.example → backend/.env.remote and fill in values.');
  process.exit(1);
}

// ── Connection config ──────────────────────────────────────────────────────
const SSH_HOST = remoteEnvVars.EC2_HOST;
const SSH_PORT = 22;
const SSH_USER = 'ubuntu';

if (!SSH_HOST) {
  console.error('ERROR: EC2_HOST not set in backend/.env.remote');
  process.exit(1);
}

// Key resolution: repo-local keys/cogs-ec2.pem → ~/.ssh/cogs-ec2.pem
const KEY_IN_REPO = path.join(REPO_ROOT, 'keys', 'cogs-ec2.pem');
const KEY_IN_SSH = path.join(os.homedir(), '.ssh', 'cogs-ec2.pem');
const SSH_KEY = fs.existsSync(KEY_IN_REPO) ? KEY_IN_REPO : KEY_IN_SSH;

const RDS_HOST = remoteEnvVars.RDS_HOST;
const RDS_PORT = 5432;
const LOCAL_PORT = 15432;

if (!RDS_HOST) {
  console.error('ERROR: RDS_HOST not set in backend/.env.remote');
  process.exit(1);
}

// ── Validate key ──────────────────────────────────────────────────────────
if (!fs.existsSync(SSH_KEY)) {
  console.error('ERROR: SSH key not found. Place it at either:');
  console.error(`  ${KEY_IN_REPO}   ← preferred (gitignored)`);
  console.error(`  ${KEY_IN_SSH}    ← fallback`);
  process.exit(1);
}
console.log(`  Key:   ${SSH_KEY}`);

// ── Open tunnel ───────────────────────────────────────────────────────────
(async () => {
  console.log('\n🔐  CoGs SSH tunnel\n');
  console.log(`  Jump:  ${SSH_USER}@${SSH_HOST}`);
  console.log(`  RDS:   ${RDS_HOST}:${RDS_PORT}`);
  console.log(`  Local: 127.0.0.1:${LOCAL_PORT}\n`);

  let server;
  try {
    [server] = await createTunnel(
      { autoClose: false },
      { host: '127.0.0.1', port: LOCAL_PORT },
      {
        host: SSH_HOST,
        port: SSH_PORT,
        username: SSH_USER,
        privateKey: fs.readFileSync(SSH_KEY),
      },
      {
        srcAddr: '127.0.0.1',
        srcPort: LOCAL_PORT,
        dstAddr: RDS_HOST,
        dstPort: RDS_PORT,
      },
    );
  } catch (err) {
    console.error('FAILED to open tunnel:', err.message);
    process.exit(1);
  }

  console.log('✅  Tunnel open — keep this terminal running');
  console.log('    Press Ctrl+C to close.\n');
  console.log('    Connect string:');
  console.log(`    postgresql://${remoteEnvVars.DB_USER || '<DB_USER>'}:<pass>@127.0.0.1:${LOCAL_PORT}/${remoteEnvVars.DB_NAME || 'cog_analytics'}\n`);

  server.on('error', (err) => {
    console.error('Tunnel error:', err.message);
  });

  process.on('SIGINT', () => {
    console.log('\nClosing tunnel...');
    server.close();
    process.exit(0);
  });
  process.on('SIGTERM', () => {
    server.close();
    process.exit(0);
  });
})();
