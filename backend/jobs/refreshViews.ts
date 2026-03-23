/**
 * Materialized View Refresh Job
 *
 * Invoked by PM2 cron apps in ecosystem.config.cjs.
 * Accepts --type=summary (fast, every 10 min) or --type=analytics (heavy, every 6h).
 *
 * Usage:
 *   node dist/jobs/refreshViews.js --type=summary
 *   node dist/jobs/refreshViews.js --type=analytics
 */
import 'dotenv/config';
import { prisma } from '../config/prisma.js';

const VIEWS: Record<string, string[]> = {
  summary: ['vw_sdg_summary', 'vw_user_leaderboard'],
  analytics: ['mv_cohort_retention', 'mv_rfm_users'],
};

async function main() {
  const typeArg = process.argv.find((a) => a.startsWith('--type='));
  const type = typeArg?.split('=')[1] ?? 'summary';

  const views = VIEWS[type];
  if (!views) {
    console.error(`Unknown refresh type: "${type}". Use summary or analytics.`);
    process.exit(1);
  }

  console.log(`[${new Date().toISOString()}] Refreshing ${type} views:`, views.join(', '));

  for (const view of views) {
    const start = Date.now();
    await prisma.$executeRawUnsafe(`REFRESH MATERIALIZED VIEW CONCURRENTLY ${view}`);
    console.log(`  ✔ ${view} refreshed in ${Date.now() - start}ms`);
  }

  console.log(`[${new Date().toISOString()}] Done.`);
}

main()
  .catch((err) => {
    console.error('Refresh job failed:', err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
