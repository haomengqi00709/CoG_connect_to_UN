// @author Nishitha Thatha Anil
/**
 * Shared confirmation prompt for destructive scripts.
 *
 * Usage:
 *   const { confirm } = require('./lib/confirm');
 *
 *   await confirm({
 *     title:  'Deploy Backend → EC2',
 *     danger: 'This will overwrite the running production backend.',
 *     items: [
 *       'Build TypeScript → dist/',
 *       'rsync dist/, prisma/, package.json to ubuntu@15.157.38.92',
 *       'pnpm install --prod on server',
 *       'PM2 restart',
 *       'Health check on :3000',
 *     ],
 *   });
 *
 * Skips the prompt (auto-confirms) when:
 *   --yes or -y is in process.argv  ← for CI / GitHub Actions
 */

const readline = require('readline');

// ANSI colours — degrade gracefully if the terminal doesn't support them
const RED = '\x1b[31m';
const YELLOW = '\x1b[33m';
const CYAN = '\x1b[36m';
const BOLD = '\x1b[1m';
const DIM = '\x1b[2m';
const RESET = '\x1b[0m';

const AUTO_YES = process.argv.includes('--yes') || process.argv.includes('-y');

/**
 * Show a summary box then ask "Proceed? (y/N)".
 * Resolves if the user confirms, exits the process if they decline.
 *
 * @param {object} options
 * @param {string}   options.title   — operation name shown in the header
 * @param {string[]} options.items   — bullet points describing what will happen
 * @param {string}  [options.danger] — optional warning line shown in yellow
 */
async function confirm({ title, items = [], danger }) {
  // ── Print summary ────────────────────────────────────────────────────
  console.log('');
  console.log(`${BOLD}${CYAN}┌─ ${title} ${'─'.repeat(Math.max(0, 50 - title.length))}┐${RESET}`);
  console.log('');

  if (danger) {
    console.log(`  ${YELLOW}⚠️  ${danger}${RESET}`);
    console.log('');
  }

  console.log(`${DIM}  What will happen:${RESET}`);
  for (const item of items) {
    console.log(`    ${DIM}•${RESET} ${item}`);
  }

  console.log('');

  // ── Auto-confirm in CI ────────────────────────────────────────────────
  if (AUTO_YES) {
    console.log(`  ${DIM}(--yes flag detected — skipping prompt)${RESET}`);
    console.log('');
    return;
  }

  // ── Interactive prompt ────────────────────────────────────────────────
  const answer = await ask(`  ${BOLD}Proceed?${RESET} ${DIM}(y/N)${RESET}  `);
  console.log('');

  if (!answer.trim().toLowerCase().startsWith('y')) {
    console.log(`  Aborted.\n`);
    process.exit(0);
  }
}

/** Read a single line from stdin. */
function ask(prompt) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    rl.question(prompt, (answer) => {
      rl.close();
      resolve(answer);
    });
  });
}

module.exports = { confirm, AUTO_YES };
