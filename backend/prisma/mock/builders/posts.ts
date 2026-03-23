import type { PrismaClient } from '@prisma/client';
import { faker } from '@faker-js/faker';
import { PostVisibility } from '@prisma/client';
import { CONFIG, unsplashUrl } from '../config.js';
import { pick, pickN, chance, randInt, dateBetween, past, batchInsert } from '../helpers.js';

// ── Post captions — 50 SDG-themed entries ─────────────────────────────────

const CAPTIONS = [
  // Climate & Energy
  'Just completed my 30-day sustainability challenge! Every small action counts.',
  'Switched to solar energy at home. The future is renewable!',
  'Cycled to work for the whole week. Sustainable cities need sustainable citizens.',
  'Reduced my household carbon footprint by 30% this quarter.',
  'Attended a workshop on climate resilience. Education is our most powerful tool.',
  'Made my household 100% renewable energy. Small steps, big impact.',
  'Installed a rainwater collection system — clean water starts at home.',
  'Cut single-use plastic from my daily routine. The oceans will thank us.',
  "Started tracking my energy usage. You can't improve what you don't measure.",
  'Turned off standby power across the house — 10% energy saving from one habit.',
  // Nature & Land
  'Planted 10 trees this weekend with my community. The planet needs all of us.',
  'Spent the morning volunteering at the local food bank. Zero hunger starts with us.',
  'Cleaned up 2kg of plastic from the beach. Life below water depends on our actions.',
  'Joined a community garden. Fresh food, fresh air, fresh connections.',
  'Composting household waste for three months straight. Closing the nutrient loop.',
  'Restored a degraded patch of land near the river. Life on land matters.',
  'Counted bird species in the local park for the citizen science survey.',
  // Social & Equality
  "Donated to a women's education fund. Quality education changes everything.",
  "Advocated for fair wages at today's town hall. Decent work for all.",
  'Collaborated with a social enterprise focused on reducing inequality.',
  'Joined the peace march today. Justice and strong institutions matter.',
  'Volunteered at the local health clinic. Good health is a human right.',
  'Supported a refugee education programme this month. Education is a right, not a privilege.',
  'Mentored a young person from an underrepresented background today.',
  'Hosted a community dialogue on gender equality in the workplace.',
  // Food & Water
  'Reduced my water usage by 40% this month. Clean water is not infinite.',
  'Supporting local farmers at the weekend market. Zero hunger together.',
  'Started a zero-waste lunch challenge at the office. The results are stunning.',
  'Grew my first vegetables at home — nothing tastes better than food you grew yourself.',
  'Raised funds for a clean water project in East Africa. Every drop counts.',
  // Innovation & Economy
  'Completed a digital literacy course. Industry and innovation for all.',
  'Reading about marine conservation tonight. Our oceans need our voice.',
  'Attending a global partnership summit for sustainable development goals.',
  'Launched a community recycling programme with 20 households so far.',
  'Just finished a circular economy workshop. The future is reuse, not waste.',
  'Partnered with three local businesses on a sustainability pact.',
  // Community & Action
  'Started composting! Responsible consumption means closing the loop.',
  "Shared this week's challenge with 15 friends. The network effect is real.",
  'Just hit 100 SDG points this month! Consistency beats perfection.',
  'Organised a community clean-up — 50 volunteers, 120kg of waste collected.',
  'Completed my 10th challenge of the year. Small actions compound.',
  'Three months of impact tracked. The data tells a story worth telling.',
  'Celebrated our neighbourhood going plastic-bag-free today.',
  "Running my second sustainability challenge this quarter. Can't stop now.",
  // Health & Wellbeing
  'Joined a local mental health awareness walk. Good health is holistic.',
  'Replaced my car commute with cycling — better for me and the planet.',
  'Plant-based for 30 days: lower footprint, more energy, no regrets.',
  'Organised a free health check camp in our community. Health is wealth.',
  'Built a community meditation garden. Wellbeing starts in nature.',
];

// ── Post builder ───────────────────────────────────────────────────────────

export function buildPost(
  userId: string,
  sdgId: string | null,
  challengeId: string | null,
  createdAt: Date,
) {
  const isChallengePost = challengeId !== null;
  return {
    userId,
    sdgId,
    caption: pick(CAPTIONS) + (chance(0.4) ? ' ' + faker.lorem.sentence() : ''),
    visibility: chance(0.88) ? PostVisibility.PUBLIC : PostVisibility.PRIVATE,
    isChallengePost,
    challengeId: challengeId ?? undefined,
    isEdited: chance(0.1),
    isFlagged: !isChallengePost && chance(0.02), // challenge posts are not flagged
    isHidden: !isChallengePost && chance(0.01),
    createdAt,
  };
}

// ── PostImage builder ──────────────────────────────────────────────────────

export function buildPostImages(postId: string, count: number) {
  const photoIds = pickN([...CONFIG.UNSPLASH_PHOTO_IDS], count);
  return photoIds.map((photoId, i) => ({
    postId,
    key: `mock/unsplash/${photoId}.jpg`,
    url: unsplashUrl(photoId),
    displayOrder: i,
  }));
}

// ── Seed posts ─────────────────────────────────────────────────────────────

export async function seedPosts(
  prisma: PrismaClient,
  users: { id: string }[],
  challenges: { id: string }[],
  phase: 1 | 2,
): Promise<{ id: string; userId: string; createdAt: Date }[]> {
  const cfg = phase === 1 ? CONFIG.PHASE1 : CONFIG.PHASE2;
  const allSdgs = await prisma.sDG.findMany({ select: { id: true } });

  const postData = [];
  const imageData = [];

  // Spread posts across the last 6 months for temporal variety in the feed
  const windowStart = past(180);

  for (const user of users) {
    const count = randInt(cfg.POSTS_PER_USER_MIN, cfg.POSTS_PER_USER_MAX);
    for (let i = 0; i < count; i++) {
      const sdgId = chance(0.7) ? pick(allSdgs).id : null;
      const createdAt = dateBetween(windowStart, new Date());
      // ~30% of posts are challenge posts (requires at least one challenge to exist)
      const challengeId = challenges.length > 0 && chance(0.3) ? pick(challenges).id : null;
      postData.push(buildPost(user.id, sdgId, challengeId, createdAt));
    }
  }

  console.log(`   Building ${postData.length.toLocaleString()} posts...`);
  const posts = await Promise.all(
    postData.map((d) =>
      prisma.post.create({ data: d, select: { id: true, userId: true, createdAt: true } }),
    ),
  );

  // Attach images to ~70% of posts
  for (const post of posts) {
    if (chance(0.7)) {
      const maxImgs = 'IMAGES_PER_POST' in cfg ? (cfg as typeof CONFIG.PHASE1).IMAGES_PER_POST : 2;
      const imgCount = randInt(1, Math.min(3, maxImgs));
      imageData.push(...buildPostImages(post.id, imgCount));
    }
  }

  if (imageData.length > 0) {
    await batchInsert(prisma.postImage, imageData, CONFIG.BATCH_SIZE, 'Post images');
  }

  return posts;
}
