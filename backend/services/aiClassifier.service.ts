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
function parseJsonLoose(content: string): { suggestions?: unknown } {
  const cleaned = content
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  return JSON.parse(cleaned) as { suggestions?: unknown };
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
