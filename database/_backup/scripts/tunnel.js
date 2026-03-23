#!/usr/bin/env node

// @author Nishitha Thatha Anil

/**
 * Keeps SSH tunnel open for local development.
 * Forwards 127.0.0.1:15432 → RDS via EC2 jump host.
 *
 * Usage: node scripts/tunnel.js
 * Keep this running in a separate terminal while developing.
 */

require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });
const { createTunnel } = require('tunnel-ssh');
const fs = require('fs');

const SSH_HOST    = process.env.SSH_HOST || '15.157.38.92';
const SSH_PORT    = parseInt(process.env.SSH_PORT) || 22;
const SSH_USER    = process.env.SSH_USER || 'ubuntu';
const SSH_KEY_PATH = process.env.SSH_KEY_PATH
  ? require('path').resolve(__dirname, '..', process.env.SSH_KEY_PATH)
  : null;
const DB_HOST     = process.env.DB_HOST;
const DB_PORT     = parseInt(process.env.DB_PORT) || 5432;
const LOCAL_PORT  = 15432;

if (!SSH_KEY_PATH || !fs.existsSync(SSH_KEY_PATH)) {
  console.error(`ERROR: .pem file not found at: ${SSH_KEY_PATH}`);
  process.exit(1);
}

(async () => {
  console.log('Opening SSH tunnel for local development...');
  console.log(`  ${SSH_USER}@${SSH_HOST} → ${DB_HOST}:${DB_PORT}`);
  console.log(`  Local port: 127.0.0.1:${LOCAL_PORT}`);
  console.log('');

  let server;
  try {
    [server] = await createTunnel(
      { autoClose: false },
      { host: '127.0.0.1', port: LOCAL_PORT },
      { host: SSH_HOST, port: SSH_PORT, username: SSH_USER, privateKey: fs.readFileSync(SSH_KEY_PATH) },
      { srcAddr: '127.0.0.1', srcPort: LOCAL_PORT, dstAddr: DB_HOST, dstPort: DB_PORT }
    );
  } catch (err) {
    console.error('FAILED:', err.message);
    process.exit(1);
  }

  console.log('Tunnel is open. Keep this terminal running.');
  console.log('Press Ctrl+C to close.');
  console.log('');
  console.log('Backend can now connect to:');
  console.log(`  postgresql://<user>:<pass>@127.0.0.1:${LOCAL_PORT}/<db>`);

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
