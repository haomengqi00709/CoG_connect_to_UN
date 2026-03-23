/**
 * Page layout builder — 14 layouts (up from 8).
 *
 * Seeds all app page layouts (server-driven UI) and one global override
 * for UserType.USER with structure=null (inherits the parent layout unchanged).
 */

import type { PrismaClient } from '@prisma/client';
import { UserType, Prisma } from '@prisma/client';

const LAYOUTS = [
  {
    slug: 'home',
    name: 'Home Dashboard',
    structure: {
      version: '1.0',
      pageId: 'home',
      pageName: 'Dashboard Home',
      mainModules: [
        { id: 'hero-1', type: 'hero', visible: true },
        { id: 'streak-1', type: 'daily-streak', visible: true },
        {
          id: 'quest-1',
          type: 'daily-quest',
          mode: 'widget',
          visible: true,
          props: { limit: 5, showViewAll: true },
        },
        { id: 'actions-1', type: 'action-cards', visible: true },
      ],
      metadata: { source: 'database' },
    },
  },
  {
    slug: 'daily-quests',
    name: 'Daily Quests',
    structure: {
      version: '1.0',
      pageId: 'daily-quests',
      pageName: 'Daily Quests',
      mainModules: [
        {
          id: 'quest-main',
          type: 'daily-quest',
          mode: 'page',
          visible: true,
          props: { limit: 50, showViewAll: false },
        },
      ],
      metadata: { source: 'database' },
    },
  },
  {
    slug: 'feed',
    name: 'Social Feed',
    structure: {
      version: '1.0',
      pageId: 'feed',
      pageName: 'Community Feed',
      mainModules: [
        { id: 'feed-filter-1', type: 'feed-filter', visible: true },
        {
          id: 'feed-main-1',
          type: 'post-feed',
          mode: 'page',
          visible: true,
          props: { pageSize: 20, showCreatePost: true },
        },
      ],
      metadata: { source: 'database' },
    },
  },
  {
    slug: 'challenges',
    name: 'Challenges',
    structure: {
      version: '1.0',
      pageId: 'challenges',
      pageName: 'Browse Challenges',
      mainModules: [
        {
          id: 'challenge-filter-1',
          type: 'challenge-filter',
          visible: true,
          props: { filters: ['sdg', 'difficulty', 'ageGroup', 'repeatable'] },
        },
        {
          id: 'challenge-grid-1',
          type: 'challenge-grid',
          mode: 'page',
          visible: true,
          props: { pageSize: 24, showCompleted: false },
        },
      ],
      metadata: { source: 'database' },
    },
  },
  {
    slug: 'leaderboard',
    name: 'Leaderboard',
    structure: {
      version: '1.0',
      pageId: 'leaderboard',
      pageName: 'Global Leaderboard',
      mainModules: [
        { id: 'leaderboard-1', type: 'leaderboard', visible: true, props: { limit: 50 } },
      ],
      metadata: { source: 'database' },
    },
  },
  {
    slug: 'profile',
    name: 'User Profile',
    structure: {
      version: '1.0',
      pageId: 'profile',
      pageName: 'User Profile',
      mainModules: [
        { id: 'profile-header-1', type: 'profile-header', visible: true },
        { id: 'profile-badges-1', type: 'profile-badges', visible: true },
        {
          id: 'user-stats-1',
          type: 'user-stats',
          visible: true,
          props: { showLeaderboardButton: true },
        },
        {
          id: 'activity-history-1',
          type: 'activity-history',
          visible: true,
          props: { title: 'Activity History' },
        },
      ],
      metadata: { source: 'database' },
    },
  },
  {
    slug: 'sdg-explorer',
    name: 'SDG Explorer',
    structure: {
      version: '1.0',
      pageId: 'sdg-explorer',
      pageName: 'Explore the SDGs',
      mainModules: [
        {
          id: 'sdg-grid-1',
          type: 'sdg-grid',
          visible: true,
          props: { showProgress: true, showStats: true },
        },
        {
          id: 'sdg-impact-1',
          type: 'sdg-impact-summary',
          visible: true,
          props: { showTopContributors: true, limit: 5 },
        },
      ],
      metadata: { source: 'database' },
    },
  },
  {
    slug: 'learn',
    name: 'Learn',
    structure: {
      version: '1.0',
      pageId: 'learn',
      pageName: 'Learn & Research',
      mainModules: [
        {
          id: 'research-filter-1',
          type: 'research-filter',
          visible: true,
          props: { filters: ['sdg', 'audience', 'topic'] },
        },
        {
          id: 'research-feed-1',
          type: 'research-feed',
          mode: 'page',
          visible: true,
          props: { pageSize: 12, showMicroSummary: true },
        },
      ],
      metadata: { source: 'database' },
    },
  },
  // ── New layouts (ported from CoGs) ─────────────────────────────────────
  {
    slug: 'edit-profile',
    name: 'Edit Profile',
    structure: {
      version: '1.0',
      pageId: 'edit-profile',
      pageName: 'Edit Profile',
      mainModules: [
        { id: 'edit-profile-settings-1', type: 'edit-profile-settings', visible: true },
      ],
      metadata: { source: 'database' },
    },
  },
  {
    slug: 'profile-settings',
    name: 'Profile Settings',
    structure: {
      version: '1.0',
      pageId: 'profile-settings',
      pageName: 'Profile Settings',
      mainModules: [
        { id: 'profile-settings-1', type: 'profile-settings', visible: true },
        { id: 'profile-notifications-1', type: 'profile-notifications', visible: true },
        { id: 'profile-privacy-1', type: 'profile-privacy', visible: true },
        { id: 'language-region-1', type: 'language-region', visible: true },
      ],
      metadata: { source: 'database' },
    },
  },
  {
    slug: 'activity-history',
    name: 'Activity History',
    structure: {
      version: '1.0',
      pageId: 'activity-history',
      pageName: 'Activity History',
      mainModules: [{ id: 'activity-history-1', type: 'activity-history', visible: true }],
      metadata: { source: 'database' },
    },
  },
  {
    slug: 'badges',
    name: 'Badges',
    structure: {
      version: '1.0',
      pageId: 'badges',
      pageName: 'Badges',
      mainModules: [
        {
          id: 'profile-badges-1',
          type: 'profile-badges',
          visible: true,
          props: { limit: 20, showViewAll: false },
        },
        { id: 'badges-1', type: 'badges', visible: true },
      ],
      metadata: { source: 'database' },
    },
  },
  {
    slug: 'followers',
    name: 'Followers',
    structure: {
      version: '1.0',
      pageId: 'followers',
      pageName: 'Followers',
      mainModules: [
        {
          id: 'user-network-followers-1',
          type: 'user-network',
          visible: true,
          props: { mode: 'followers' },
        },
      ],
      metadata: { source: 'database' },
    },
  },
  {
    slug: 'following',
    name: 'Following',
    structure: {
      version: '1.0',
      pageId: 'following',
      pageName: 'Following',
      mainModules: [
        {
          id: 'user-network-following-1',
          type: 'user-network',
          visible: true,
          props: { mode: 'following' },
        },
      ],
      metadata: { source: 'database' },
    },
  },
] as const;

export async function seedLayouts(prisma: PrismaClient): Promise<number> {
  let count = 0;

  for (const layout of LAYOUTS) {
    const record = await prisma.pageLayout.upsert({
      where: { slug: layout.slug },
      update: { structure: layout.structure, isActive: true },
      create: {
        slug: layout.slug,
        name: layout.name,
        structure: layout.structure,
        isActive: true,
        version: 1,
      },
      select: { id: true, slug: true },
    });

    await prisma.pageLayoutOverride.upsert({
      where: { layoutId_userType: { layoutId: record.id, userType: UserType.USER } },
      update: {},
      create: {
        layoutId: record.id,
        userType: UserType.USER,
        structure: Prisma.JsonNull,
        isActive: true,
      },
    });

    count++;
  }

  return count;
}
