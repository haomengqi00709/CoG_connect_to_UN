/**
 * Batch: run the AI classifier over challenges and write the chosen UN
 * indicator back onto each ChallengeSdgMapping (indicatorId + provenance),
 * and rebuild the real challengeCode (indicator.challengeNumber).
 *
 *   pnpm --filter sdg-dashboard-backend prisma:classify        # backfill
 *   pnpm --filter sdg-dashboard-backend prisma:classify:eval   # score vs experts
 *
 * Backfill: only touches mappings that don't already have an EXPERT indicator
 * (indicatorSource != EDITOR). High-confidence picks are auto-applied
 * (indicatorReviewed = true); low-confidence ones are stored but flagged for
 * an admin to confirm in AdminChallenges.
 *
 * Eval: self-contained on the CSV gold set + the seeded Indicator inventory —
 * classifies each expert (challenge, SDG) "blind" and reports the agreement rate.
 */
import { PrismaClient } from '@prisma/client';
import {
  classifyChallengeToIndicators,
  AI_ENABLED,
  LLM_MODEL_NAME,
  type CandidateIndicator,
  type ChallengeInput,
} from '../../services/aiClassifier.service.js';
import { parseActionMap, buildGoldSet, homeSdgOf } from './actionMap.js';

const prisma = new PrismaClient();
const AUTO_APPLY_THRESHOLD = 0.6;

// Cache candidate indicators + number→id lookup per SDG.
const candCache = new Map<number, CandidateIndicator[]>();
const idCache = new Map<string, string>(); // `${sdgNumber}|${indicatorNumber}` → indicatorId

async function candidatesForSdg(sdgNumber: number): Promise<CandidateIndicator[]> {
  if (candCache.has(sdgNumber)) return candCache.get(sdgNumber)!;
  const sdg = await prisma.sDG.findUnique({ where: { sdgNumber }, select: { id: true } });
  if (!sdg) {
    candCache.set(sdgNumber, []);
    return [];
  }
  const inds = await prisma.indicator.findMany({
    where: { sdgId: sdg.id },
    select: {
      id: true,
      indicatorNumber: true,
      description: true,
      target: { select: { targetNumber: true } },
    },
  });
  const cands = inds.map((i) => ({
    indicatorNumber: i.indicatorNumber,
    description: i.description,
    targetNumber: i.target.targetNumber,
  }));
  for (const i of inds) idCache.set(`${sdgNumber}|${i.indicatorNumber}`, i.id);
  candCache.set(sdgNumber, cands);
  return cands;
}

// ── Eval mode ────────────────────────────────────────────────────────────────
async function runEval() {
  console.log(`\n🧪  Eval: AI vs expert indicators  (model: ${LLM_MODEL_NAME})\n`);
  const rows = parseActionMap();
  const gold = buildGoldSet(rows);

  // Representative CSV row per (challenge, sdg) for the challenge text.
  const repRow = new Map<string, (typeof rows)[number]>();
  for (const r of rows) {
    const k = `${r.challengeNumber}|${r.sdgNumber}`;
    if (!repRow.has(k)) repRow.set(k, r);
  }

  let total = 0;
  let top1Hit = 0;
  let anyHit = 0;
  const misses: string[] = [];

  for (const [key, expertSet] of gold) {
    const [numStr, sdgStr] = key.split('|');
    const r = repRow.get(key)!;
    const sdgNumber = parseInt(sdgStr, 10);
    const candidates = await candidatesForSdg(sdgNumber);
    if (candidates.length === 0) continue;

    const challenge: ChallengeInput = {
      title: r.title,
      description: `${r.title}. ${r.impactMetric}`.trim(),
      sdgNumber,
      targetNumber: r.targetNumber,
    };
    let suggestions;
    try {
      suggestions = await classifyChallengeToIndicators(challenge, candidates, 2);
    } catch (err) {
      console.log(
        `⚠️  #${numStr} SDG${sdgNumber}  classify error: ${(err as Error).message} — skipped`,
      );
      continue;
    }
    total++;

    const top = suggestions[0]?.indicatorNumber;
    const top1 = top && expertSet.has(top);
    const any = suggestions.some((s) => expertSet.has(s.indicatorNumber));
    if (top1) top1Hit++;
    if (any) anyHit++;

    const mark = top1 ? '✅' : any ? '🟡' : '❌';
    console.log(
      `${mark} #${numStr} SDG${sdgNumber}  AI→ ${top ?? '—'}  expert→ {${[...expertSet].join(', ')}}`,
    );
    if (!top1)
      misses.push(`#${numStr} SDG${sdgNumber}: AI ${top ?? '—'} vs {${[...expertSet].join(', ')}}`);
  }

  const pct = (n: number) => (total ? ((100 * n) / total).toFixed(1) : '0') + '%';
  console.log('\n' + '─'.repeat(52));
  console.log(`Scored ${total} expert (challenge × SDG) mappings`);
  console.log(`Top-1 exact agreement:      ${top1Hit}/${total}  (${pct(top1Hit)})`);
  console.log(`Expert indicator in top-2:  ${anyHit}/${total}  (${pct(anyHit)})`);
  console.log('─'.repeat(52) + '\n');
}

