/**
 * Test option "B" (one-shot map + DB validation) on the 20 CoGs challenges.
 * Reports latency, the picks, hallucinated codes dropped, and agreement with
 * the Claude reference answers.
 *
 *   pnpm --filter sdg-dashboard-backend exec dotenv -e .env.local -- tsx prisma/scripts/validateOneShot.ts
 */
import { PrismaClient } from '@prisma/client';
import { suggestIndicatorsOneShot } from '../../services/indicatorSuggest.js';
import { LLM_MODEL_NAME } from '../../services/aiClassifier.service.js';
import { parseActionMap } from './actionMap.js';

const prisma = new PrismaClient();

// Claude reference answers (assistant-provided) — sdg/indicator per challenge.
const CLAUDE_REF: Record<number, { sdg: number; ind: string }> = {
  1005: { sdg: 1, ind: '1.4.1' },
  2005: { sdg: 2, ind: '2.4.1' },
  3005: { sdg: 3, ind: '3.4.1' },
  4005: { sdg: 4, ind: '4.4.1' },
  6005: { sdg: 6, ind: '6.4.1' },
  7005: { sdg: 7, ind: '7.2.1' },
  1010: { sdg: 8, ind: '8.5.1' },
  9005: { sdg: 9, ind: '9.1.1' },
  4010: { sdg: 10, ind: '10.3.1' },
  11005: { sdg: 11, ind: '11.7.1' },
  12005: { sdg: 12, ind: '12.5.1' },
  13005: { sdg: 13, ind: '13.2.2' },
  11010: { sdg: 11, ind: '11.5.1' },
  14005: { sdg: 14, ind: '14.1.1' },
  15005: { sdg: 15, ind: '15.5.1' },
  15010: { sdg: 15, ind: '15.5.1' },
  15015: { sdg: 15, ind: '15.5.1' },
  15020: { sdg: 15, ind: '15.5.1' },
  14010: { sdg: 15, ind: '15.5.1' },
  5005: { sdg: 16, ind: '16.b.1' },
};

async function main() {
  const rows = parseActionMap();
  const seen = new Set<number>();
  const challenges: { num: number; title: string }[] = [];
  for (const r of rows) {
    if (seen.has(r.challengeNumber)) continue;
    seen.add(r.challengeNumber);
    challenges.push({ num: r.challengeNumber, title: r.title });
    if (challenges.length >= 20) break;
  }

  console.log(`\n🧪  Option B test — one-shot + DB validation  (model: ${LLM_MODEL_NAME})\n`);
  let sdgHit = 0;
  let indHit = 0;
  let dropped = 0;
  let totalMs = 0;

  for (const c of challenges) {
    const t0 = Date.now();
    const { data, dropped: d } = await suggestIndicatorsOneShot(prisma, {
      title: c.title,
      maxK: 3,
    });
    const ms = Date.now() - t0;
    totalMs += ms;
    dropped += d;

    const ref = CLAUDE_REF[c.num];
    const sdgGroup = data.find((r) => r.sdgNumber === ref.sdg);
    const sOk = !!sdgGroup;
    const iOk = !!sdgGroup?.suggestions.some((s) => s.indicatorNumber === ref.ind);
    if (sOk) sdgHit++;
    if (iOk) indHit++;

    const got = data
      .map((r) => `${r.sdgNumber}/${r.suggestions.map((s) => s.indicatorNumber).join('+')}`)
      .join('  ');
    const mark = iOk ? '✅' : sOk ? '🟡' : '❌';
    console.log(
      `${mark} #${c.num} ${c.title.slice(0, 30).padEnd(30)} Claude:${ref.sdg}/${ref.ind}  B:[${got}]  ${d ? `(dropped ${d})` : ''} ${(ms / 1000).toFixed(1)}s`,
    );
  }

  const n = challenges.length;
  const pct = (x: number) => ((100 * x) / n).toFixed(0) + '%';
  console.log('\n' + '─'.repeat(64));
  console.log(`n=${n}  |  avg latency ${(totalMs / n / 1000).toFixed(1)}s`);
  console.log(`Same SDG as Claude:        ${sdgHit}/${n} (${pct(sdgHit)})`);
  console.log(`Same indicator as Claude:  ${indHit}/${n} (${pct(indHit)})`);
  console.log(`Hallucinated codes dropped: ${dropped} (validation caught these)`);
  console.log('─'.repeat(64) + '\n');
}

main()
  .catch((e) => {
    console.error('validateOneShot failed:', e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
