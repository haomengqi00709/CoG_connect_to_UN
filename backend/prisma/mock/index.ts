/**
 * Mock data seed — modular script.
 *
 * Usage:
 *   pnpm prisma:mock            — add mock data (idempotent)
 *   pnpm prisma:mock --reset    — wipe @example.com rows first, then re-seed
 *
 * Run order (dependency-safe):
 *   1. Page layouts
 *   2. VIP users  (Nishitha + Tammy)
 *   3. Regular users
 *   4. SDG subscriptions (from assignedSdg)
 *   5. Challenges + SDG mappings
 *   6. Posts + PostImages
 *   7. Follows / Likes / Comments + Replies / UserChallenges
 *   8. Research (papers, lessons, submissions, feed events)
 *   9. Challenge ↔ Research / Lesson links
 *  10. Audit log entries
 *  11. Refresh materialized views
 *  12. Badge awards + streak init
 *
 * Prerequisites:
 *   pnpm prisma:seed   — must run first to create SDGs, Targets, PageLayouts
 *
 * Schema-change workflow:
 *   1. Edit schema.prisma → run `pnpm prisma:generate`
 *   2. TypeScript will highlight every field that changed in this file
 *   3. Fix the highlighted builders → re-run `pnpm prisma:mock --reset`
 */

import { PrismaClient } from '@prisma/client';
import { faker } from '@faker-js/faker';
import { CONFIG } from './config.js';
import { hashPassword, seedVipUsers, seedRegularUsers } from './builders/users.js';
import { seedChallenges } from './builders/challenges.js';
import { seedLayouts } from './builders/layouts.js';
import { seedPosts } from './builders/posts.js';
import { seedSocial } from './builders/social.js';
import { seedResearch } from './builders/research.js';
import { pick, chance, dateBetween, past } from './helpers.js';

const prisma = new PrismaClient();
const RESET = process.argv.includes('--reset');
const PHASE = CONFIG.PHASE;

// ── Reset helper ────────────────────────────────────────────────────────────
// Deletes only rows tied to @example.com users — safe against real data.

async function resetMockData() {
  console.log('🗑  Resetting mock data (@example.com rows only)...');
  const filter = { email: { endsWith: '@example.com' } };

  const exampleUserIds = (await prisma.user.findMany({ where: filter, select: { id: true } })).map(
    (u) => u.id,
  );
  if (exampleUserIds.length > 0) {
    await prisma.auditLog.deleteMany({ where: { changedBy: { in: exampleUserIds } } });
  }

  await prisma.userSdgSubscription.deleteMany({ where: { user: filter } });

  await prisma.feedPublishEvent.deleteMany({});
  await prisma.expertSubmission.deleteMany({ where: { user: filter } });
  await prisma.lesson.deleteMany({ where: { researchPaper: { uploadedBy: filter } } });
  await prisma.researchPaper.deleteMany({ where: { uploadedBy: filter } });

  await prisma.like.deleteMany({ where: { user: filter } });
  await prisma.comment.deleteMany({ where: { author: filter } });
  await prisma.userChallenge.deleteMany({ where: { user: filter } });
  await prisma.follow.deleteMany({ where: { follower: filter } });
  await prisma.postImage.deleteMany({ where: { post: { author: filter } } });
  await prisma.post.deleteMany({ where: { author: filter } });
  await prisma.challengeSdgMapping.deleteMany({ where: { challenge: { createdBy: filter } } });
  await prisma.challenge.deleteMany({ where: { createdBy: filter } });
  await prisma.user.deleteMany({ where: filter });

  console.log('   Done.\n');
}

// ── Main ────────────────────────────────────────────────────────────────────

