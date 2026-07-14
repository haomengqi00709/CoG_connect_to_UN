/**
 * AI indicator classifier — the core of the "AI combs the UN indicator
 * inventory and picks specific ones per challenge" engine.
 *
 * Pure & DB-free by design: callers pass the candidate indicators (already
 * shortlisted to the challenge's SDG/target), this module just reasons over
 * them. That keeps it unit-testable and lets the retrieval step live in the
 * batch script / route where the DB is available.
 *
 * Two-step strategy (see plan): the CALLER narrows 231 indicators down to the
 * handful under the challenge's SDG/target; this module asks OpenAI to choose
 * among those and justify the pick. UN indicators are national-statistics
 * measures, so the prompt frames the task as thematic CONTRIBUTION, not direct
 * measurement.
 *
 * Provider: any OpenAI-compatible chat API. Configured for Kimi (Moonshot):
 *   LLM_API_KEY   — Kimi API key (platform.moonshot.ai)
 *   LLM_BASE_URL  — default https://api.moonshot.ai/v1
 *   LLM_MODEL     — default kimi-k2.5
 * There is NO heuristic fallback: if the LLM is not configured or errors, the
 * caller gets a clear failure — never a fabricated guess.
 */
import OpenAI from 'openai';

const LLM_API_KEY = process.env.LLM_API_KEY ?? '';
const LLM_BASE_URL = process.env.LLM_BASE_URL ?? 'https://api.moonshot.ai/v1';
const LLM_MODEL = process.env.LLM_MODEL ?? 'kimi-k2.5';

/** Whether the LLM is configured (key present). Callers should check before calling. */
export const AI_ENABLED = LLM_API_KEY !== '';
/** The model in use — for surfacing in eval output / logs. */
export const LLM_MODEL_NAME = LLM_MODEL;

let _client: OpenAI | null = null;
function client(): OpenAI {
  if (!_client) _client = new OpenAI({ apiKey: LLM_API_KEY, baseURL: LLM_BASE_URL });
  return _client;
}

export interface CandidateIndicator {
  indicatorNumber: string; // "1.4.1"
  description: string;
  targetNumber: string; // "1.4"
  tier?: string; // "1" | "2"
}

export interface ChallengeInput {
  title: string;
  description: string;
  sdgNumber: number;
  sdgName?: string;
  targetNumber?: string; // the challenge's mapped target, if known
}

export interface IndicatorSuggestion {
  indicatorNumber: string;
  confidence: number; // 0..1
  rationale: string;
  source: 'ai';
}

const SYSTEM_PROMPT = `You are an expert in the United Nations Sustainable Development Goals (SDG) global indicator framework.
You map grassroots citizen sustainability challenges to the specific UN indicator(s) they most directly CONTRIBUTE TO.

Important framing:
- UN indicators measure NATIONAL / population-level outcomes. A single citizen action does not move them directly.
- Judge by thematic alignment and contribution, NOT by whether the action literally changes the statistic.
- Prefer the single most specific, most relevant indicator. Return more than one ONLY when the challenge genuinely spans multiple indicators.
- You MUST choose only from the candidate indicators provided. Never invent an indicator code.

Return STRICT JSON of the form:
{"suggestions":[{"indicatorNumber":"<code from candidates>","confidence":<0..1>,"rationale":"<one concise sentence>"}]}
Order suggestions from most to least relevant.`;

function buildUserPrompt(
  challenge: ChallengeInput,
  candidates: CandidateIndicator[],
  maxK: number,
): string {
  const list = candidates
    .map(
      (c, i) =>
        `${i + 1}. [${c.indicatorNumber}] (target ${c.targetNumber}, tier ${c.tier ?? '?'}) ${c.description}`,
    )
    .join('\n');
  return `CHALLENGE
Title: ${challenge.title}
SDG: ${challenge.sdgNumber}${challenge.sdgName ? ` (${challenge.sdgName})` : ''}${
    challenge.targetNumber ? `\nMapped target: ${challenge.targetNumber}` : ''
  }
Description: ${challenge.description}

CANDIDATE UN INDICATORS (choose from these only):
${list}

Pick up to ${maxK} indicator(s) this challenge contributes to. Respond with the JSON described.`;
}

