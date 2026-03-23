/**
 * Badge definitions — all platform badges.
 * Seeded once via seed.ts; never modified at runtime.
 *
 * Two award mechanisms (mutually exclusive per badge):
 *   pointsRequired      — fires when User.sdgPoints crosses the threshold
 *   completionsRequired — fires when total completed UserChallenge count crosses the threshold
 */

import { BadgeCategory } from '@prisma/client';

export interface BadgeData {
  slug: string;
  name: string;
  description: string;
  imageUrl: string | null;
  category: BadgeCategory;
  pointsRequired: number | null;
  completionsRequired: number | null;
}

export const BADGES: BadgeData[] = [
  // ── ACHIEVEMENT — points milestones ───────────────────────────────────────
  {
    slug: 'first-steps',
    name: 'First Steps',
    description: 'Earned your first SDG points by completing a challenge.',
    imageUrl: null,
    category: BadgeCategory.ACHIEVEMENT,
    pointsRequired: 10,
    completionsRequired: null,
  },
  {
    slug: 'rising-star',
    name: 'Rising Star',
    description: 'Accumulated 100 SDG points — your impact is growing.',
    imageUrl: null,
    category: BadgeCategory.ACHIEVEMENT,
    pointsRequired: 100,
    completionsRequired: null,
  },
  {
    slug: 'impact-maker',
    name: 'Impact Maker',
    description: 'Accumulated 500 SDG points — you are making a real difference.',
    imageUrl: null,
    category: BadgeCategory.ACHIEVEMENT,
    pointsRequired: 500,
    completionsRequired: null,
  },
  {
    slug: 'change-maker',
    name: 'Change Maker',
    description: 'Accumulated 1,000 SDG points — a true agent of change.',
    imageUrl: null,
    category: BadgeCategory.ACHIEVEMENT,
    pointsRequired: 1000,
    completionsRequired: null,
  },
  {
    slug: 'sdg-champion',
    name: 'SDG Champion',
    description: 'Accumulated 2,500 SDG points — championing the goals.',
    imageUrl: null,
    category: BadgeCategory.ACHIEVEMENT,
    pointsRequired: 2500,
    completionsRequired: null,
  },
  {
    slug: 'sdg-hero',
    name: 'SDG Hero',
    description: 'Accumulated 5,000 SDG points — a hero for our planet.',
    imageUrl: null,
    category: BadgeCategory.ACHIEVEMENT,
    pointsRequired: 5000,
    completionsRequired: null,
  },

  // ── CHALLENGE — completion count milestones ────────────────────────────────
  {
    slug: 'first-challenge',
    name: 'First Challenge',
    description: 'Completed your very first challenge. Every journey starts with a single step.',
    imageUrl: null,
    category: BadgeCategory.CHALLENGE,
    pointsRequired: null,
    completionsRequired: 1,
  },
  {
    slug: 'challenger',
    name: 'Challenger',
    description: 'Completed 5 challenges — you are building momentum.',
    imageUrl: null,
    category: BadgeCategory.CHALLENGE,
    pointsRequired: null,
    completionsRequired: 5,
  },
  {
    slug: 'adventurer',
    name: 'Adventurer',
    description: 'Completed 10 challenges — an adventurer on the path to sustainability.',
    imageUrl: null,
    category: BadgeCategory.CHALLENGE,
    pointsRequired: null,
    completionsRequired: 10,
  },
  {
    slug: 'veteran',
    name: 'Veteran',
    description: 'Completed 25 challenges — a seasoned veteran of the SDGs.',
    imageUrl: null,
    category: BadgeCategory.CHALLENGE,
    pointsRequired: null,
    completionsRequired: 25,
  },
  {
    slug: 'legend',
    name: 'Legend',
    description: 'Completed 50 challenges — a legend in the making.',
    imageUrl: null,
    category: BadgeCategory.CHALLENGE,
    pointsRequired: null,
    completionsRequired: 50,
  },
  {
    slug: 'master',
    name: 'Master',
    description: 'Completed 100 challenges — a true master of sustainable action.',
    imageUrl: null,
    category: BadgeCategory.CHALLENGE,
    pointsRequired: null,
    completionsRequired: 100,
  },
];
