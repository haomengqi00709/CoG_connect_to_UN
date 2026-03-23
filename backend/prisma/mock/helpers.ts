import type { PrismaClient } from '@prisma/client';

/** Return a random element from an array. */
export function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

/** Return n random unique elements from an array (no repeats). */
export function pickN<T>(arr: T[], n: number): T[] {
  return [...arr].sort(() => Math.random() - 0.5).slice(0, Math.min(n, arr.length));
}

/** Return true with probability p (0–1). */
export function chance(p: number): boolean {
  return Math.random() < p;
}

/** Random integer in [min, max] inclusive. */
export function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/** Random float rounded to `decimals` places in [min, max]. */
export function randFloat(min: number, max: number, decimals = 1): number {
  return parseFloat((min + Math.random() * (max - min)).toFixed(decimals));
}

/** Returns a Date `days` from now. */
export function future(days: number): Date {
  return new Date(Date.now() + days * 24 * 3600 * 1000);
}

/** Returns a Date `days` ago. */
export function past(days: number): Date {
  return new Date(Date.now() - days * 24 * 3600 * 1000);
}

/** Returns a random Date uniformly between `from` and `to`. */
export function dateBetween(from: Date, to: Date): Date {
  return new Date(from.getTime() + Math.random() * (to.getTime() - from.getTime()));
}

/**
 * Weighted random pick.
 * Items is an array of [value, weight] pairs.
 * Weights are relative — don't need to sum to any specific value.
 * Example: weightedPick([['a', 70], ['b', 20], ['c', 10]])
 */
export function weightedPick<T>(items: [T, number][]): T {
  const total = items.reduce((sum, [, w]) => sum + w, 0);
  let r = Math.random() * total;
  for (const [item, weight] of items) {
    r -= weight;
    if (r <= 0) return item;
  }
  return items[items.length - 1][0];
}

/**
 * Insert data in batches using createMany + skipDuplicates.
 * Logs progress to stdout on a single line.
 */
export async function batchInsert<T>(
  model: {
    createMany: (args: { data: T[]; skipDuplicates: boolean }) => Promise<{ count: number }>;
  },
  data: T[],
  batchSize: number,
  label: string,
): Promise<number> {
  let inserted = 0;
  for (let i = 0; i < data.length; i += batchSize) {
    const batch = data.slice(i, i + batchSize);
    const { count } = await model.createMany({ data: batch, skipDuplicates: true });
    inserted += count;
    process.stdout.write(
      `\r   ${label}: ${inserted.toLocaleString()} / ${data.length.toLocaleString()}`,
    );
  }
  process.stdout.write('\n');
  return inserted;
}

/**
 * Normalize a challenge code so all segments are numeric.
 * Alphabetic target suffixes (a→10, b→11, c→12, d→13, e→14) are converted
 * so the code passes the chk_challenge_code_format regex:
 *   ^([1-9]|1[0-7])\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,6}$
 */
export function normalizeCode(raw: string): string {
  return raw
    .split('.')
    .map((seg) => (/^[a-e]$/i.test(seg) ? String(seg.toLowerCase().charCodeAt(0) - 97 + 10) : seg))
    .join('.');
}