/** Strip ```json ... ``` fences some models wrap JSON in, then parse. */
function parseJsonLoose(content: string): Record<string, unknown> {
  const cleaned = content
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  return JSON.parse(cleaned) as Record<string, unknown>;
}

const SDG_TITLES: Record<number, string> = {
  1: 'No Poverty',
  2: 'Zero Hunger',
  3: 'Good Health and Well-being',
  4: 'Quality Education',
  5: 'Gender Equality',
  6: 'Clean Water and Sanitation',
  7: 'Affordable and Clean Energy',
  8: 'Decent Work and Economic Growth',
  9: 'Industry, Innovation and Infrastructure',
  10: 'Reduced Inequalities',
  11: 'Sustainable Cities and Communities',
  12: 'Responsible Consumption and Production',
  13: 'Climate Action',
  14: 'Life Below Water',
  15: 'Life on Land',
  16: 'Peace, Justice and Strong Institutions',
  17: 'Partnerships for the Goals',
};

/**
 * Given a challenge, ask the LLM which UN SDG(s) it most directly contributes to.
 * Returns 1..maxSdgs goal numbers, most relevant first. Used when the caller
 * doesn't already know the SDG (fully-automatic mapping).
 */
export async function inferSdgs(
  title: string,
  description = title,
  maxSdgs = 3,
): Promise<number[]> {
  if (!AI_ENABLED) {
    throw new Error('LLM not configured — set LLM_API_KEY (Kimi) in backend/.env.local');
  }
  const list = Object.entries(SDG_TITLES)
    .map(([n, name]) => `${n}. ${name}`)
    .join('\n');
  const system = `You classify a grassroots citizen sustainability action to the UN Sustainable Development Goal(s) it most directly contributes to.
Pick 1 to ${maxSdgs} goals, most relevant first. Choose ONLY from the list. Return STRICT JSON: {"sdgs":[<goal numbers>]}.`;
  const user = `ACTION
Title: ${title}
Description: ${description}

SDG GOALS:
${list}

Which goal(s) does this action contribute to? JSON only.`;

  const res = await client().chat.completions.create({
    model: LLM_MODEL,
    temperature: 1,
    response_format: { type: 'json_object' },
    messages: [
      { role: 'system', content: system },
      { role: 'user', content: user },
    ],
  });
  const parsed = parseJsonLoose(res.choices[0]?.message?.content ?? '{}');
  const raw = Array.isArray(parsed.sdgs) ? parsed.sdgs : [];
  const out: number[] = [];
  const seen = new Set<number>();
  for (const x of raw) {
    const n = Number(x);
    if (Number.isInteger(n) && n >= 1 && n <= 17 && !seen.has(n)) {
      seen.add(n);
      out.push(n);
    }
    if (out.length >= maxSdgs) break;
  }
  return out;
}

export interface OneShotMapping {
  sdgNumber: number;
  indicatorNumber: string;
  confidence: number;
  rationale: string;
}

/**
 * ONE call: given a challenge, return the SDG(s) AND indicator(s) directly
 * (no separate SDG-inference + per-SDG pick). ~3x fewer round-trips.
 * The codes are open-ended, so the CALLER must validate each indicator against
 * the real UN inventory before trusting it (guards against invented codes).
 */
