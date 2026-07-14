/**
 * Import the real CoGs challenges from Documentations/Master_CoGs_Action_Map.csv
 * into the database, WITH their expert-assigned indicators.
 *
 * This gives the platform an authentic, small challenge set (21 challenges) where
 * every challenge→SDG mapping already carries the correct UN indicator, tagged
 * `indicatorSource = EDITOR`. That expert mapping is the GOLD SET the AI
 * classifier is later scored against (see classifyChallenges.ts --eval).
 *
 * Idempotent — upserts Challenge by challengeNumber and Mapping by (challenge, sdg).
 * Run AFTER prisma/seed.ts (needs SDGs, Targets, Indicators).
 *
 *   pnpm --filter sdg-dashboard-backend prisma:import:actionmap
 */
import { PrismaClient, Difficulty, AgeGroup, ContentSource } from '@prisma/client';
import { parseActionMap, homeSdgOf, type ActionMapRow } from './actionMap.js';

const prisma = new PrismaClient();

function difficultyFromPoints(points: number): Difficulty {
  if (points <= 100) return Difficulty.VERY_EASY;
  if (points <= 300) return Difficulty.EASY;
  if (points <= 600) return Difficulty.MEDIUM;
  if (points <= 1000) return Difficulty.HARD;
  return Difficulty.VERY_HARD;
}

function buildDescription(rows: ActionMapRow[]): string {
  const r = rows[0];
  const parts = [`${r.title}.`];
  if (r.impactMetric) parts.push(`Impact tracked: ${r.impactMetric}.`);
  if (r.evidence) parts.push(`Evidence required: ${r.evidence}.`);
  return parts.join(' ');
}

async function main() {
  console.log('\n🗺️   Importing CoGs Action Map (real challenges + expert indicators)\n');

  // System content owner for imported challenges.
  const owner = await prisma.user.upsert({
    where: { email: 'content@cogs.system' },
    update: {},
    create: {
      email: 'content@cogs.system',
      username: 'cogs_content',
      name: 'CoGs Content',
      userType: 'ADMIN',
    },
    select: { id: true },
  });

  const sdgs = await prisma.sDG.findMany({ select: { id: true, sdgNumber: true } });
  const sdgMap = new Map(sdgs.map((s) => [s.sdgNumber, s.id]));

  const targets = await prisma.target.findMany({
    select: { id: true, sdgId: true, targetNumber: true },
  });
  const targetMap = new Map(targets.map((t) => [`${t.sdgId}|${t.targetNumber}`, t.id]));

  const indicators = await prisma.indicator.findMany({
    select: { id: true, sdgId: true, indicatorNumber: true },
  });
  const indicatorMap = new Map(indicators.map((i) => [`${i.sdgId}|${i.indicatorNumber}`, i.id]));

  if (indicators.length === 0) {
    throw new Error(
      'Indicator table is empty — run prisma/seed.ts first (it seeds the UN inventory).',
    );
  }

  // Group action-map rows by challenge number.
  const rows = parseActionMap();
  const byChallenge = new Map<number, ActionMapRow[]>();
  for (const r of rows) {
    if (!byChallenge.has(r.challengeNumber)) byChallenge.set(r.challengeNumber, []);
    byChallenge.get(r.challengeNumber)!.push(r);
  }

  let challengeCount = 0;
  let mappingCount = 0;
  let indicatorLinked = 0;
  let indicatorMissing = 0;

  for (const [challengeNumber, chRows] of byChallenge) {
    const home = homeSdgOf(challengeNumber);
    const title = chRows[0].title;

    const challenge = await prisma.challenge.upsert({
      where: { challengeNumber },
      update: {
        title,
        description: buildDescription(chRows),
        points: chRows[0].points,
        difficulty: difficultyFromPoints(chRows[0].points),
      },
      create: {
        challengeNumber,
        title,
        description: buildDescription(chRows),
        points: chRows[0].points,
        deadline: new Date('2030-12-31T23:59:59Z'),
        createdById: owner.id,
        difficulty: difficultyFromPoints(chRows[0].points),
        ageGroup: AgeGroup.ALL,
        isActive: true,
        createdBySource: ContentSource.EDITOR,
      },
      select: { id: true },
    });
    challengeCount++;

    // One mapping per (challenge, SDG). If a (challenge, SDG) lists several
    // indicators, the first is the representative stored on the mapping; the
    // full set stays available to the eval via buildGoldSet().
    const bySdg = new Map<number, ActionMapRow[]>();
    for (const r of chRows) {
      if (!bySdg.has(r.sdgNumber)) bySdg.set(r.sdgNumber, []);
      bySdg.get(r.sdgNumber)!.push(r);
    }

    for (const [sdgNumber, sdgRows] of bySdg) {
      const sdgId = sdgMap.get(sdgNumber);
      if (!sdgId) {
        console.warn(`   ⚠  SDG ${sdgNumber} not found — skipping mapping for ${challengeNumber}`);
        continue;
      }
      const rep = sdgRows[0];
      const targetId = targetMap.get(`${sdgId}|${rep.targetNumber}`) ?? null;
      const indicatorId = indicatorMap.get(`${sdgId}|${rep.indicatorNumber}`) ?? null;
      if (indicatorId) indicatorLinked++;
      else {
        indicatorMissing++;
        console.warn(
          `   ⚠  indicator ${rep.indicatorNumber} (SDG ${sdgNumber}) not in inventory — code ${rep.sdgCode}`,
        );
      }

      const data = {
        targetId,
        indicatorId,
        isPrimary: sdgNumber === home,
        challengeCode: rep.sdgCode,
        indicatorSource: ContentSource.EDITOR,
        indicatorConfidence: 1.0,
        indicatorRationale: 'Expert-assigned (CoGs Action Map)',
        indicatorReviewed: true,
      };

      await prisma.challengeSdgMapping.upsert({
        where: { challengeId_sdgId: { challengeId: challenge.id, sdgId } },
        update: data,
        create: { challengeId: challenge.id, sdgId, ...data },
      });
      mappingCount++;
    }
  }

  console.log('─'.repeat(48));
  console.log('✅  Action Map imported');
  console.log(`   Challenges:        ${challengeCount}`);
  console.log(`   SDG mappings:      ${mappingCount}`);
  console.log(`   Expert indicators: ${indicatorLinked} linked, ${indicatorMissing} missing`);
  console.log('─'.repeat(48) + '\n');
}

main()
  .catch((err) => {
    console.error('❌  Import failed:', err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