// ── Backfill mode ────────────────────────────────────────────────────────────
async function runBackfill() {
  console.log(
    `\n🤖  Backfill: classifying challenges without an expert indicator  (model: ${LLM_MODEL_NAME})\n`,
  );

  const mappings = await prisma.challengeSdgMapping.findMany({
    where: { OR: [{ indicatorId: null }, { NOT: { indicatorSource: 'EDITOR' } }] },
    select: {
      id: true,
      challengeCode: true,
      sdg: { select: { sdgNumber: true, name: true } },
      target: { select: { targetNumber: true } },
      challenge: { select: { title: true, description: true, challengeNumber: true } },
    },
  });

  console.log(`Found ${mappings.length} mapping(s) to classify.\n`);
  let applied = 0;
  let flagged = 0;
  let skipped = 0;

  for (const m of mappings) {
    const sdgNumber = m.sdg.sdgNumber;
    const candidates = await candidatesForSdg(sdgNumber);
    if (candidates.length === 0) {
      skipped++;
      continue;
    }
    const challenge: ChallengeInput = {
      title: m.challenge.title,
      description: m.challenge.description,
      sdgNumber,
      sdgName: m.sdg.name,
      targetNumber: m.target?.targetNumber,
    };
    let best;
    try {
      [best] = await classifyChallengeToIndicators(challenge, candidates, 1);
    } catch (err) {
      console.log(
        `⚠️  #${m.challenge.challengeNumber} SDG${sdgNumber}  classify error: ${(err as Error).message} — skipped`,
      );
      skipped++;
      continue;
    }
    if (!best) {
      skipped++;
      continue;
    }
    const indicatorId = idCache.get(`${sdgNumber}|${best.indicatorNumber}`);
    if (!indicatorId) {
      skipped++;
      continue;
    }

    const reviewed = best.confidence >= AUTO_APPLY_THRESHOLD;
    // Real challenge code: indicator + challenge number, e.g. "13.2.2.13005".
    const challengeCode = `${best.indicatorNumber}.${m.challenge.challengeNumber}`;
    await prisma.challengeSdgMapping.update({
      where: { id: m.id },
      data: {
        indicatorId,
        challengeCode,
        indicatorSource: 'AI',
        indicatorConfidence: best.confidence,
        indicatorRationale: best.rationale,
        indicatorReviewed: reviewed,
      },
    });
    if (reviewed) applied++;
    else flagged++;
  }

  console.log('─'.repeat(48));
  console.log(
    `✅  Classified. auto-applied: ${applied}, flagged-for-review: ${flagged}, skipped: ${skipped}`,
  );
  console.log('─'.repeat(48) + '\n');
}

async function main() {
  if (!AI_ENABLED) {
    console.error(
      '\n❌  LLM not configured. Set LLM_API_KEY (Kimi) in backend/.env.local to run.\n',
    );
    console.error(
      '   e.g.  LLM_API_KEY=sk-...   LLM_BASE_URL=https://api.moonshot.ai/v1   LLM_MODEL=kimi-k2.5\n',
    );
    process.exit(1);
  }
  const isEval = process.argv.includes('--eval');
  if (isEval) await runEval();
  else await runBackfill();
}

main()
  .catch((err) => {
    console.error('❌  classifyChallenges failed:', err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
