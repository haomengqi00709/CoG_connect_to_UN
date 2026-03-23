/**
 * Badge service
 * Checks completion and points thresholds after a UserChallenge is completed
 * and awards any newly earned badges.
 *
 * Called fire-and-forget from the complete endpoint — errors are logged but
 * never bubble up to the HTTP response.
 */
import { prisma } from '../config/prisma.js';

/**
 * Award any badges the user has newly become eligible for.
 * Idempotent — @@unique([userId, badgeId]) prevents duplicates.
 */
export async function checkAndAwardBadges(userId: string): Promise<void> {
  // Fetch user's current points and total completions in one query
  const [user, completionCount] = await Promise.all([
    prisma.user.findUnique({
      where: { id: userId },
      select: { sdgPoints: true },
    }),
    prisma.userChallenge.count({
      where: { userId, completed: true },
    }),
  ]);

  if (!user) return;

  const { sdgPoints } = user;

  // Find badges not yet awarded that the user now qualifies for
  const alreadyEarned = await prisma.userBadge.findMany({
    where: { userId },
    select: { badgeId: true },
  });
  const earnedIds = new Set(alreadyEarned.map((b) => b.badgeId));

  const eligible = await prisma.badge.findMany({
    where: {
      id: { notIn: [...earnedIds] },
      OR: [
        { pointsRequired: { lte: sdgPoints } },
        { completionsRequired: { lte: completionCount } },
      ],
    },
    select: { id: true, name: true },
  });

  if (eligible.length === 0) return;

  await prisma.userBadge.createMany({
    data: eligible.map((b) => ({ userId, badgeId: b.id })),
    skipDuplicates: true,
  });

  console.log(
    `🏅  Awarded ${eligible.length} badge(s) to user ${userId}: ` +
      eligible.map((b) => b.name).join(', '),
  );
}
