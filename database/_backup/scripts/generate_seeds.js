#!/usr/bin/env node
// @author Nishitha Thatha Anil

/**
 * Generate realistic seed data for the SDG Analytics platform.
 *
 * Produces:
 *   seeds/20_generated_users.sql         300 users with realistic profiles
 *   seeds/21_generated_follows.sql       Social graph (popular users get more followers)
 *   seeds/22_generated_user_challenges.sql  Challenge participation with edge cases
 *   seeds/23_generated_posts.sql         800 posts linked to real users/SDGs/challenges
 *   seeds/24_generated_likes.sql         Realistic like distribution
 *   seeds/25_generated_comments.sql      Comments with threading
 *
 * Usage:
 *   node scripts/generate_seeds.js             -- generate all files
 *   node scripts/generate_seeds.js --preview   -- print stats only, no files written
 *
 * Keeps existing seed files (01–12) intact.
 * Run setup_db.js after generating to load everything.
 */

const { faker } = require('@faker-js/faker');
const fs = require('fs');
const path = require('path');

const SEEDS_DIR = path.resolve(__dirname, '../seeds');
const PREVIEW   = process.argv.includes('--preview');

// ── Counts ────────────────────────────────────────────────────
const NUM_USERS   = 6500;   // + 1531 manual = ~8031 total
const NUM_POSTS   = 25000;  // + ~650 manual = ~25650 total
const BATCH_SIZE  = 2000;   // rows per INSERT statement (avoids single huge queries)
const BCRYPT_HASH = '$2b$10$Gwi4Feodn70EE2WMWxAw3.XBgFa42ofLkoJ8jgu4yPwVnjJdggL22'; // password123

// ── Reference data ────────────────────────────────────────────
const SDG_IDS = [
  'sdg_001_no_poverty', 'sdg_002_zero_hunger', 'sdg_003_good_health',
  'sdg_004_quality_education', 'sdg_005_gender_equality', 'sdg_006_clean_water',
  'sdg_007_affordable_energy', 'sdg_008_decent_work', 'sdg_009_innovation',
  'sdg_010_reduced_inequalities', 'sdg_011_sustainable_cities',
  'sdg_012_responsible_consumption', 'sdg_013_climate_action',
  'sdg_014_life_below_water', 'sdg_015_life_on_land',
  'sdg_016_peace_justice', 'sdg_017_partnerships',
];

