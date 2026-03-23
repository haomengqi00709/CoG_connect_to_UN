/**
 * Streak service
 * Updates UserStreak whenever a challenge is completed.
 *
 * Rules:
 *   - Same day as lastActivityAt  → streak already active, no change
 *   - Day after lastActivityAt    → increment currentStreak
 *   - Gap > 1 day (or first ever) → reset currentStreak to 1
 *   - Always update longestStreak if currentStreak > longestStreak
 *   - Always set lastActivityAt to today (UTC date, time zeroed)
 *
 * Called fire-and-forget — errors are logged but never bubble up.
 */
import { prisma } from '../config/prisma.js';

function toUTCDate(d: Date): Date {
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
}

function diffDays(a: Date, b: Date): number {
  return Math.round((toUTCDate(a).getTime() - toUTCDate(b).getTime()) / 86_400_000);
}

export async function updateStreak(userId: string): Promise<void> {
  const today = toUTCDate(new Date());

  const existing = await prisma.userStreak.findUnique({ where: { userId } });

  if (!existing) {
    // First ever completion
    await prisma.userStreak.create({
      data: { userId, currentStreak: 1, longestStreak: 1, lastActivityAt: today },
    });
    return;
  }

  const { currentStreak, longestStreak, lastActivityAt } = existing;

  let newCurrent: number;

  if (!lastActivityAt) {
    newCurrent = 1;
  } else {
    const diff = diffDays(today, lastActivityAt);
    if (diff === 0)
      newCurrent = currentStreak; // already active today
    else if (diff === 1)
      newCurrent = currentStreak + 1; // consecutive day
    else newCurrent = 1; // streak broken
  }

  await prisma.userStreak.update({
    where: { userId },
    data: {
      currentStreak: newCurrent,
      longestStreak: Math.max(longestStreak, newCurrent),
      lastActivityAt: today,
    },
  });
}
