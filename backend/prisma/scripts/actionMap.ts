/**
 * Parser + typed accessor for Documentations/Master_CoGs_Action_Map.csv —
 * the CoGs "action map" that holds the EXPERT-assigned indicator for each
 * challenge (the `Indicators` column) and the full internal SDG code.
 *
 * Shared by:
 *   - importActionMap.ts   → creates real Challenge + ChallengeSdgMapping rows
 *   - classifyChallenges.ts (--eval) → uses the expert indicators as the gold set
 *
 * The CSV has one row per (challenge × SDG). A single challenge number can
 * appear under several SDGs, and a single (challenge, SDG) can list several
 * indicators (e.g. 11.5.1 / 11.5.2 / 11.5.3) — both are handled here.
 *
 * No CSV library: this file ships a small RFC-4180-ish parser (quoted fields,
 * embedded commas, doubled "" escapes) — enough for this well-formed file.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const ACTION_MAP_CSV = path.join(
  __dirname,
  '..',
  '..',
  '..',
  'Documentations',
  'Master_CoGs_Action_Map.csv',
);

/** Minimal CSV parser → array of rows, each an array of cell strings. */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          cell += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(cell);
      cell = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(cell);
      cell = '';
      if (row.some((c) => c.trim() !== '')) rows.push(row);
      row = [];
    } else {
      cell += ch;
    }
  }
  if (cell !== '' || row.length) {
    row.push(cell);
    if (row.some((c) => c.trim() !== '')) rows.push(row);
  }
  return rows;
}

export interface ActionMapRow {
  challengeNumber: number; // 1005
  sdgNumber: number; // this row's SDG (the "Primary SDG" column)
  title: string; // cleaned lesson title
  rawTitle: string;
  targetNumber: string; // "1.4"
  indicatorNumber: string; // "1.4.1"  ← expert indicator
  sdgCode: string; // "1.4.1.1005"  ← full internal code
  points: number;
  secondarySdgs: number[];
  evidence: string;
  impactMetric: string;
}

/** The SDG a challenge "belongs to", derived from its number (1005→1, 11010→11). */
export function homeSdgOf(challengeNumber: number): number {
  const s = String(challengeNumber);
  return s.length >= 5 ? parseInt(s.slice(0, 2), 10) : parseInt(s.slice(0, 1), 10);
}

function cleanTitle(raw: string): string {
  return raw.replace(/^\d+\.\d+\s+/, '').trim();
}

/** Parse the action map into typed rows. */
export function parseActionMap(csvPath: string = ACTION_MAP_CSV): ActionMapRow[] {
  const rows = parseCsv(fs.readFileSync(csvPath, 'utf8'));
  const header = rows[0].map((h) => h.trim());
  const col = (name: string) => header.indexOf(name);
  const iNum = col('Challenge Number');
  const iTitle = col('Lesson Title');
  const iPrimary = col('Primary SDG');
  const iSecondary = col('Secondary SDGs');
  const iTarget = col('Targets');
  const iIndicator = col('Indicators');
  const iPoints = col('Points');
  const iEvidence = col('Evidence Requirements');
  const iImpact = col('Impact Metric Suggestion');
  const iCode = col('SDG Code (Internal Use)');

  const out: ActionMapRow[] = [];
  for (const r of rows.slice(1)) {
    const rawTitle = (r[iTitle] ?? '').trim();
    const challengeNumber = parseInt((r[iNum] ?? '').trim(), 10);
    const sdgNumber = parseInt((r[iPrimary] ?? '').trim(), 10);
    const indicatorNumber = (r[iIndicator] ?? '').trim();
    if (!challengeNumber || !sdgNumber || !indicatorNumber) continue;
    out.push({
      challengeNumber,
      sdgNumber,
      title: cleanTitle(rawTitle),
      rawTitle,
      targetNumber: (r[iTarget] ?? '').trim(),
      indicatorNumber,
      sdgCode: (r[iCode] ?? '').trim(),
      points: parseInt((r[iPoints] ?? '0').trim(), 10) || 0,
      secondarySdgs: (r[iSecondary] ?? '')
        .split(/[;,]/)
        .map((x) => parseInt(x.trim(), 10))
        .filter((n) => !Number.isNaN(n)),
      evidence: (r[iEvidence] ?? '').trim(),
      impactMetric: (r[iImpact] ?? '').trim(),
    });
  }
  return out;
}

/**
 * Gold set: `${challengeNumber}|${sdgNumber}` → Set of expert indicator codes.
 * Used to score the AI classifier (does its pick fall in the expert set?).
 */
export function buildGoldSet(rows: ActionMapRow[] = parseActionMap()): Map<string, Set<string>> {
  const gold = new Map<string, Set<string>>();
  for (const r of rows) {
    const key = `${r.challengeNumber}|${r.sdgNumber}`;
    if (!gold.has(key)) gold.set(key, new Set());
    gold.get(key)!.add(r.indicatorNumber);
  }
  return gold;
}
