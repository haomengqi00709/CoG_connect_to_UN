/**
 * Shared "suggest UN indicators for a challenge" helper — used by both the
 * public demo endpoint (POST /api/challenges/suggest-indicators) and the admin
 * endpoint (POST /api/admin/challenges/:id/suggest-indicators).
 *
 * Retrieval + LLM: for each SDG, pull that SDG's indicators as candidates and
 * ask the classifier (Kimi) to pick. Read-only — never persists.
 */
import type { PrismaClient } from '@prisma/client';
import {
  classifyChallengeToIndicators,
  mapChallengeOneShot,
  type IndicatorSuggestion,
} from './aiClassifier.service.js';

export interface SdgTarget {
  sdgNumber: number;
  sdgName?: string;
  targetNumber?: string;
}

export interface SdgSuggestion {
  sdgNumber: number;
  sdgName: string;
  suggestions: Array<IndicatorSuggestion & { description: string; metadataUrl: string | null }>;
}

/**
 * Official UN metadata document (definition + methodology) for an indicator.
 * e.g. "15.5.1" → .../Metadata-15-05-01.pdf, "16.b.1" → .../Metadata-16-0B-01.pdf.
 * Each segment is uppercased and zero-padded to 2 chars.
 */
export function unMetadataUrl(indicatorNumber: string): string | null {
  const parts = indicatorNumber.split('.');
  if (parts.length !== 3) return null;
  const pad = (p: string) => p.toUpperCase().padStart(2, '0');
  return `https://unstats.un.org/sdgs/metadata/files/Metadata-${pad(parts[0])}-${pad(parts[1])}-${pad(parts[2])}.pdf`;
}

/**
 * Fast auto (option "B"): ONE LLM call returns SDG(s) + indicator(s) directly,
 * then each indicator is VALIDATED against the real UN inventory in the DB —
 * invented/wrong codes are dropped. Same output shape as
 * suggestIndicatorsForChallenge, so callers/UI are unchanged.
 * Returns { data, dropped } where `dropped` counts hallucinated codes filtered out.
 */
export async function suggestIndicatorsOneShot(
  prisma: PrismaClient,
  opts: { title: string; description?: string; maxK?: number },
): Promise<{ data: SdgSuggestion[]; dropped: number }> {
  const { title, description = title, maxK = 3 } = opts;
  const mappings = await mapChallengeOneShot(title, description, maxK);

  const bySdg = new Map<number, SdgSuggestion>();
  let dropped = 0;
  for (const m of mappings) {
    // Source of truth: the indicator must exist in our seeded UN inventory.
    const ind = await prisma.indicator.findFirst({
      where: { indicatorNumber: m.indicatorNumber },
      select: { description: true, sdg: { select: { sdgNumber: true, name: true } } },
    });
    if (!ind) {
      dropped++; // hallucinated / non-existent code — drop it
      continue;
    }
    const sdgNumber = ind.sdg.sdgNumber; // trust the DB's SDG, not the model's claim
    if (!bySdg.has(sdgNumber))
      bySdg.set(sdgNumber, { sdgNumber, sdgName: ind.sdg.name, suggestions: [] });
    bySdg.get(sdgNumber)!.suggestions.push({
      indicatorNumber: m.indicatorNumber,
      confidence: m.confidence,
      rationale: m.rationale,
      source: 'ai',
      description: ind.description,
      metadataUrl: unMetadataUrl(m.indicatorNumber),
    });
  }
  return { data: [...bySdg.values()], dropped };
}

export async function suggestIndicatorsForChallenge(
  prisma: PrismaClient,
  opts: { title: string; description?: string; sdgTargets: SdgTarget[]; maxK?: number },
): Promise<SdgSuggestion[]> {
  const { title, description = title, sdgTargets, maxK = 3 } = opts;

  // Run the per-SDG classifications concurrently so N SDGs take ~one call's
  // time, not N × (an LLM call can be 20-40s).
  const results = await Promise.all(
    sdgTargets.map(async (st): Promise<SdgSuggestion | null> => {
      const sdg = await prisma.sDG.findUnique({
        where: { sdgNumber: st.sdgNumber },
        select: { id: true, name: true },
      });
      if (!sdg) return null;

      const inds = await prisma.indicator.findMany({
        where: { sdgId: sdg.id },
        select: {
          indicatorNumber: true,
          description: true,
          target: { select: { targetNumber: true } },
        },
      });
      const candidates = inds.map((i) => ({
        indicatorNumber: i.indicatorNumber,
        description: i.description,
        targetNumber: i.target.targetNumber,
      }));
      const descByNum = new Map(candidates.map((c) => [c.indicatorNumber, c.description]));

      const suggestions = await classifyChallengeToIndicators(
        {
          title,
          description,
          sdgNumber: st.sdgNumber,
          sdgName: st.sdgName ?? sdg.name,
          targetNumber: st.targetNumber,
        },
        candidates,
        maxK,
      );

      return {
        sdgNumber: st.sdgNumber,
        sdgName: sdg.name,
        suggestions: suggestions.map((s) => ({
          ...s,
          description: descByNum.get(s.indicatorNumber) ?? '',
          metadataUrl: unMetadataUrl(s.indicatorNumber),
        })),
      };
    }),
  );

  return results.filter((r): r is SdgSuggestion => r !== null);
}
