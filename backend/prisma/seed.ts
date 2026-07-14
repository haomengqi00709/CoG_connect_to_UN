/**
 * Prisma foundation seed
 * Run once on a fresh database before the mock script.
 *
 * Creates:
 *   1. SDGs (17 rows)
 *   2. Targets (169 rows, one per UN SDG target)
 *   2b. Indicators (full UN indicator inventory, from data/indicators.ts)
 *   3. AppConfigs (feature flags + navigation)
 *   4. Badges (12 badge definitions)
 *   5. PageLayouts (home, daily-quests — server-driven UI base layouts)
 *
 * Usage:
 *   npx prisma db seed          — via Prisma's seed hook
 *   npx tsx prisma/seed.ts      — direct
 *
 * Idempotent — safe to re-run. Uses upsert for every record.
 */

import { PrismaClient } from '@prisma/client';
import { SDGS } from './data/sdgs.js';
import { TARGETS } from './data/targets.js';
import { INDICATORS } from './data/indicators.js';
import { BADGES } from './data/badges.js';

const prisma = new PrismaClient();

// ── App configs ───────────────────────────────────────────────────────────────

const APP_CONFIGS = [
  {
    key: 'feature_flags',
    description: 'Runtime feature toggles — no redeploy required.',
    value: {
      gre_enabled: true, // Guardian Research Engine feed
      glg_enabled: true, // Lesson Generator (AI-produced lessons)
      blockchain_enabled: false, // Polygon proof anchoring (off until mainnet ready)
      expert_submissions: true, // Expert paper upload portal
      research_feed: true, // "Latest Science by SDG" feed
      sdg_subscriptions: true, // per-user SDG notification opt-in
      challenge_teams: false, // team challenge mode (beta)
      admin_reversal: true, // admin can undo a completed challenge
    },
  },
  {
    key: 'main_navigation',
    description: 'Top-level nav items served to the frontend.',
    value: [
      { id: 'home', label: 'Home', path: '/', icon: 'home' },
      { id: 'challenges', label: 'Challenges', path: '/challenges', icon: 'trophy' },
      { id: 'feed', label: 'Community', path: '/feed', icon: 'users' },
      { id: 'learn', label: 'Learn', path: '/learn', icon: 'book-open' },
      { id: 'leaderboard', label: 'Leaderboard', path: '/leaderboard', icon: 'bar-chart-2' },
      { id: 'sdgs', label: 'SDGs', path: '/sdg-explorer', icon: 'globe' },
    ],
  },
  {
    key: 'cache_config',
    description: 'TTL overrides for API-level HTTP caching.',
    value: {
      sdg_list: 3600, // SDG list — static, 1 hour
      challenge_list: 300, // challenge list — 5 min
      leaderboard: 300, // leaderboard — 5 min
      user_feed: 60, // feed — 1 min
      user_profile: 120, // individual profile — 2 min
      research_feed: 600, // research articles — 10 min
    },
  },
  {
    key: 'onboarding',
    description: 'SDG quiz + onboarding flow configuration.',
    value: {
      quiz_questions: 5,
      max_assigned_sdgs: 5,
      show_welcome_modal: true,
      skip_allowed: true,
    },
  },
];

// ── Main ──────────────────────────────────────────────────────────────────────

const PAGE_LAYOUTS = [
  {
    slug: 'home',
    name: 'Home Dashboard',
    isActive: true,
    version: 1,
    structure: {
      version: '1.0',
      pageId: 'home',
      pageName: 'Dashboard Home',
      mainModules: [
        { id: 'hero-1', type: 'hero', visible: true },
        { id: 'streak-1', type: 'daily-streak', visible: true },
        {
          id: 'quest-1',
          type: 'daily-quest',
          mode: 'widget',
          visible: true,
          props: { limit: 5, showViewAll: true },
        },
        { id: 'actions-1', type: 'action-cards', visible: true },
      ],
      metadata: { source: 'database' },
    },
  },
  {
    slug: 'daily-quests',
    name: 'Daily Quests Page',
    isActive: true,
    version: 1,
    structure: {
      version: '1.0',
      pageId: 'daily-quests',
      pageName: 'Daily Quests',
      mainModules: [
        {
          id: 'quest-main',
          type: 'daily-quest',
          mode: 'page',
          visible: true,
          props: { limit: 50, showViewAll: false },
        },
      ],
      metadata: { source: 'database' },
    },
  },
];