export async function mapChallengeOneShot(
  title: string,
  description = title,
  maxK = 3,
): Promise<OneShotMapping[]> {
  if (!AI_ENABLED) {
    throw new Error('LLM not configured — set LLM_API_KEY (Kimi) in backend/.env.local');
  }
  const system = `You map a grassroots citizen sustainability action to the specific UN SDG indicator(s) it most directly CONTRIBUTES TO.
- Return 1 to ${maxK} mappings, most relevant first.
- Use REAL UN Global Indicator Framework codes, e.g. "13.2.2", "14.1.1", "16.b.1".
- UN indicators measure national outcomes — judge by thematic contribution, not direct measurement.
Return STRICT JSON: {"mappings":[{"sdg":<1-17 integer>,"indicator":"<code>","confidence":<0..1>,"reason":"<one concise sentence>"}]}`;
  const user = `ACTION
Title: ${title}
Description: ${description}

Return the JSON.`;

  const res = await client().chat.completions.create({
    model: LLM_MODEL,
    temperature: 1,
    response_format: { type: 'json_object' },
    messages: [
      { role: 'system', content: system },
      { role: 'user', content: user },
    ],
  });
  const parsed = parseJsonLoose(res.choices[0]?.message?.content ?? '{}');
  const raw = Array.isArray(parsed.mappings) ? parsed.mappings : [];
  const out: OneShotMapping[] = [];
  const seen = new Set<string>();
  for (const m of raw as Array<Record<string, unknown>>) {
    const indicatorNumber = String(m.indicator ?? '').trim();
    const sdgNumber = Number(m.sdg);
    if (!/^\d{1,2}\.[0-9a-z]{1,2}\.\d{1,2}$/.test(indicatorNumber)) continue; // malformed
    if (!Number.isInteger(sdgNumber) || sdgNumber < 1 || sdgNumber > 17) continue;
    if (seen.has(indicatorNumber)) continue;
    seen.add(indicatorNumber);
    let conf = Number(m.confidence);
    if (!Number.isFinite(conf)) conf = 0.5;
    out.push({
      sdgNumber,
      indicatorNumber,
      confidence: Math.max(0, Math.min(1, conf)),
      rationale: String(m.reason ?? '').slice(0, 400) || 'AI-selected indicator.',
    });
    if (out.length >= maxK) break;
  }
  return out;
}

/**
 * Choose the best-matching UN indicator(s) for a challenge from a candidate set.
 * @param maxK maximum number of indicators to return (default 2).
 */
export async function classifyChallengeToIndicators(
  challenge: ChallengeInput,
  candidates: CandidateIndicator[],
  maxK = 2,
): Promise<IndicatorSuggestion[]> {
  if (candidates.length === 0) return [];
  if (!AI_ENABLED) {
    throw new Error('LLM not configured — set LLM_API_KEY (Kimi) in backend/.env.local');
  }

  const valid = new Set(candidates.map((c) => c.indicatorNumber));
  // API/parse errors propagate to the caller — no fabricated fallback.
  const res = await client().chat.completions.create({
    model: LLM_MODEL,
    // Kimi k2.x only accepts temperature: 1 (moonshot-v1-* accept 0..1 too), so
    // 1 is the safe cross-model value. Determinism comes from the constrained
    // prompt + the candidate-set hallucination guard, not from temperature.
    temperature: 1,
    response_format: { type: 'json_object' },
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: buildUserPrompt(challenge, candidates, maxK) },
    ],
  });

  const content = res.choices[0]?.message?.content ?? '{}';
  const parsed = parseJsonLoose(content);
  const raw = Array.isArray(parsed.suggestions) ? parsed.suggestions : [];

  const suggestions: IndicatorSuggestion[] = [];
  for (const s of raw as Array<Record<string, unknown>>) {
    const num = String(s.indicatorNumber ?? '').trim();
    if (!valid.has(num)) continue; // hallucination guard: must be a real candidate
    if (suggestions.some((x) => x.indicatorNumber === num)) continue; // dedupe
    let conf = Number(s.confidence);
    if (!Number.isFinite(conf)) conf = 0.5;
    conf = Math.max(0, Math.min(1, conf));
    suggestions.push({
      indicatorNumber: num,
      confidence: conf,
      rationale: String(s.rationale ?? '').slice(0, 400) || 'AI-selected indicator.',
      source: 'ai',
    });
  }
  suggestions.sort((a, b) => b.confidence - a.confidence);
  // Empty is an honest "no confident match" — never a fabricated guess.
  return suggestions.slice(0, maxK);
}
