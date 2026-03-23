/**
 * Mock data configuration.
 * All scale knobs live here — change a number, re-run, done.
 */

export const CONFIG = {
  // ── Phase control ──────────────────────────────────────────────────────
  // Set to 2 when ready for 10K scale run.
  PHASE: 1 as 1 | 2,

  // ── Phase 1 counts (100-user development dataset) ─────────────────────
  PHASE1: {
    REGULAR_USERS: 98, // + 2 VIP = 100 total
    POSTS_PER_USER_MIN: 3,
    POSTS_PER_USER_MAX: 8,
    IMAGES_PER_POST: 3, // chance-based, up to this many PostImages per post
    FOLLOWS_PER_USER: 15,
    LIKES_PER_USER: 25,
    COMMENTS_PER_USER: 8,
    CHALLENGES_PER_USER: 12,
  },

  // ── Phase 2 counts (production-scale) ─────────────────────────────────
  PHASE2: {
    REGULAR_USERS: 9_998, // + 2 VIP = 10 000 total
    TOTAL_LIKES: 200_000,
    TOTAL_FOLLOWS: 100_000,
    TOTAL_USER_CHALLENGES: 50_000,
    TOTAL_COMMENTS: 50_000,
    POSTS_PER_USER_MIN: 1,
    POSTS_PER_USER_MAX: 4,
  },

  // ── Shared ────────────────────────────────────────────────────────────
  BATCH_SIZE: 1_000, // rows per createMany call
  PASSWORD_PLAIN: 'Cogs2024!',

  // ── VIP users ─────────────────────────────────────────────────────────
  // sdgPoints set well above the max any regular user can reach (15,000)
  // so VIPs are always #1 and #2 on the leaderboard.
  VIP_USERS: [
    {
      email: 'nishitha@example.com',
      username: 'nishitha_anil',
      name: 'Nishitha Anil',
      userType: 'ADMIN' as const,
      sdgPoints: 28_500, // #1 — clear leader
      avatarUrl:
        'https://media.licdn.com/dms/image/v2/D5603AQGWVTjXOemsxA/profile-displayphoto-scale_200_200/B56ZxkzJglHEAY-/0/1771217656267?e=1775088000&v=beta&t=s9ggBHkspN0BLp6W9sgaGGVEetKhT0I3pgpnj4MH78A',
      bio: 'Driving sustainable development through community action and technology.',
      assignedSdg: [1, 5, 10, 13, 16],
      isVerified: true,
    },
    {
      email: 'tammy@example.com',
      username: 'tammy_lewis',
      name: 'Tammy Lewis',
      userType: 'EXPERT' as const,
      sdgPoints: 22_100, // #2 — clear second
      avatarUrl:
        'https://media.licdn.com/dms/image/v2/D5603AQESTctAPvlw9w/profile-displayphoto-scale_200_200/B56Zli2cZJHUAY-/0/1758300064243?e=1775088000&v=beta&t=ufGk1XE-1W-yE2w4N2d3NexsbTjQcKmHgR1_wAfRq_8',
      bio: 'Environmental advocate and sustainability expert passionate about ocean conservation.',
      assignedSdg: [6, 7, 13, 14, 15],
      isVerified: true,
    },
  ],

  // ── Unsplash SDG-themed photo IDs ─────────────────────────────────────
  // These are known stable Unsplash photo IDs covering environmental/SDG themes.
  UNSPLASH_PHOTO_IDS: [
    '1500534057-45e7e77ec88a', // community / people
    '1441974231531-c6227db76b6e', // forest / land
    '1516912481800-cf5b86ca9d18', // ocean / water
    '1526925539332-aa3b9573a821', // poverty / hands
    '1508057198265-0ae011cf3b90', // solar / renewable energy
    '1491895200222-0fc4a4c35e38', // clean water
    '1544928147-79a2dbc1f389', // city / urban
    '1450101499163-c8848c66ca85', // education / school
    '1416339134316-0e91dc9ded92', // food / agriculture
    '1491156855473-928884a15f65', // life below water / ocean
    '1542601906991-ced236c43d99', // forest / life on land
    '1506905925346-21bda4d32df4', // mountain ecosystems
    '1556075798-4825f8d75859', // sustainable city
    '1486520299386-6d106b22014b', // peace / justice
    '1557804506-669a67965ba0', // industry / innovation
    '1492648494754-8bcf17fba8d3', // gender equality
    '1521737604821-2e8ad5f77d79', // climate action
    '1504711434969-e33886168f5c', // partnerships / handshake
    '1534081333815-ae5019106622', // health / wellbeing
    '1518531933037-91b2f5f229cc', // reduced inequality
    '1559825481-12a05cc00344', // responsible consumption
    '1466611653911-0265b1b7f09a', // zero hunger / crops
    '1531482615713-2afd69097998', // decent work / economy
    '1473081556163-2a17de81fc97', // SDG awareness / globe
    '1488521787991-ed7bbaae773c', // community / inclusion
  ],
} as const;

// Helper: build Unsplash URL from photo ID
export function unsplashUrl(photoId: string, width = 800): string {
  return `https://images.unsplash.com/photo-${photoId}?auto=format&fit=crop&w=${width}&q=80`;
}