async function main() {
  console.log(`\n🌱 SDG Dashboard mock seed — Phase ${PHASE}\n`);

  const sdgCount = await prisma.sDG.count();
  if (sdgCount === 0) throw new Error('No SDGs found. Run `pnpm prisma:seed` first.');
  const targetCount = await prisma.target.count();
  if (targetCount === 0) throw new Error('No Targets found. Run `pnpm prisma:seed` first.');

  if (RESET) await resetMockData();

  // ── 1. Page layouts ──────────────────────────────────────────────────────
  console.log('📐  Seeding page layouts...');
  const layoutCount = await seedLayouts(prisma);
  console.log(`   Layouts: ${layoutCount} pages + ${layoutCount} USER-type overrides\n`);

  // ── 2. Password ──────────────────────────────────────────────────────────
  console.log('🔑  Hashing shared password...');
  const passwordHash = await hashPassword();

  // ── 3. VIP users ─────────────────────────────────────────────────────────
  console.log('👑  Creating VIP users (Nishitha Anil + Tammy Lewis)...');
  const vipUsers = await seedVipUsers(prisma, passwordHash);
  const nishitha = vipUsers.find((u) => u.email === 'nishitha@example.com')!;
  console.log(`   ${vipUsers.map((u) => u.email).join(', ')}\n`);

  // ── 4. Regular users ─────────────────────────────────────────────────────
  const regularCount = PHASE === 1 ? CONFIG.PHASE1.REGULAR_USERS : CONFIG.PHASE2.REGULAR_USERS;
  console.log(`👤  Creating ${regularCount.toLocaleString()} regular users...`);
  const regularUsers = await seedRegularUsers(
    prisma,
    regularCount,
    passwordHash,
    CONFIG.BATCH_SIZE,
  );
  const allUsers = [...vipUsers, ...regularUsers].map((u) => ({ id: u.id }));
  console.log(`   Created: ${regularUsers.length.toLocaleString()}\n`);

  // ── 5. SDG subscriptions (from each user's assignedSdg) ─────────────────
  console.log('🌍  Seeding SDG subscriptions...');
  const allSdgsForSub = await prisma.sDG.findMany({ select: { id: true, sdgNumber: true } });
  const sdgByNumber = new Map(allSdgsForSub.map((s) => [s.sdgNumber, s.id]));
  const usersWithSdg = await prisma.user.findMany({
    where: { email: { endsWith: '@example.com' } },
    select: { id: true, assignedSdg: true },
  });
  const subRows = usersWithSdg.flatMap((u) =>
    u.assignedSdg
      .map((num) => ({ userId: u.id, sdgId: sdgByNumber.get(num)! }))
      .filter((r) => r.sdgId),
  );
  await prisma.userSdgSubscription.createMany({ data: subRows, skipDuplicates: true });
  console.log(`   Subscriptions: ${subRows.length.toLocaleString()}\n`);

  // ── 6. Challenges ────────────────────────────────────────────────────────
  console.log('🏆  Generating challenges from UN targets...');
  const challengeCount = await seedChallenges(prisma, nishitha.id);
  console.log(`   Inserted: ${challengeCount.toLocaleString()}\n`);

  const challenges = await prisma.challenge.findMany({
    select: {
      id: true,
      createdById: true,
      difficulty: true,
      isActive: true,
      deadline: true,
      startDate: true,
    },
  });

  // ── 7. Posts ─────────────────────────────────────────────────────────────
  console.log('📝  Creating posts + images...');
  const posts = await seedPosts(prisma, allUsers, challenges, PHASE);
  console.log(`   Posts: ${posts.length.toLocaleString()}\n`);

  // ── 8. Social interactions ───────────────────────────────────────────────
  console.log('🤝  Creating social interactions...');
  const social = await seedSocial(prisma, allUsers, posts, challenges, PHASE);
  console.log();

  // ── 8b. Boost VIP completions so they stay at the top of the leaderboard ───
  // Give each VIP a large set of verified completions spread over the last year.
  console.log('🏆  Boosting VIP challenge completions...');
  const eligibleForVip = challenges.filter(
    (c) =>
      c.isActive && c.deadline > new Date() && (c.startDate === null || c.startDate <= new Date()),
  );
  const vipCompletionTarget = Math.min(80, eligibleForVip.length);
  for (const vipUser of vipUsers) {
    const toComplete = eligibleForVip.slice(0, vipCompletionTarget);
    for (const ch of toComplete) {
      // Compute dates that satisfy all constraints:
      //   chk_joined_before_completed : joinedAt < completedAt
      //   chk_verified_consistency    : VERIFIED requires verifiedBy + verifiedAt non-null
      const completedAt = new Date(Date.now() - Math.random() * 300 * 24 * 3600 * 1000);
      const joinedAt = new Date(
        completedAt.getTime() - (10 + Math.random() * 30) * 24 * 3600 * 1000,
      );
      const verifiedAt = new Date(completedAt.getTime() + (1 + Math.random() * 48) * 3600 * 1000);
      await prisma.userChallenge.upsert({
        where: { userId_challengeId: { userId: vipUser.id, challengeId: ch.id } },
        update: {
          completed: true,
          verificationStatus: 'VERIFIED',
          verifiedBy: vipUser.id,
          verifiedAt,
        },
        create: {
          userId: vipUser.id,
          challengeId: ch.id,
          completed: true,
          completedAt,
          joinedAt,
          verificationStatus: 'VERIFIED',
          verifiedBy: vipUser.id,
          verifiedAt,
        },
      });
    }
  }
  console.log(`   VIP completions: ${vipCompletionTarget} each\n`);

  // ── 9. Research ──────────────────────────────────────────────────────────
  console.log('📄  Seeding research content...');
  const expertUserIds = (
    await prisma.user.findMany({
      where: { userType: { in: ['EXPERT', 'ADMIN', 'ANALYST'] }, deletedAt: null },
      select: { id: true },
    })
  ).map((u) => u.id);
  const research = await seedResearch(prisma, expertUserIds, 25);
  console.log(
    `   Papers: ${research.papers}, Lessons: ${research.lessons}, Submissions: ${research.submissions}, Feed events: ${research.feedEvents}\n`,
  );

  // ── 10. Challenge ↔ Research / Lesson links ──────────────────────────────
  console.log('🔗  Linking challenges to research papers and lessons...');
  const [publishedPapers, publishedLessons, activeChallenges] = await Promise.all([
    prisma.researchPaper.findMany({ where: { status: 'PUBLISHED' }, select: { id: true } }),
    prisma.lesson.findMany({
      where: { status: 'PUBLISHED' },
      select: { id: true, researchPaperId: true },
    }),
    prisma.challenge.findMany({
      where: { isActive: true, researchPaperId: null },
      select: { id: true },
      take: 200,
    }),
  ]);
  let linkedPapers = 0,
    linkedLessons = 0;
  for (const ch of activeChallenges) {
    if (publishedPapers.length > 0 && chance(0.15)) {
      await prisma.challenge.update({
        where: { id: ch.id },
        data: { researchPaperId: pick(publishedPapers).id },
      });
      linkedPapers++;
    } else if (publishedLessons.length > 0 && chance(0.08)) {
      await prisma.challenge.update({
        where: { id: ch.id },
        data: { lessonId: pick(publishedLessons).id },
      });
      linkedLessons++;
    }
  }
  console.log(`   Papers linked: ${linkedPapers}, Lessons linked: ${linkedLessons}\n`);

  // ── 11. Audit log entries ────────────────────────────────────────────────
  console.log('📋  Creating audit log entries...');
  const auditUserIds = allUsers.map((u) => u.id);

  const verifiedUCs = await prisma.userChallenge.findMany({
    where: { verificationStatus: { in: ['VERIFIED', 'REJECTED'] } },
    select: {
      id: true,
      verifiedBy: true,
      rejectedBy: true,
      verificationStatus: true,
      verifiedAt: true,
      rejectedAt: true,
    },
    take: 150,
  });

  const auditRows: {
    tableName: string;
    recordId: string;
    action: string;
    changedBy: string | null;
    createdAt: Date;
  }[] = [];

  for (const uc of verifiedUCs) {
    if (uc.verificationStatus === 'VERIFIED' && uc.verifiedBy) {
      auditRows.push({
        tableName: 'UserChallenge',
        recordId: uc.id,
        action: 'VERIFY',
        changedBy: uc.verifiedBy,
        createdAt: uc.verifiedAt ?? new Date(),
      });
    } else if (uc.verificationStatus === 'REJECTED' && uc.rejectedBy) {
      auditRows.push({
        tableName: 'UserChallenge',
        recordId: uc.id,
        action: 'REJECT',
        changedBy: uc.rejectedBy,
        createdAt: uc.rejectedAt ?? new Date(),
      });
    }
  }

  const flaggedPosts = await prisma.post.findMany({
    where: { isFlagged: true },
    select: { id: true, createdAt: true },
    take: 30,
  });
  for (const post of flaggedPosts) {
    auditRows.push({
      tableName: 'Post',
      recordId: post.id,
      action: 'FLAG',
      changedBy: pick(auditUserIds),
      createdAt: dateBetween(post.createdAt, new Date()),
    });
  }

  const someUsers = await prisma.user.findMany({
    where: { email: { endsWith: '@example.com' } },
    select: { id: true, createdAt: true },
    take: 50,
  });
  for (const u of someUsers) {
    if (chance(0.3)) {
      auditRows.push({
        tableName: 'User',
        recordId: u.id,
        action: 'UPDATE',
        changedBy: u.id,
        createdAt: dateBetween(u.createdAt, new Date()),
      });
    }
  }

  if (auditRows.length > 0) {
    for (let i = 0; i < auditRows.length; i += 200) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      await prisma.auditLog.createMany({ data: auditRows.slice(i, i + 200) as any });
    }
  }
  console.log(`   Audit entries: ${auditRows.length}\n`);

  // ── 12. Refresh materialized views ──────────────────────────────────────
  console.log('🔄  Refreshing materialized views...');
  await prisma.$executeRawUnsafe('REFRESH MATERIALIZED VIEW vw_user_leaderboard');
  await prisma.$executeRawUnsafe('REFRESH MATERIALIZED VIEW vw_sdg_summary');

  // ── 13. Award badges + init streaks ─────────────────────────────────────
  console.log('🏅  Awarding badges and initialising streaks...');
  const completedUserIds = [
    ...new Set(
      (
        await prisma.userChallenge.findMany({
          where: { completed: true },
          select: { userId: true },
        })
      ).map((uc) => uc.userId),
    ),
  ];
  const allBadges = await prisma.badge.findMany();
  for (const userId of completedUserIds) {
    const [user, completions, earned] = await Promise.all([
      prisma.user.findUnique({ where: { id: userId }, select: { sdgPoints: true } }),
      prisma.userChallenge.count({ where: { userId, completed: true } }),
      prisma.userBadge
        .findMany({ where: { userId }, select: { badgeId: true } })
        .then((r) => new Set(r.map((x) => x.badgeId))),
    ]);
    const toAward = allBadges.filter((b) => {
      if (earned.has(b.id)) return false;
      if (b.pointsRequired != null && (user?.sdgPoints ?? 0) < b.pointsRequired) return false;
      if (b.completionsRequired != null && completions < b.completionsRequired) return false;
      return true;
    });
    if (toAward.length > 0) {
      await prisma.userBadge.createMany({
        data: toAward.map((b) => ({ userId, badgeId: b.id })),
        skipDuplicates: true,
      });
    }
    await prisma.userStreak.upsert({
      where: { userId },
      update: {},
      create: {
        userId,
        currentStreak: completions > 0 ? Math.min(completions, 7) : 0,
        longestStreak: completions > 0 ? Math.min(completions, 30) : 0,
      },
    });
  }
  console.log(`   Badges awarded across ${completedUserIds.length} users.\n`);

  // ── Summary ──────────────────────────────────────────────────────────────
  console.log('─'.repeat(55));
  console.log('✅  Mock seed complete!\n');
  console.log(`   Phase:              ${PHASE}`);
  console.log(`   Page layouts:       ${layoutCount} (+ ${layoutCount} USER-type overrides)`);
  console.log(
    `   Total users:        ${allUsers.length.toLocaleString()} (${vipUsers.length} VIP + ${regularUsers.length} regular)`,
  );
  console.log(`   SDG subscriptions:  ${subRows.length.toLocaleString()}`);
  console.log(`   Challenges:         ${challengeCount.toLocaleString()}`);
  console.log(`   Posts:              ${posts.length.toLocaleString()}`);
  console.log(`   Follows:            ${social.follows.toLocaleString()}`);
  console.log(`   Likes:              ${social.likes.toLocaleString()}`);
  console.log(
    `   Comments:           ${social.comments.toLocaleString()} (+ ${social.replies.toLocaleString()} replies)`,
  );
  console.log(`   UserChallenges:     ${social.userChallenges.toLocaleString()}`);
  console.log(
    `   Research:           ${research.papers} papers, ${research.lessons} lessons, ${research.submissions} submissions`,
  );
  console.log(`   Challenge links:    ${linkedPapers} → papers, ${linkedLessons} → lessons`);
  console.log(`   Audit entries:      ${auditRows.length}`);
  console.log('\n   Login credentials: any @example.com email  /  Cogs2024!');
  console.log('─'.repeat(55) + '\n');
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