// Global cities with lat/lng for realistic location data
const CITIES = [
  { city: 'Toronto', country: 'Canada',        lat:  43.6532, lng: -79.3832 },
  { city: 'New York', country: 'USA',           lat:  40.7128, lng: -74.0060 },
  { city: 'London', country: 'UK',              lat:  51.5074, lng:  -0.1278 },
  { city: 'Paris', country: 'France',           lat:  48.8566, lng:   2.3522 },
  { city: 'Berlin', country: 'Germany',         lat:  52.5200, lng:  13.4050 },
  { city: 'Tokyo', country: 'Japan',            lat:  35.6762, lng: 139.6503 },
  { city: 'Sydney', country: 'Australia',       lat: -33.8688, lng: 151.2093 },
  { city: 'Mumbai', country: 'India',           lat:  19.0760, lng:  72.8777 },
  { city: 'Bangalore', country: 'India',        lat:  12.9716, lng:  77.5946 },
  { city: 'São Paulo', country: 'Brazil',       lat: -23.5505, lng: -46.6333 },
  { city: 'Mexico City', country: 'Mexico',     lat:  19.4326, lng: -99.1332 },
  { city: 'Lagos', country: 'Nigeria',          lat:   6.5244, lng:   3.3792 },
  { city: 'Nairobi', country: 'Kenya',          lat:  -1.2921, lng:  36.8219 },
  { city: 'Cairo', country: 'Egypt',            lat:  30.0444, lng:  31.2357 },
  { city: 'Johannesburg', country: 'South Africa', lat: -26.2041, lng: 28.0473 },
  { city: 'Singapore', country: 'Singapore',   lat:   1.3521, lng: 103.8198 },
  { city: 'Seoul', country: 'South Korea',     lat:  37.5665, lng: 126.9780 },
  { city: 'Beijing', country: 'China',         lat:  39.9042, lng: 116.4074 },
  { city: 'Shanghai', country: 'China',        lat:  31.2304, lng: 121.4737 },
  { city: 'Dubai', country: 'UAE',             lat:  25.2048, lng:  55.2708 },
  { city: 'Amsterdam', country: 'Netherlands', lat:  52.3676, lng:   4.9041 },
  { city: 'Stockholm', country: 'Sweden',      lat:  59.3293, lng:  18.0686 },
  { city: 'Copenhagen', country: 'Denmark',    lat:  55.6761, lng:  12.5683 },
  { city: 'Oslo', country: 'Norway',           lat:  59.9139, lng:  10.7522 },
  { city: 'Helsinki', country: 'Finland',      lat:  60.1699, lng:  24.9384 },
  { city: 'Zurich', country: 'Switzerland',    lat:  47.3769, lng:   8.5417 },
  { city: 'Vienna', country: 'Austria',        lat:  48.2082, lng:  16.3738 },
  { city: 'Barcelona', country: 'Spain',       lat:  41.3851, lng:   2.1734 },
  { city: 'Rome', country: 'Italy',            lat:  41.9028, lng:  12.4964 },
  { city: 'Lisbon', country: 'Portugal',       lat:  38.7223, lng:  -9.1393 },
  { city: 'Warsaw', country: 'Poland',         lat:  52.2297, lng:  21.0122 },
  { city: 'Istanbul', country: 'Turkey',       lat:  41.0082, lng:  28.9784 },
  { city: 'Karachi', country: 'Pakistan',      lat:  24.8607, lng:  67.0011 },
  { city: 'Dhaka', country: 'Bangladesh',      lat:  23.8103, lng:  90.4125 },
  { city: 'Jakarta', country: 'Indonesia',     lat:  -6.2088, lng: 106.8456 },
  { city: 'Manila', country: 'Philippines',    lat:  14.5995, lng: 120.9842 },
  { city: 'Bangkok', country: 'Thailand',      lat:  13.7563, lng: 100.5018 },
  { city: 'Kuala Lumpur', country: 'Malaysia', lat:   3.1390, lng: 101.6869 },
  { city: 'Cape Town', country: 'South Africa', lat: -33.9249, lng: 18.4241 },
  { city: 'Accra', country: 'Ghana',           lat:   5.6037, lng:  -0.1870 },
  { city: 'Casablanca', country: 'Morocco',    lat:  33.5731, lng:  -7.5898 },
  { city: 'Bogotá', country: 'Colombia',       lat:   4.7110, lng: -74.0721 },
  { city: 'Lima', country: 'Peru',             lat: -12.0464, lng: -77.0428 },
  { city: 'Buenos Aires', country: 'Argentina', lat: -34.6037, lng: -58.3816 },
  { city: 'Santiago', country: 'Chile',        lat: -33.4489, lng: -70.6693 },
  { city: 'Vancouver', country: 'Canada',      lat:  49.2827, lng: -123.1207 },
  { city: 'Montreal', country: 'Canada',       lat:  45.5017, lng:  -73.5673 },
  { city: 'Chicago', country: 'USA',           lat:  41.8781, lng:  -87.6298 },
  { city: 'Los Angeles', country: 'USA',       lat:  34.0522, lng: -118.2437 },
  { city: 'San Francisco', country: 'USA',     lat:  37.7749, lng: -122.4194 },
];

// SDG-aligned post captions for realistic content
const POST_TEMPLATES = [
  'Just completed a {challenge} challenge! {impact} Every small action counts toward {sdg}.',
  'Proud to share my progress on {sdg}. Today I {action}. Join me!',
  'Week {n} of my sustainability journey. Focus: {sdg}. Here\'s what I learned...',
  'Organized a community {event} in {city} today. {count} people showed up!',
  'Sharing my experience with {challenge}. The impact was {impact}.',
  'Did you know {fact}? That\'s why I\'m committed to {sdg}.',
  '{count} days into my {sdg} challenge. Progress update:',
  'Local {event} in {city} — small steps, big impact for {sdg}.',
  'Partnered with {org} to work on {sdg} initiatives this month.',
  'Today\'s action for {sdg}: {action}. Who else is joining?',
];

