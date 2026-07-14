/**
 * Full-auto accuracy check: from a challenge TITLE ONLY, let the AI infer the
 * SDG(s) AND pick the indicator, then score against the CoGs expert gold set.
 * Answers "if the AI picks the SDG itself, is it accurate?"
 *
 *   pnpm --filter sdg-dashboard-backend prisma:validate:auto
 */
import { PrismaClient } from '@prisma/client';
import {
  inferSdgs,
  classifyChallengeToIndicators,
  AI_ENABLED,
  LLM_MODEL_NAME,
  type CandidateIndicator,
} from '../../services/aiClassifier.service.js';
import { parseActionMap, homeSdgOf } from './actionMap.js';

const prisma = new PrismaClient();
const candCache = new Map<number, CandidateIndicator[]>();

async function candidatesForSdg(sdgNumber: number): Promise<CandidateIndicator[]> {
  if (candCache.has(sdgNumber)) return candCache.get(sdgNumber)!;
  const sdg = await prisma.sDG.findUnique({ where: { sdgNumber }, select: { id: true } });
  if (!sdg) return [];
  const inds = await prisma.indicator.findMany({
    where: { sdgId: sdg.id },
    select: {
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
  candCache.set(sdgNumber, cands);
  return cands;
}

async function main() {
  if (!AI_ENABLED) {
    console.error('\n❌  LLM not configured. Set LLM_API_KEY (Kimi) in backend/.env.local.\n');
    process.exit(1);
  }

  const rows = parseActionMap();
  const byCh = new Map<
    number,
    { title: string; impact: string; expertSdgs: Set<number>; expertInds: Map<number, Set<string>> }
  >();
  for (const r of rows) {
    if (!byCh.has(r.challengeNumber))
      byCh.set(r.challengeNumber, {
        title: r.title,
        impact: r.impactMetric,
        expertSdgs: new Set(),
        expertInds: new Map(),
      });
    const c = byCh.get(r.challengeNumber)!;
    c.expertSdgs.add(r.sdgNumber);
    if (!c.expertInds.has(r.sdgNumber)) c.expertInds.set(r.sdgNumber, new Set());
    c.expertInds.get(r.sdgNumber)!.add(r.indicatorNumber);
  }

  console.log(
    `\n🧪  Full-auto validation — TITLE ONLY → AI infers SDG + indicator  (model: ${LLM_MODEL_NAME})\n`,
  );
  let n = 0;
  let homeHit = 0;
  let anyHit = 0;
  let fullHit = 0; // right home SDG AND right indicator

  for (const [num, c] of byCh) {
    n++;
    const home = homeSdgOf(num);
    const desc = `${c.title}. ${c.impact}`.trim();
    const inferred = await inferSdgs(c.title, desc, 3);
    const homeFound = inferred.includes(home);
    const anyFound = inferred.some((s) => c.expertSdgs.has(s));
    if (homeFound) homeHit++;
    if (anyFound) anyHit++;

    let indMark = '—';
    if (homeFound) {
      const cands = await candidatesForSdg(home);
      const [best] = await classifyChallengeToIndicators(
        { title: c.title, description: desc, sdgNumber: home },
        cands,
        1,
      );
      const expSet = c.expertInds.get(home) ?? new Set<string>();
      const ok = !!best && expSet.has(best.indicatorNumber);
      if (ok) fullHit++;
      indMark = best
        ? `${best.indicatorNumber} ${ok ? '✅' : '≠ {' + [...expSet].join(',') + '}'}`
        : '—';
    }

    const mark = homeFound ? '✅' : anyFound ? '🟡' : '❌';
    console.log(
      `${mark} #${num} ${c.title.slice(0, 34).padEnd(34)} expert SDG ${String(home).padEnd(2)} → AI [${inferred.join(',')}]  ind: ${indMark}`,
    );
  }

  const pct = (x: number, d = n) => (d ? ((100 * x) / d).toFixed(1) : '0') + '%';
  console.log('\n' + '─'.repeat(64));
  console.log(`Challenges tested:                 ${n}`);
  console.log(`AI found the challenge's home SDG: ${homeHit}/${n}  (${pct(homeHit)})`);
  console.log(`AI found ANY expert SDG:           ${anyHit}/${n}  (${pct(anyHit)})`);
  console.log(`Full-auto (right SDG + indicator): ${fullHit}/${n}  (${pct(fullHit)})`);
  console.log('─'.repeat(64) + '\n');
}

main()
  .catch((err) => {
    console.error('❌  validateAuto failed:', err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
