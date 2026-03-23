// @author Nishitha Thatha Anil
// Single source of truth for user types across the frontend.
// All labels, colors, descriptions, and permissions defined here.

export const USER_TYPES = {
  USER: {
    label: 'User',
    color: '#8b949e',
    bg: 'rgba(139,148,158,.15)',
    border: 'rgba(139,148,158,.3)',
    badge: 'bg-gray-100 text-gray-600',
    description: 'Regular platform member. Can complete challenges and earn SDG points.',
    permissions: ['complete_challenges', 'view_feed', 'view_leaderboard'],
  },
  EXPERT: {
    label: 'Expert',
    color: '#8b5cf6',
    bg: 'rgba(139,92,246,.15)',
    border: 'rgba(139,92,246,.3)',
    badge: 'bg-purple-100 text-purple-700',
    description: 'Verified domain expert. Can review submissions and create challenges.',
    permissions: ['complete_challenges', 'review_submissions', 'create_challenges', 'view_feed'],
  },
  MODERATOR: {
    label: 'Moderator',
    color: '#f0883e',
    bg: 'rgba(240,136,62,.15)',
    border: 'rgba(240,136,62,.3)',
    badge: 'bg-orange-100 text-orange-700',
    description: 'Content moderator. Can flag, remove posts and manage community interactions.',
    permissions: ['complete_challenges', 'moderate_content', 'view_feed', 'manage_posts'],
  },
  ANALYST: {
    label: 'Analyst',
    color: '#3fb950',
    bg: 'rgba(63,185,80,.15)',
    border: 'rgba(63,185,80,.3)',
    badge: 'bg-green-100 text-green-700',
    description:
      'Data analyst. Read-only access to analytics, database explorer and platform data.',
    permissions: ['view_analytics', 'view_database', 'view_leaderboard', 'view_feed'],
  },
  ORGANIZATION: {
    label: 'Organization',
    color: '#58a6ff',
    bg: 'rgba(88,166,255,.15)',
    border: 'rgba(88,166,255,.3)',
    badge: 'bg-blue-100 text-blue-700',
    description: 'NGO or company account. Can post challenges on behalf of an organization.',
    permissions: ['create_challenges', 'view_feed', 'view_leaderboard', 'manage_org_challenges'],
  },
  RESEARCHER: {
    label: 'Researcher',
    color: '#d29922',
    bg: 'rgba(210,153,34,.15)',
    border: 'rgba(210,153,34,.3)',
    badge: 'bg-yellow-100 text-yellow-700',
    description: 'Academic or researcher. Access to raw data exports and advanced analytics.',
    permissions: ['view_analytics', 'export_data', 'view_database', 'view_feed'],
  },
  PARTNER: {
    label: 'Partner',
    color: '#bc8cff',
    bg: 'rgba(188,140,255,.15)',
    border: 'rgba(188,140,255,.3)',
    badge: 'bg-violet-100 text-violet-700',
    description: 'External partner with scoped API access for integrations.',
    permissions: ['view_feed', 'view_leaderboard', 'api_access'],
  },
  ADMIN: {
    label: 'Admin',
    color: '#f85149',
    bg: 'rgba(248,81,73,.15)',
    border: 'rgba(248,81,73,.3)',
    badge: 'bg-red-100 text-red-700',
    description: 'Full platform access. Manages users, runs load tests and accesses all dev tools.',
    permissions: ['*'],
  },
};

export const USER_TYPE_LIST = Object.keys(USER_TYPES);

// Helper: get badge style for dark backgrounds (load tester, dark panels)
export function getUserTypeDark(type) {
  return USER_TYPES[type] ?? USER_TYPES.USER;
}

// Helper: get tailwind badge classes for light backgrounds (admin panel, profiles)
export function getUserTypeBadge(type) {
  return USER_TYPES[type]?.badge ?? USER_TYPES.USER.badge;
}
