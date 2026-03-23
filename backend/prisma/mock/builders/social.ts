import type { PrismaClient } from '@prisma/client';
import { faker } from '@faker-js/faker';
import { Difficulty, VerificationStatus } from '@prisma/client';
import { CONFIG } from '../config.js';
import {
  pick,
  pickN,
  chance,
  randInt,
  randFloat,
  dateBetween,
  past,
  weightedPick,
  batchInsert,
} from '../helpers.js';

// ── Challenge type used across this file ──────────────────────────────────

export interface ChallengeForSocial {
  id: string;
  createdById: string;
  difficulty: Difficulty | null;
  isActive: boolean;
  deadline: Date;
  startDate: Date | null;
}

// ── Follow builder — power-law distribution ───────────────────────────────

export function buildFollows(users: { id: string }[], perUser: number) {
  const rows: { followerId: string; followingId: string }[] = [];
  const seen = new Set<string>();

  for (const user of users) {
    const actualCount = chance(0.1) ? Math.min(perUser * 3, users.length - 1) : perUser;
    const targets = pickN(
      users.filter((u) => u.id !== user.id),
      actualCount,
    );
    for (const target of targets) {
      const key = `${user.id}|${target.id}`;
      if (!seen.has(key)) {
        seen.add(key);
        rows.push({ followerId: user.id, followingId: target.id });
      }
    }
  }
  return rows;
}

// ── Like builder ──────────────────────────────────────────────────────────

export function buildLikes(
  users: { id: string }[],
  posts: { id: string; userId: string }[],
  perUser: number,
) {
  const rows: { userId: string; postId: string }[] = [];
  const seen = new Set<string>();

  for (const user of users) {
    const actualCount = weightedPick<number>([
      [Math.floor(perUser * 0.25), 20],
      [perUser, 50],
      [Math.floor(perUser * 2), 30],
    ]);
    const toLike = pickN(
      posts.filter((p) => p.userId !== user.id),
      actualCount,
    );
    for (const post of toLike) {
      const key = `${user.id}|${post.id}`;
      if (!seen.has(key)) {
        seen.add(key);
        rows.push({ userId: user.id, postId: post.id });
      }
    }
  }
  return rows;
}

// ── Comment builder ───────────────────────────────────────────────────────

const COMMENT_TEXTS = [
  'This is so inspiring — thank you for sharing!',
  'Amazing work, every action really does make a difference.',
  'I did something similar last month. Keep it up!',
  'This challenge completely changed my perspective.',
  'Just shared this with my community group.',
  'The SDGs need more advocates like you.',
  'Great work! Small steps lead to big change.',
  'I want to try this challenge too — looks achievable!',
  'This is exactly the kind of action we need more of.',
  'Incredible dedication. You are an inspiration!',
  'Thank you for being part of the solution.',
  'How can I join this initiative? Looks amazing.',
  'What was the hardest part of this challenge?',
  'How long did this take you? Planning to start mine next week.',
  'I tried a similar approach last year — the results were worth it.',
  'This is the kind of community action that makes real change happen.',
  'We need more people doing exactly this. Sharing widely.',
  'I love how you documented the whole process.',
  'The data behind this challenge is fascinating.',
  'Have you seen the latest UN report on this topic? Aligns perfectly.',
  'Pro tip: pair this with the weekly SDG digest for extra motivation.',
  'This pairs really well with the community challenge in SDG 13.',
  'Already told five friends to sign up — the more the merrier.',
  'Month three of tracking and the compounding effect is real.',
  'Completed this one twice now. Each time it gets easier.',
  'Love this! 🌍',
  'Keep going! Every action counts.',
  'This made my day.',
  'Powerful stuff.',
  'We are all in this together.',
];

export function buildComments(
  users: { id: string }[],
  posts: { id: string; userId: string; createdAt: Date }[],
  perUser: number,
) {
  const rows: {
    postId: string;
    userId: string;
    content: string;
    parentId?: string;
    createdAt: Date;
  }[] = [];

  for (const user of users) {
    const toPick = pickN(
      posts.filter((p) => p.userId !== user.id),
      perUser,
    );
    for (const post of toPick) {
      const createdAt = dateBetween(new Date(post.createdAt.getTime() + 60_000), new Date());
      rows.push({
        postId: post.id,
        userId: user.id,
        content: pick(COMMENT_TEXTS) + (chance(0.3) ? ' ' + faker.lorem.sentence() : ''),
        createdAt,
      });
    }
  }

  return rows;
}

// ── Rejection reasons ─────────────────────────────────────────────────────

const REJECTION_REASONS = [
  'Proof image unclear or insufficient',
  'Activity does not meet challenge requirements',
  'Duplicate submission',
  'Insufficient evidence provided',
  'Location data does not match claimed activity',
  'Challenge already completed maximum allowed times',
  'Activity occurred outside the valid timeframe',
];

const IMPACT_DESCRIPTIONS = [
  'Completed the full activity as described in the challenge.',
  'Exceeded the target by approximately 20%.',
  'Community involvement significantly exceeded expectations.',
  'Used sustainable and locally sourced materials throughout.',
  'Documented the entire process with photos and notes.',
  'Collaborated with community members beyond the requirement.',
  'Applied learnings from the previous challenge to improve results.',
  null,
  null,
  null,
];

