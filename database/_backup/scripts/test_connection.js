#!/usr/bin/env node

// @author Nishitha Thatha Anil

/**
 * DB Connection Test via SSH Tunnel
 * Usage: node test_connection.js
 * Requires: npm install tunnel-ssh pg dotenv
 */

require('dotenv').config();
const { createTunnel } = require('tunnel-ssh');
const { Client } = require('pg');
const fs = require('fs');

const SSH_HOST = process.env.SSH_HOST || '15.157.38.92';
const SSH_PORT = parseInt(process.env.SSH_PORT) || 22;
const SSH_USER = process.env.SSH_USER || 'ubuntu';
const SSH_KEY_PATH = process.env.SSH_KEY_PATH; // required

const DB_HOST = process.env.DB_HOST || 'localhost';
const DB_PORT = parseInt(process.env.DB_PORT) || 5432;
const DB_NAME = process.env.DB_NAME || 'cog_analytics';
const DB_USER = process.env.DB_USER || 'cog_db_admin';
const DB_PASSWORD = process.env.DB_PASSWORD;

// Validate required env vars
if (!SSH_KEY_PATH) {
  console.error('ERROR: SSH_KEY_PATH is required (path to your .pem file)');
  process.exit(1);
}
if (!DB_PASSWORD) {
  console.error('ERROR: DB_PASSWORD is required');
  process.exit(1);
}
if (!fs.existsSync(SSH_KEY_PATH)) {
  console.error(`ERROR: .pem file not found at: ${SSH_KEY_PATH}`);
  process.exit(1);
}

const LOCAL_TUNNEL_PORT = 15432; // local port to forward through

const sshOptions = {
  host: SSH_HOST,
  port: SSH_PORT,
  username: SSH_USER,
  privateKey: fs.readFileSync(SSH_KEY_PATH),
};

const forwardOptions = {
  srcAddr: '127.0.0.1',
  srcPort: LOCAL_TUNNEL_PORT,
  dstAddr: DB_HOST,  // RDS hostname - tunnel forwards to this from the SSH server
  dstPort: DB_PORT,
};

const tunnelOptions = {
  autoClose: true,
};

const serverOptions = {
  host: '127.0.0.1',
  port: LOCAL_TUNNEL_PORT,
};

console.log('--- SSH Tunnel DB Connection Test ---');
console.log(`SSH:  ${SSH_USER}@${SSH_HOST}:${SSH_PORT}`);
console.log(`DB:   ${DB_USER}@${DB_HOST}:${DB_PORT}/${DB_NAME}`);
console.log('');
console.log('Step 1: Opening SSH tunnel...');

(async () => {
  let server;
  try {
    [server] = await createTunnel(tunnelOptions, serverOptions, sshOptions, forwardOptions);
    console.log(`OK: Tunnel open on local port ${LOCAL_TUNNEL_PORT}`);
  } catch (err) {
    console.error('FAILED: Could not establish SSH tunnel');
    console.error(err.message);
    process.exit(1);
  }

  console.log('Step 2: Connecting to PostgreSQL...');
  console.log(`  host=127.0.0.1 port=${LOCAL_TUNNEL_PORT} db=${DB_NAME} user=${DB_USER}`);

  const client = new Client({
    host: '127.0.0.1',
    port: LOCAL_TUNNEL_PORT,
    database: DB_NAME,
    user: DB_USER,
    password: DB_PASSWORD,
    connectionTimeoutMillis: 10000,
    ssl: { rejectUnauthorized: false },
  });

  client.on('error', (err) => {
    console.error('  [pg client error]', err.message);
  });

  try {
    console.log('  Attempting client.connect()...');
    await client.connect();
    console.log('OK: Connected to PostgreSQL');

    console.log('Step 3: Running test query...');
    const res = await client.query('SELECT current_database(), current_user, version()');
    const row = res.rows[0];

    console.log('');
    console.log('=== Connection Successful ===');
    console.log(`  Database : ${row.current_database}`);
    console.log(`  User     : ${row.current_user}`);
    console.log(`  PG Ver   : ${row.version.split(' ').slice(0, 2).join(' ')}`);

    console.log('\nStep 4: Listing tables in public schema...');
    const tables = await client.query(
      `SELECT tablename FROM pg_tables WHERE schemaname = 'public' ORDER BY tablename`
    );

    if (tables.rows.length === 0) {
      console.log('  (no tables found in public schema)');
    } else {
      tables.rows.forEach(r => console.log(`  - ${r.tablename}`));
    }

  } catch (dbErr) {
    console.error('FAILED: PostgreSQL connection error');
    console.error(`  Code   : ${dbErr.code}`);
    console.error(`  Detail : ${dbErr.message}`);
  } finally {
    console.log('  Closing client and tunnel...');
    await client.end();
    server.close();
    console.log('\nDone. Tunnel closed.');
  }
})();