const ACTIONS = [
  'planted 10 trees', 'reduced my carbon footprint by 20%', 'donated to a local food bank',
  'organized a neighborhood cleanup', 'switched to renewable energy',
  'mentored 5 students', 'volunteered at a community garden',
  'completed a zero-waste week', 'donated clothes to charity',
  'installed solar panels', 'started composting', 'cycled instead of driving',
  'reduced water usage by 30%', 'supported a local women-owned business',
  'participated in a beach cleanup', 'taught digital literacy to seniors',
];

const EVENTS = [
  'cleanup drive', 'tree planting event', 'awareness workshop',
  'fundraiser', 'skill-sharing session', 'community garden day',
  'food drive', 'solar panel installation', 'water conservation workshop',
];

const ORGS = [
  'local NGO', 'community center', 'school district',
  'city council', 'environmental group', 'UN volunteer network',
];

const FACTS = [
  '1 in 10 people still lack access to clean water',
  'food waste accounts for 8% of global greenhouse gas emissions',
  'women own less than 20% of the world\'s land',
  '300 million children go to school hungry every day',
  'renewable energy now powers 30% of global electricity',
];

// ── Helpers ───────────────────────────────────────────────────
const pick  = arr => arr[Math.floor(Math.random() * arr.length)];
// Fisher-Yates partial shuffle — O(n) vs full sort O(n log n), critical at 5k+ users
const pickN = (arr, n) => {
  n = Math.min(n, arr.length);
  const result = arr.slice();
  for (let i = 0; i < n; i++) {
    const j = i + Math.floor(Math.random() * (result.length - i));
    const tmp = result[i]; result[i] = result[j]; result[j] = tmp;
  }
  return result.slice(0, n);
};
const randInt   = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const randFloat = (min, max, decimals = 2) => parseFloat((Math.random() * (max - min) + min).toFixed(decimals));
const esc  = str => str ? str.replace(/'/g, "''") : '';
const tsz  = d => d.toISOString().replace('T', ' ').replace(/\.\d+Z$/, '');

// Split rows into BATCH_SIZE chunks — avoids sending one massive SQL string to pg
const batchInsert = (header, rows, conflict) =>
  rows.reduce((chunks, _, i) => {
    if (i % BATCH_SIZE === 0) chunks.push(rows.slice(i, i + BATCH_SIZE));
    return chunks;
  }, []).map(chunk => `${header}\n${chunk.join(',\n')}\n${conflict};\n`).join('\n');

const randDate = (start, end) => {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
};

const generateCaption = (sdgId) => {
  const template = pick(POST_TEMPLATES);
  const city = pick(CITIES);
  return template
    .replace('{sdg}', sdgId.replace('sdg_', 'SDG ').replace(/_/g, ' '))
    .replace('{challenge}', faker.word.adjective() + ' sustainability')
    .replace('{impact}', faker.number.int({ min: 10, max: 500 }) + ' people impacted.')
    .replace('{action}', pick(ACTIONS))
    .replace('{event}', pick(EVENTS))
    .replace('{city}', city.city)
    .replace('{count}', faker.number.int({ min: 5, max: 200 }))
    .replace('{fact}', pick(FACTS))
    .replace('{org}', pick(ORGS))
    .replace('{n}', faker.number.int({ min: 1, max: 52 }));
};

// ── Main generator ────────────────────────────────────────────
const generate = () => {
  faker.seed(42); // deterministic output

  console.log('');
  console.log('=== SDG Analytics — Seed Generator ===');
  if (PREVIEW) console.log('*** PREVIEW MODE — no files will be written ***');
  console.log('');

  // ── 1. USERS ──────────────────────────────────────────────
  console.log(`Generating ${NUM_USERS} users...`);
  const users = [];
  const usedEmails = new Set();
  const usedUsernames = new Set();

  // User type distribution: 85% USER, 10% EXPERT, 5% ADMIN
  const userTypes = [
    ...Array(Math.floor(NUM_USERS * 0.85)).fill('USER'),
    ...Array(Math.floor(NUM_USERS * 0.10)).fill('EXPERT'),
    ...Array(Math.floor(NUM_USERS * 0.05)).fill('ADMIN'),
  ];

  // SDG interest distribution — assign 1-3 primary SDGs per user
  for (let i = 0; i < NUM_USERS; i++) {
    const firstName = faker.person.firstName();
    const lastName  = faker.person.lastName();
    const location  = pick(CITIES);
    const userType  = userTypes[i] || 'USER';

    // Ensure unique email and username
    let email, username;
    let attempts = 0;
    do {
      email = faker.internet.email({ firstName, lastName, provider: 'example.com' }).toLowerCase();
      attempts++;
      if (attempts > 10) email = `user_gen_${i}_${Date.now()}@example.com`;
    } while (usedEmails.has(email));
    usedEmails.add(email);

    attempts = 0;
    do {
      username = faker.internet.username({ firstName, lastName }).toLowerCase().replace(/[^a-z0-9_]/g, '_').slice(0, 30);
      if (usedUsernames.has(username)) username += '_' + i;
      attempts++;
    } while (usedUsernames.has(username));
    usedUsernames.add(username);

    const id = `user_gen_${String(i + 1).padStart(4, '0')}`;

    // Edge cases: ~10% inactive users (low points, not verified)
    const isInactive = Math.random() < 0.10;
    const isVerified = !isInactive && Math.random() > 0.15;
    const sdgPoints  = isInactive
      ? randInt(0, 50)
      : userType === 'ADMIN'  ? randInt(5000, 20000)
      : userType === 'EXPERT' ? randInt(2000, 10000)
      : randInt(50, 5000);

    const favSdgs = pickN(SDG_IDS, randInt(1, 3));
    const bio = isInactive
      ? null
      : `${faker.person.jobTitle()} based in ${location.city}, ${location.country}. ` +
        `Passionate about ${favSdgs.map(s => s.replace('sdg_', '').replace(/_/g, ' ')).join(', ')}.`;

    const createdAt = randDate(new Date('2023-01-01'), new Date('2025-12-01'));

    users.push({
      id, email, username, name: `${firstName} ${lastName}`,
      bio, sdgPoints, isVerified, userType, isInactive,
      location, createdAt, favSdgs,
    });
  }

  // ── 2. FOLLOWS ────────────────────────────────────────────
  console.log('Generating follow graph...');
  const follows = [];
  const followSet = new Set();

  // Active users (non-inactive) sorted by points — top users get more followers
  const activeUsers = users.filter(u => !u.isInactive);
  activeUsers.sort((a, b) => b.sdgPoints - a.sdgPoints);

  for (const user of activeUsers) {
    // Each user follows 5-30 others, biased toward top users
    const numFollowing = randInt(5, 30);

    // Weight toward top 20% (popular users) — build weighted pool once per user
    const popular = activeUsers.slice(0, Math.floor(activeUsers.length * 0.2));
    const rest    = activeUsers.slice(Math.floor(activeUsers.length * 0.2));
    // 3x weight for popular: interleave rather than tripling array to save memory
    const poolSize = popular.length * 3 + rest.length;
    const getPoolItem = idx => {
      if (idx < popular.length * 3) return popular[idx % popular.length];
      return rest[idx - popular.length * 3];
    };

    const toFollow = new Set();
    let attempts = 0;
    while (toFollow.size < numFollowing && attempts < numFollowing * 10) {
      const idx = Math.floor(Math.random() * poolSize);
      const candidate = getPoolItem(idx);
      if (candidate.id !== user.id) toFollow.add(candidate);
      attempts++;
    }

    for (const target of toFollow) {
      const key = `${user.id}:${target.id}`;
      if (!followSet.has(key)) {
        followSet.add(key);
        follows.push({
          id: `follow_gen_${follows.length + 1}`,
          followerId: user.id,
          followingId: target.id,
          createdAt: randDate(user.createdAt, new Date('2026-01-01')),
        });
      }
    }
  }

  // ── 3. CHALLENGES reference ───────────────────────────────
  // Read actual challenge IDs directly from the seed file — no guessing.
  const challengeSeedPath = path.join(SEEDS_DIR, '05_challenges.sql');
  const challengeSeedSql = fs.readFileSync(challengeSeedPath, 'utf8');
  const EXISTING_CHALLENGE_SAMPLE = [...challengeSeedSql.matchAll(/'(challenge_[^']+)'/g)]
    .map(m => m[1])
    .filter((v, i, a) => a.indexOf(v) === i); // unique IDs only
  if (EXISTING_CHALLENGE_SAMPLE.length === 0) {
    throw new Error('No challenge IDs found in seeds/05_challenges.sql');
  }
  console.log(`Found ${EXISTING_CHALLENGE_SAMPLE.length} challenge IDs from seed file.`);

  // ── 4. USER_CHALLENGES ────────────────────────────────────
  console.log('Generating user_challenges...');
  const userChallenges = [];
  const ucSet = new Set();

  for (const user of activeUsers) {
    // Edge case: ~5% of active users have joined 0 challenges
    if (Math.random() < 0.05) continue;

    const numChallenges = randInt(1, 15);
    const favChallenges = pickN(EXISTING_CHALLENGE_SAMPLE, numChallenges);

    for (const challengeId of favChallenges) {
      const key = `${user.id}:${challengeId}`;
      if (ucSet.has(key)) continue;
      ucSet.add(key);

      const joinedAt  = randDate(user.createdAt, new Date('2026-01-01'));
      const completed = Math.random() > 0.35; // 65% completion rate
      const completedAt = completed
        ? randDate(joinedAt, new Date('2026-02-01'))
        : null;

      // Verification status distribution
      let verificationStatus = 'PENDING';
      if (completed) {
        const r = Math.random();
        if (r < 0.60)      verificationStatus = 'VERIFIED';
        else if (r < 0.70) verificationStatus = 'REJECTED';
        else if (r < 0.80) verificationStatus = 'BLOCKCHAIN_CONFIRMED';
        else if (r < 0.90) verificationStatus = 'BLOCKCHAIN_PENDING';
        else               verificationStatus = 'PENDING';
      }

      const location = Math.random() > 0.3 ? pick(CITIES) : null;
      const quantity = Math.random() > 0.4 ? randFloat(0.5, 100) : null;

      userChallenges.push({
        id: `uc_gen_${userChallenges.length + 1}`,
        userId: user.id,
        challengeId,
        completed,
        completedAt,
        joinedAt,
        quantity,
        location: location ? `${location.city}, ${location.country}` : null,
        latitude:  location ? location.lat  : null,
        longitude: location ? location.lng  : null,
        verificationStatus,
      });
    }
  }

  // ── 5. POSTS ──────────────────────────────────────────────
  console.log(`Generating ${NUM_POSTS} posts...`);
  const posts = [];

  // Weight post distribution: active users with high points post more
  const postWeights = activeUsers.map(u => ({
    user: u,
    weight: Math.sqrt(u.sdgPoints), // square root to avoid extreme skew
  }));
  const totalWeight = postWeights.reduce((s, w) => s + w.weight, 0);

  for (let i = 0; i < NUM_POSTS; i++) {
    // Weighted random user selection
    let r = Math.random() * totalWeight;
    let author = postWeights[0].user;
    for (const pw of postWeights) {
      r -= pw.weight;
      if (r <= 0) { author = pw.user; break; }
    }

    const sdgId = pick(author.favSdgs.length > 0 ? author.favSdgs : SDG_IDS);
    const isChallenge = Math.random() > 0.5;
    const challengeId = isChallenge ? pick(EXISTING_CHALLENGE_SAMPLE) : null;
    const createdAt = randDate(author.createdAt, new Date('2026-02-01'));
    const visibility = Math.random() > 0.1 ? 'PUBLIC' : 'PRIVATE';

    posts.push({
      id: `post_gen_${String(i + 1).padStart(5, '0')}`,
      userId: author.id,
      sdgId,
      caption: generateCaption(sdgId),
      visibility,
      isChallengePost: isChallenge,
      challengeId,
      isFlagged: Math.random() < 0.02, // 2% flagged
      createdAt,
    });
  }

  // ── 6. LIKES ──────────────────────────────────────────────
  console.log('Generating likes...');
  const likes = [];
  const likeSet = new Set();

  // Public posts only
  const publicPosts = posts.filter(p => p.visibility === 'PUBLIC');

  for (const post of publicPosts) {
    // Popular authors get more likes
    const authorRank = activeUsers.findIndex(u => u.id === post.userId);
    const baseLikes  = authorRank < 30 ? randInt(10, 80) : randInt(0, 20);

    const likers = pickN(activeUsers, baseLikes);
    for (const liker of likers) {
      if (liker.id === post.userId) continue; // can't like own post
      const key = `${liker.id}:${post.id}`;
      if (likeSet.has(key)) continue;
      likeSet.add(key);
      likes.push({
        id: `like_gen_${likes.length + 1}`,
        userId: liker.id,
        postId: post.id,
        createdAt: randDate(post.createdAt, new Date('2026-02-15')),
      });
    }
  }

  // ── 7. COMMENTS ───────────────────────────────────────────
  console.log('Generating comments...');
  const comments = [];

  const commentTexts = [
    'Amazing work! Keep it up!',
    'This is so inspiring. I want to join too.',
    'Great initiative! How can I get involved?',
    'I did something similar last week!',
    'Thank you for sharing this. Very motivating.',
    'This is exactly what our community needs.',
    'Incredible impact. Well done!',
    'I\'ve been following your journey — keep going!',
    'What resources did you use for this?',
    'Shared this with my network. More people should see it!',
    'Love the energy here. SDGs are achievable!',
    'How long did this take you to organize?',
    'You\'re making a real difference. Thank you.',
    'This gave me ideas for my own community.',
    'Count me in for the next one!',
  ];

  // ~40% of public posts get at least one comment
  const commentedPosts = pickN(publicPosts, Math.floor(publicPosts.length * 0.4));

  for (const post of commentedPosts) {
    const numComments = randInt(1, 8);
    const commenters  = pickN(activeUsers, numComments);
    const topLevelIds = [];

    for (const commenter of commenters) {
      const commentId  = `comment_gen_${comments.length + 1}`;
      const createdAt  = randDate(post.createdAt, new Date('2026-02-15'));
      // ~20% are replies to previous comments in this post
      const parentId   = topLevelIds.length > 0 && Math.random() < 0.2
        ? pick(topLevelIds) : null;

      comments.push({
        id: commentId,
        postId: post.id,
        userId: commenter.id,
        parentId,
        content: pick(commentTexts),
        createdAt,
      });

      if (!parentId) topLevelIds.push(commentId);
    }
  }

  // ── Stats preview ─────────────────────────────────────────
  console.log('');
  console.log('═'.repeat(50));
  console.log('Generated data summary:');
  console.log(`  Users          : ${users.length} (${users.filter(u => u.userType === 'ADMIN').length} admin, ${users.filter(u => u.userType === 'EXPERT').length} expert, ${users.filter(u => u.isInactive).length} inactive)`);
  console.log(`  Follows        : ${follows.length}`);
  console.log(`  User challenges: ${userChallenges.length} (${userChallenges.filter(u => u.completed).length} completed)`);
  console.log(`  Posts          : ${posts.length} (${posts.filter(p => p.visibility === 'PUBLIC').length} public)`);
  console.log(`  Likes          : ${likes.length}`);
  console.log(`  Comments       : ${comments.length} (${comments.filter(c => c.parentId).length} replies)`);
  console.log('═'.repeat(50));
  console.log('');

  if (PREVIEW) {
    console.log('Preview complete. Run without --preview to write files.');
    return;
  }

  // ── Write SQL files ───────────────────────────────────────

  // ── 20_generated_users.sql ────────────────────────────────
  let sql = `-- ============================================
-- Generated Seed Data: Users (${users.length} users)
-- Generated: ${new Date().toISOString()}
-- DEFAULT PASSWORD FOR ALL USERS: password123
-- ============================================\n\n`;

  sql += batchInsert(
    'INSERT INTO users (id, email, username, password, name, avatar_url, bio, sdg_points, is_verified, user_type, created_at) VALUES',
    users.map(u => {
      const avatar = `https://i.pravatar.cc/150?u=${u.id}`;
      return `('${u.id}', '${esc(u.email)}', '${esc(u.username)}', '${BCRYPT_HASH}', '${esc(u.name)}', '${esc(avatar)}', ${u.bio ? `'${esc(u.bio)}'` : 'NULL'}, ${u.sdgPoints}, ${u.isVerified}, '${u.userType}', '${tsz(u.createdAt)}')`;
    }),
    'ON CONFLICT (id) DO NOTHING'
  );

  writeFile('20_generated_users.sql', sql);

  // ── 21_generated_follows.sql ──────────────────────────────
  sql = `-- ============================================
-- Generated Seed Data: Follows (${follows.length} relationships)
-- Generated: ${new Date().toISOString()}
-- ============================================\n\n`;

  sql += batchInsert(
    'INSERT INTO follows (id, follower_id, following_id, created_at) VALUES',
    follows.map(f => `('${f.id}', '${f.followerId}', '${f.followingId}', '${tsz(f.createdAt)}')`),
    'ON CONFLICT ON CONSTRAINT unique_follow DO NOTHING'
  );

  writeFile('21_generated_follows.sql', sql);

  // ── 22_generated_user_challenges.sql ─────────────────────
  sql = `-- ============================================
-- Generated Seed Data: User Challenges (${userChallenges.length} entries)
-- Generated: ${new Date().toISOString()}
-- ============================================\n\n`;

  sql += batchInsert(
    'INSERT INTO user_challenges (id, user_id, challenge_id, completed, completed_at, joined_at, quantity, location, latitude, longitude, verification_status) VALUES',
    userChallenges.map(uc =>
      `('${uc.id}', '${uc.userId}', '${uc.challengeId}', ${uc.completed}, ${uc.completedAt ? `'${tsz(uc.completedAt)}'` : 'NULL'}, '${tsz(uc.joinedAt)}', ${uc.quantity !== null ? uc.quantity : 'NULL'}, ${uc.location ? `'${esc(uc.location)}'` : 'NULL'}, ${uc.latitude !== null ? uc.latitude : 'NULL'}, ${uc.longitude !== null ? uc.longitude : 'NULL'}, '${uc.verificationStatus}')`
    ),
    'ON CONFLICT ON CONSTRAINT unique_user_challenge DO NOTHING'
  );

  writeFile('22_generated_user_challenges.sql', sql);

  // ── 23_generated_posts.sql ────────────────────────────────
  sql = `-- ============================================
-- Generated Seed Data: Posts (${posts.length} posts)
-- Generated: ${new Date().toISOString()}
-- ============================================\n\n`;

  sql += batchInsert(
    'INSERT INTO posts (id, user_id, sdg_id, caption, visibility, is_challenge_post, challenge_id, is_flagged, created_at) VALUES',
    posts.map(p =>
      `('${p.id}', '${p.userId}', '${p.sdgId}', '${esc(p.caption)}', '${p.visibility}', ${p.isChallengePost}, ${p.challengeId ? `'${p.challengeId}'` : 'NULL'}, ${p.isFlagged}, '${tsz(p.createdAt)}')`
    ),
    'ON CONFLICT (id) DO NOTHING'
  );

  writeFile('23_generated_posts.sql', sql);

  // ── 24_generated_likes.sql ────────────────────────────────
  sql = `-- ============================================
-- Generated Seed Data: Likes (${likes.length} likes)
-- Generated: ${new Date().toISOString()}
-- ============================================\n\n`;

  sql += batchInsert(
    'INSERT INTO likes (id, user_id, post_id, created_at) VALUES',
    likes.map(l => `('${l.id}', '${l.userId}', '${l.postId}', '${tsz(l.createdAt)}')`),
    'ON CONFLICT ON CONSTRAINT unique_user_post_like DO NOTHING'
  );

  writeFile('24_generated_likes.sql', sql);

  // ── 25_generated_comments.sql ─────────────────────────────
  sql = `-- ============================================
-- Generated Seed Data: Comments (${comments.length} comments)
-- Generated: ${new Date().toISOString()}
-- ============================================\n\n`;

  sql += batchInsert(
    'INSERT INTO comments (id, post_id, user_id, parent_id, content, created_at) VALUES',
    comments.map(c =>
      `('${c.id}', '${c.postId}', '${c.userId}', ${c.parentId ? `'${c.parentId}'` : 'NULL'}, '${esc(c.content)}', '${tsz(c.createdAt)}')`
    ),
    'ON CONFLICT (id) DO NOTHING'
  );

  writeFile('25_generated_comments.sql', sql);

  console.log('All seed files written to seeds/');
  console.log('');
  console.log('Next step: load into DB');
  console.log('  node scripts/setup_db.js          -- full reset + all seeds');
  console.log('  Or load only generated files:');
  console.log('  node scripts/setup_db.js --migrate -- apply pending migrations only');
  console.log('');
};

const writeFile = (filename, content) => {
  const filePath = path.join(SEEDS_DIR, filename);
  fs.writeFileSync(filePath, content, 'utf8');
  const kb = (content.length / 1024).toFixed(1);
  console.log(`  Written: seeds/${filename} (${kb} KB)`);
};

generate();
