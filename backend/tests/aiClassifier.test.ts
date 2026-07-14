/**
 * Unit tests for the AI indicator classifier (Kimi via OpenAI-compatible SDK).
 * There is NO heuristic fallback: covers no-key → throws, the AI path's
 * hallucination guard + confidence clamp + ```json fence stripping, and API
 * errors propagating (never a fabricated guess). No network, no DB.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { CandidateIndicator, ChallengeInput } from '../services/aiClassifier.service.js';

const candidates: CandidateIndicator[] = [
  {
    indicatorNumber: '1.4.1',
    description: 'access to basic services',
    targetNumber: '1.4',
    tier: '1',
  },
  { indicatorNumber: '1.4.2', description: 'secure tenure rights', targetNumber: '1.4', tier: '2' },
  { indicatorNumber: '1.1.1', description: 'below poverty line', targetNumber: '1.1', tier: '1' },
];

const challenge: ChallengeInput = {
  title: 'Financial Literacy',
  description: 'Create a monthly budget and track spending.',
  sdgNumber: 1,
  targetNumber: '1.4',
};

async function load() {
  return import('../services/aiClassifier.service.js');
}

function mockOpenAI(content: string) {
  vi.doMock('openai', () => ({
    default: class {
      chat = { completions: { create: async () => ({ choices: [{ message: { content } }] }) } };
    },
  }));
}

describe('not configured (no LLM_API_KEY)', () => {
  beforeEach(() => {
    vi.resetModules();
    delete process.env.LLM_API_KEY;
  });

  it('AI_ENABLED is false', async () => {
    const { AI_ENABLED } = await load();
    expect(AI_ENABLED).toBe(false);
  });

  it('empty candidate set short-circuits to []', async () => {
    const { classifyChallengeToIndicators } = await load();
    expect(await classifyChallengeToIndicators(challenge, [])).toEqual([]);
  });

  it('throws (never returns a fabricated guess) when candidates exist but no key', async () => {
    const { classifyChallengeToIndicators } = await load();
    await expect(classifyChallengeToIndicators(challenge, candidates)).rejects.toThrow(
      /LLM not configured/,
    );
  });
});

describe('AI path (mocked Kimi/OpenAI)', () => {
  beforeEach(() => {
    vi.resetModules();
    process.env.LLM_API_KEY = 'test-key';
  });

  it('drops hallucinated codes, clamps confidence, tags source=ai', async () => {
    mockOpenAI(
      JSON.stringify({
        suggestions: [
          { indicatorNumber: '9.9.9', confidence: 0.9, rationale: 'not a candidate' },
          { indicatorNumber: '1.4.1', confidence: 5, rationale: 'best fit' },
        ],
      }),
    );
    const { classifyChallengeToIndicators } = await load();
    const r = await classifyChallengeToIndicators(challenge, candidates);
    expect(r.map((x) => x.indicatorNumber)).toEqual(['1.4.1']); // 9.9.9 dropped
    expect(r[0].confidence).toBe(1); // clamped from 5
    expect(r[0].source).toBe('ai');
  });

  it('parses JSON wrapped in a ```json code fence', async () => {
    mockOpenAI(
      '```json\n{"suggestions":[{"indicatorNumber":"1.4.2","confidence":0.7,"rationale":"ok"}]}\n```',
    );
    const { classifyChallengeToIndicators } = await load();
    const r = await classifyChallengeToIndicators(challenge, candidates);
    expect(r).toHaveLength(1);
    expect(r[0].indicatorNumber).toBe('1.4.2');
  });

  it('propagates API errors instead of fabricating a result', async () => {
    vi.doMock('openai', () => ({
      default: class {
        chat = {
          completions: {
            create: async () => {
              throw new Error('boom');
            },
          },
        };
      },
    }));
    const { classifyChallengeToIndicators } = await load();
    await expect(classifyChallengeToIndicators(challenge, candidates)).rejects.toThrow('boom');
  });
});
