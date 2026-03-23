#!/usr/bin/env node
// @author Nishitha Thatha Anil

const BOLD = '\x1b[1m';
const CYAN = '\x1b[36m';
const GREEN = '\x1b[32m';
const DIM = '\x1b[2m';
const RESET = '\x1b[0m';

const section = (title) => console.log(`\n${BOLD}${CYAN}  ${title}${RESET}`);

const cmd = (name, desc, note = '') =>
  console.log(
    `  ${GREEN}${name.padEnd(32)}${RESET}${DIM}${desc}${RESET}` +
      (note ? `  ${DIM}← ${note}${RESET}` : ''),
  );

console.log(`\n${BOLD}  CoGs SDG Dashboard — available commands${RESET}`);
console.log(`  ${DIM}Run from the repo root with pnpm <command>${RESET}`);

// ── Dev ───────────────────────────────────────────────────────────────────
section('DEV');
cmd('start', 'Start backend + frontend against local DB');
cmd('start:remote', 'Start backend + frontend against remote RDS (tunnel required)');
cmd('backend', 'Start backend only (local DB)');
cmd('frontend', 'Start frontend only');
cmd('build', 'Compile TypeScript backend + build Vite frontend');
cmd('typecheck', 'TypeScript type-check (backend)');
cmd('dev:docker', 'Start local PostgreSQL + MinIO via Docker Compose');

// ── Tunnel ────────────────────────────────────────────────────────────────
section('TUNNEL  (keep open in a separate terminal)');
cmd('tunnel', 'Open SSH tunnel  127.0.0.1:15432 → RDS via EC2');

// ── Local DB ──────────────────────────────────────────────────────────────
section('LOCAL DATABASE');
cmd('db:local:reset', 'Drop + recreate + schema + seed + mock  (asks confirmation)');
cmd('db:local', 'Schema + seed + mock without resetting   (asks confirmation)');
cmd('db:local:seed', 'Foundation seed only (SDGs, Targets, Badges, Layouts)');
cmd('db:local:mock', 'Mock data only (users, challenges, posts, social, research)');
cmd('db:mock', 'Re-run mock seed (no reset, no confirmation)');
cmd('db:reset', 'Wipe @example.com rows and re-run mock (--reset flag)');

// ── Remote DB ─────────────────────────────────────────────────────────────
section('REMOTE DATABASE  (opens tunnel automatically)');
cmd(
  'db:remote:reset',
  'Drop + recreate + full setup on RDS     (asks confirmation)',
  'destructive',
);
cmd('db:remote', 'Full setup without dropping DB           (asks confirmation)');
cmd('db:remote:schema', 'prisma db push + apply.sql only');
cmd('db:remote:seed', 'Foundation seed only');
cmd('db:remote:mock', 'Mock data only');
cmd('db:remote:dry', 'Test tunnel + DB connection — no changes');

// ── Deploy ────────────────────────────────────────────────────────────────
section('DEPLOY  (no tunnel needed — SSH directly to EC2)');
cmd('deploy:all', 'Deploy backend then frontend in sequence');
cmd('deploy:all:dry', 'Validate both (build + SSH) — no changes');
cmd('deploy:backend', 'Build TS → rsync → pnpm install → PM2 restart (asks confirmation)');
cmd('deploy:backend:dry', 'Build TS + validate SSH, files, PM2 — no changes');
cmd('deploy:frontend', 'Build Vite → rsync → nginx reload (asks confirmation)');
cmd('deploy:frontend:dry', 'Build Vite + validate SSH + nginx — no changes');

// ── Code quality ──────────────────────────────────────────────────────────
section('CODE QUALITY');
cmd('lint', 'ESLint all packages');
cmd('format', 'Prettier all packages');
cmd('lp', 'ESLint fix + Prettier + typecheck (lint polish)');

// ── CI/CD ─────────────────────────────────────────────────────────────────
section('CI/CD');
console.log(`\n  ${DIM}Auto-deploy via GitHub Actions is disabled by default.${RESET}`);
console.log(`  ${DIM}See DEPLOYMENT.md to enable it.${RESET}`);

// ── Tips ──────────────────────────────────────────────────────────────────
section('TIPS');
console.log(`  ${DIM}Add --yes to skip confirmation on destructive commands:${RESET}`);
console.log(`  ${GREEN}  pnpm db:remote:reset --yes${RESET}`);
console.log(`  ${GREEN}  pnpm deploy:backend --yes${RESET}`);
console.log(`\n  ${DIM}See DEPLOYMENT.md for full setup guide.${RESET}\n`);
