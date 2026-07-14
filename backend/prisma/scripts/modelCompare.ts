/**
 * Runs 20 real CoGs challenges (title only) through both Kimi models and prints
 * each model's single (SDG, indicator) pick. Claude's reference answers are
 * added by the assistant directly (not via CLI), then compared.
 *
 *   pnpm --filter sdg-dashboard-backend exec dotenv -e .env.local -- tsx prisma/scripts/modelCompare.ts
 */
import OpenAI from 'openai';
import { parseActionMap, homeSdgOf } from './actionMap.js';

const LLM_API_KEY = process.env.LLM_API_KEY ?? '';
const LLM_BASE_URL = process.env.LLM_BASE_URL ?? 'https://api.moonshot.ai/v1';
const kimi = new OpenAI({ apiKey: LLM_API_KEY, baseURL: LLM_BASE_URL });

const KIMI_MODELS = ['moonshot-v1-8k', 'kimi-k2.5'];

function prompt(title: string): string {
  return `You map a grassroots citizen sustainability action to the single UN SDG indicator it most directly contributes to.
Action: "${title}"
Return ONLY strict JSON: {"sdg": <1-17 integer>, "indicator": "<official UN indicator code, e.g. 13.2.2>", "reason": "<one short sentence>"}`;
}

function extractJson(text: string): { sdg?: number; indicator?: string } {
  const m = text.match(/\{[\s\S]*\}/);
  if (!m) return {};
  try {
    return JSON.parse(m[0]);
  } catch {
    return {};
  }
}

async function askKimi(
  model: string,
  title: string,
): Promise<{ sdg?: number; indicator?: string }> {
  try {
    const res = await kimi.chat.completions.create({
      model,
      temperature: 1,
      response_format: { type: 'json_object' },
      messages: [{ role: 'user', content: prompt(title) }],
    });
    return extractJson(res.choices[0]?.message?.content ?? '{}');
  } catch {
    return {};
  }
}

async function main() {
  if (!LLM_API_KEY) {
    console.error('LLM_API_KEY not set');
    process.exit(1);
  }
  const rows = parseActionMap();
  const seen = new Set<number>();
  const challenges: { num: number; title: string; expertSdg: number }[] = [];
  for (const r of rows) {
    if (seen.has(r.challengeNumber)) continue;
    seen.add(r.challengeNumber);
    challenges.push({
      num: r.challengeNumber,
      title: r.title,
      expertSdg: homeSdgOf(r.challengeNumber),
    });
    if (challenges.length >= 20) break;
  }

  console.log(`\n⚖️   Kimi model picks — 20 challenges (title only)\n`);
  for (const c of challenges) {
    const picks: Record<string, { sdg?: number; indicator?: string }> = {};
    for (const m of KIMI_MODELS) picks[m] = await askKimi(m, c.title);
    const cell = (m: string) => `${picks[m].sdg ?? '?'}/${picks[m].indicator ?? '?'}`;
    console.log(
      `#${c.num}\t${c.title.slice(0, 40).padEnd(40)}\tCoGs-SDG:${c.expertSdg}\tmoonshot-v1-8k:${cell('moonshot-v1-8k')}\tkimi-k2.5:${cell('kimi-k2.5')}`,
    );
  }
  console.log('');
}

main().catch((e) => {
  console.error('modelCompare failed:', e);
  process.exit(1);
});