const CHALLENGE_NOTES = [
  'Great experience — will definitely do again.',
  'Harder than expected but very rewarding.',
  'Used only local resources and volunteers.',
  'Part of a larger neighbourhood initiative.',
  'Inspired by a friend who completed it last month.',
  null,
  null,
  null,
];

const QUANTITY_RANGE: Record<string, [number, number]> = {
  VERY_EASY: [1, 10],
  EASY: [5, 50],
  MEDIUM: [10, 100],
  HARD: [50, 300],
  VERY_HARD: [100, 500],
};

const CITY_LOCATIONS = [
  { city: 'Toronto', lat: 43.65, lng: -79.38 },
  { city: 'New York', lat: 40.71, lng: -74.01 },
  { city: 'London', lat: 51.51, lng: -0.12 },
  { city: 'Sydney', lat: -33.87, lng: 151.21 },
  { city: 'Nairobi', lat: -1.29, lng: 36.82 },
  { city: 'Mumbai', lat: 19.08, lng: 72.88 },
  { city: 'São Paulo', lat: -23.55, lng: -46.63 },
  { city: 'Berlin', lat: 52.52, lng: 13.4 },
  { city: 'Lagos', lat: 6.52, lng: 3.38 },
  { city: 'Tokyo', lat: 35.68, lng: 139.69 },
  { city: 'Vancouver', lat: 49.28, lng: -123.12 },
  { city: 'Cape Town', lat: -33.93, lng: 18.42 },
];

// ── UserChallenge builder ─────────────────────────────────────────────────

function hex(length: number): string {
  return faker.string.hexadecimal({ length, casing: 'lower' }).replace(/^0x/, '');
}

export function buildUserChallenges(
  users: { id: string }[],
  challenges: ChallengeForSocial[],
  perUser: number,
) {
  const now = new Date();
  const eligible = challenges.filter(
    (c) => c.isActive && c.deadline > now && (c.startDate === null || c.startDate <= now),
  );

  type UCRow = {
    userId: string;
    challengeId: string;
    completed: boolean;
    completedAt: Date | null;
    joinedAt: Date;
    verificationStatus: VerificationStatus;
    verifiedBy: string | null;
    verifiedAt: Date | null;
    verificationNotes: string | null;
    rejectionReason: string | null;
    rejectedBy: string | null;
    rejectedAt: Date | null;
    blockchainTxId: string | null;
    blockchainBlock: bigint | null;
    blockchainChainId: number | null;
    blockchainConfirmedAt: Date | null;
    blockchainTokenId: string | null;
    quantity: number | null;
    impactDescription: string | null;
    notes: string | null;
    latitude: number | null;
    longitude: number | null;
    location: string | null;
    proofHash: string | null;
  };

  const rows: UCRow[] = [];
  const seen = new Set<string>();

  for (const user of users) {
    const toJoin = pickN(
      eligible.filter((c) => c.createdById !== user.id),
      perUser,
    );

    for (const ch of toJoin) {
      const key = `${user.id}|${ch.id}`;
      if (seen.has(key)) continue;
      seen.add(key);

      const completed = chance(0.55);
      const completedAt = completed ? dateBetween(past(365), now) : null;
      const joinedAt = completedAt
        ? new Date(completedAt.getTime() - randInt(1, 14) * 24 * 3600 * 1000)
        : dateBetween(past(90), now);

      let status: VerificationStatus;
      let verifiedBy: string | null = null;
      let verifiedAt: Date | null = null;
      let verificationNotes: string | null = null;
      let rejectionReason: string | null = null;
      let rejectedBy: string | null = null;
      let rejectedAt: Date | null = null;
      let blockchainTxId: string | null = null;
      let blockchainBlock: bigint | null = null;
      let blockchainChainId: number | null = null;
      let blockchainConfirmedAt: Date | null = null;
      let blockchainTokenId: string | null = null;
      let proofHash: string | null = null;

      if (!completed) {
        status = VerificationStatus.PENDING;
      } else {
        status = weightedPick<VerificationStatus>([
          [VerificationStatus.PENDING, 35],
          [VerificationStatus.VERIFIED, 35],
          [VerificationStatus.REJECTED, 10],
          [VerificationStatus.BLOCKCHAIN_PENDING, 10],
          [VerificationStatus.BLOCKCHAIN_CONFIRMED, 7],
          [VerificationStatus.BLOCKCHAIN_TAMPERED, 3],
        ]);

        if (
          status === VerificationStatus.VERIFIED ||
          status === VerificationStatus.BLOCKCHAIN_CONFIRMED
        ) {
          proofHash = hex(64);
        }

        if (status === VerificationStatus.VERIFIED) {
          const verifier = pick(users);
          verifiedBy = verifier.id;
          verifiedAt = new Date(completedAt!.getTime() + randInt(1, 72) * 3600 * 1000);
          verificationNotes = chance(0.4) ? 'Evidence verified and meets all requirements.' : null;
        }

        if (status === VerificationStatus.REJECTED) {
          const rejector = pick(users);
          rejectedBy = rejector.id;
          rejectedAt = new Date(completedAt!.getTime() + randInt(1, 48) * 3600 * 1000);
          rejectionReason = pick(REJECTION_REASONS);
        }

        if (
          status === VerificationStatus.BLOCKCHAIN_CONFIRMED ||
          status === VerificationStatus.BLOCKCHAIN_TAMPERED
        ) {
          blockchainTxId = '0x' + hex(64);
          blockchainBlock = BigInt(faker.number.int({ min: 40_000_000, max: 55_000_000 }));
          blockchainChainId = 137;
          blockchainConfirmedAt = new Date(completedAt!.getTime() + randInt(1, 24) * 3600 * 1000);
          blockchainTokenId = String(faker.number.int({ min: 1, max: 99_999 }));
        }
      }

      let quantity: number | null = null;
      if (completed && chance(0.7)) {
        const [qMin, qMax] = QUANTITY_RANGE[ch.difficulty ?? 'MEDIUM'] ?? [5, 50];
        quantity = randFloat(qMin, qMax, 1);
      }

      let latitude: number | null = null;
      let longitude: number | null = null;
      let location: string | null = null;

      if (completed && chance(0.3)) {
        const city = pick(CITY_LOCATIONS);
        latitude = parseFloat((city.lat + (Math.random() - 0.5) * 0.2).toFixed(4));
        longitude = parseFloat((city.lng + (Math.random() - 0.5) * 0.2).toFixed(4));
        location = city.city;
      }

      rows.push({
        userId: user.id,
        challengeId: ch.id,
        completed,
        completedAt,
        joinedAt,
        verificationStatus: status,
        verifiedBy,
        verifiedAt,
        verificationNotes,
        rejectionReason,
        rejectedBy,
        rejectedAt,
        blockchainTxId,
        blockchainBlock,
        blockchainChainId,
        blockchainConfirmedAt,
        blockchainTokenId,
        quantity,
        impactDescription: completed ? pick(IMPACT_DESCRIPTIONS) : null,
        notes: completed && chance(0.4) ? pick(CHALLENGE_NOTES) : null,
        latitude,
        longitude,
        location,
        proofHash,
      });
    }
  }
  return rows;
}