async function main() {
  console.log('\n🌱 Prisma foundation seed\n');

  // ── 1. SDGs ──────────────────────────────────────────────────────────────
  console.log('🎯  Seeding SDGs (17)...');
  const sdgMap = new Map<number, string>(); // sdgNumber → cuid id

  for (const sdg of SDGS) {
    const record = await prisma.sDG.upsert({
      where: { sdgNumber: sdg.sdgNumber },
      update: { name: sdg.name, description: sdg.description, color: sdg.color, icon: sdg.icon },
      create: {
        sdgNumber: sdg.sdgNumber,
        name: sdg.name,
        description: sdg.description,
        color: sdg.color,
        icon: sdg.icon,
      },
      select: { id: true, sdgNumber: true },
    });
    sdgMap.set(record.sdgNumber, record.id);
  }
  console.log(`   Done: ${sdgMap.size} SDGs\n`);

  // ── 2. Targets ───────────────────────────────────────────────────────────
  console.log('🎯  Seeding Targets (169)...');
  let targetCount = 0;
  const targetMap = new Map<string, string>(); // `${sdgId}|${targetNumber}` → target id

  for (const t of TARGETS) {
    const sdgId = sdgMap.get(t.sdg_number);
    if (!sdgId) {
      console.warn(`   ⚠  SDG ${t.sdg_number} not found — skipping target ${t.id}`);
      continue;
    }

    const target = await prisma.target.upsert({
      where: { sdgId_targetNumber: { sdgId, targetNumber: t.target_number } },
      update: { description: t.description },
      create: { sdgId, targetNumber: t.target_number, description: t.description },
      select: { id: true },
    });
    targetMap.set(`${sdgId}|${t.target_number}`, target.id);

    targetCount++;
    if (targetCount % 30 === 0) {
      process.stdout.write(`\r   Targets: ${targetCount} / ${TARGETS.length}`);
    }
  }
  process.stdout.write(`\r   Targets: ${targetCount} / ${TARGETS.length} (done)\n\n`);

  // ── 2b. Indicators ───────────────────────────────────────────────────────
  // Full official UN indicator inventory (data/indicators.ts, generated from the
  // UN SDG API). This is the "inventory" the AI classifier picks specific
  // indicators from when mapping each challenge — see prisma/scripts/classifyChallenges.ts.
  console.log('📏  Seeding Indicators (UN inventory)...');
  let indicatorCount = 0;
  let indicatorSkipped = 0;

  for (const ind of INDICATORS) {
    const sdgId = sdgMap.get(ind.sdg_number);
    const targetId = sdgId ? targetMap.get(`${sdgId}|${ind.target_number}`) : undefined;
    if (!sdgId || !targetId) {
      indicatorSkipped++;
      continue;
    }

    await prisma.indicator.upsert({
      where: { sdgId_indicatorNumber: { sdgId, indicatorNumber: ind.indicator_number } },
      update: { description: ind.description, targetId },
      create: {
        sdgId,
        targetId,
        indicatorNumber: ind.indicator_number,
        description: ind.description,
      },
    });

    indicatorCount++;
    if (indicatorCount % 40 === 0) {
      process.stdout.write(`\r   Indicators: ${indicatorCount} / ${INDICATORS.length}`);
    }
  }
  process.stdout.write(`\r   Indicators: ${indicatorCount} / ${INDICATORS.length} (done)`);
  if (indicatorSkipped)
    process.stdout.write(`  [${indicatorSkipped} skipped — no matching target]`);
  process.stdout.write('\n\n');

  // ── 3. AppConfigs ────────────────────────────────────────────────────────
  console.log('⚙️   Seeding AppConfigs...');
  for (const cfg of APP_CONFIGS) {
    await prisma.appConfig.upsert({
      where: { key: cfg.key },
      update: { value: cfg.value, description: cfg.description },
      create: { key: cfg.key, value: cfg.value, description: cfg.description },
    });
  }
  console.log(`   Done: ${APP_CONFIGS.length} configs\n`);

  // ── 4. Badges ─────────────────────────────────────────────────────────────
  console.log('🏅  Seeding Badges...');
  for (const badge of BADGES) {
    await prisma.badge.upsert({
      where: { slug: badge.slug },
      update: {
        name: badge.name,
        description: badge.description,
        category: badge.category,
        pointsRequired: badge.pointsRequired,
        completionsRequired: badge.completionsRequired,
      },
      create: badge,
    });
  }
  console.log(`   Done: ${BADGES.length} badges\n`);

  // ── 5. PageLayouts ───────────────────────────────────────────────────────
  console.log('🖥️   Seeding Page Layouts...');
  for (const layout of PAGE_LAYOUTS) {
    await prisma.pageLayout.upsert({
      where: { slug: layout.slug },
      update: { structure: layout.structure, isActive: layout.isActive },
      create: layout,
    });
  }
  console.log(`   Done: ${PAGE_LAYOUTS.length} layouts\n`);

  // ── Summary ──────────────────────────────────────────────────────────────
  console.log('─'.repeat(45));
  console.log('✅  Foundation seed complete!\n');
  console.log(`   SDGs:        17`);
  console.log(`   Targets:     ${targetCount}`);
  console.log(`   Indicators:  ${indicatorCount}`);
  console.log(`   AppConfigs:  ${APP_CONFIGS.length}`);
  console.log(`   Badges:      ${BADGES.length}`);
  console.log(`   Layouts:     ${PAGE_LAYOUTS.length}`);
  console.log('\n   Next: npx tsx prisma/mock/index.ts');
  console.log('─'.repeat(45) + '\n');
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
