/**
 * Extended Analytics Controller — barrel re-export.
 * Source split into domain files under controllers/analytics/:
 *   engagement.ts   — Group A: user growth, difficulty, social trends, impact
 *   performance.ts  — Group B: completion rate, time heatmap, verification, avg time
 *   sdg.ts          — Group C: co-occurrence, timeline, age group, impact units, target achievement
 *   community.ts    — Group D: top contributors, network metrics, cohort retention, user type, network graph
 *   challenges.ts   — Group E: popularity trends, repeatable, cost-effectiveness, featured
 *   geographic.ts   — Group F: impact map, top locations, urban/rural, SDG by location, regional, diversity
 *   gamification.ts — Group G: points distribution, streaks, badge eligibility
 *   views.ts        — Group H: content engagement, SDG target stats
 */
export * from './analytics/engagement.js';
export * from './analytics/performance.js';
export * from './analytics/sdg.js';
export * from './analytics/community.js';
export * from './analytics/challenges.js';
export * from './analytics/geographic.js';
export * from './analytics/gamification.js';
export * from './analytics/views.js';