// ── Seed social data ──────────────────────────────────────────────────────

export async function seedSocial(
  prisma: PrismaClient,
  users: { id: string }[],
  posts: { id: string; userId: string; createdAt: Date }[],
  challenges: ChallengeForSocial[],
  phase: 1 | 2,
) {
  // Phase 1 has per-user rates; Phase 2 uses total-based batch seeding
  const p1 = CONFIG.PHASE1;
  const followsPerUser = phase === 1 ? p1.FOLLOWS_PER_USER : 10;
  const likesPerUser = phase === 1 ? p1.LIKES_PER_USER : 20;
  const commentsPerUser = phase === 1 ? p1.COMMENTS_PER_USER : 5;
  const challengesPerUser = phase === 1 ? p1.CHALLENGES_PER_USER : 5;

  console.log('   Building follows...');
  const followRows = buildFollows(users, followsPerUser);
  await batchInsert(prisma.follow, followRows, CONFIG.BATCH_SIZE, 'Follows');

  console.log('   Building likes...');
  const likeRows = buildLikes(users, posts, likesPerUser);
  await batchInsert(prisma.like, likeRows, CONFIG.BATCH_SIZE, 'Likes');

  console.log('   Building comments...');
  const commentRows = buildComments(users, posts, commentsPerUser);
  await batchInsert(prisma.comment, commentRows, CONFIG.BATCH_SIZE, 'Comments');

  // Comment replies — second pass (20% of inserted comments get a reply)
  const insertedComments = await prisma.comment.findMany({
    where: { parentId: null, author: { email: { endsWith: '@example.com' } } },
    select: { id: true, postId: true, userId: true, createdAt: true },
  });
  const replyRows: {
    postId: string;
    userId: string;
    parentId: string;
    content: string;
    createdAt: Date;
  }[] = [];
  for (const comment of insertedComments) {
    if (!chance(0.2)) continue;
    const replyAuthor = pick(users.filter((u) => u.id !== comment.userId));
    replyRows.push({
      postId: comment.postId,
      userId: replyAuthor.id,
      parentId: comment.id,
      content: pick(COMMENT_TEXTS) + (chance(0.3) ? ' ' + faker.lorem.sentence() : ''),
      createdAt: new Date(comment.createdAt.getTime() + randInt(5, 120) * 60_000),
    });
  }
  if (replyRows.length > 0) {
    await batchInsert(prisma.comment, replyRows, CONFIG.BATCH_SIZE, 'Comment replies');
  }

  console.log('   Building user challenges...');
  const ucRows = buildUserChallenges(users, challenges, challengesPerUser);
  await batchInsert(prisma.userChallenge, ucRows, CONFIG.BATCH_SIZE, 'UserChallenges');

  return {
    follows: followRows.length,
    likes: likeRows.length,
    comments: commentRows.length,
    replies: replyRows.length,
    userChallenges: ucRows.length,
  };
}
