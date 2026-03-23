import { registry } from '../registry.js';

const T = { tags: ['Dashboard'] };
const pInt = (name: string) => ({
  in: 'query' as const,
  name,
  schema: { type: 'integer' as const },
});

const dashboardPaths = [
  ['/api/dashboard/summary', 'Overall summary stats'],
  ['/api/dashboard/analytics', 'Comprehensive analytics'],
  ['/api/dashboard/trends', 'Trend data'],
  ['/api/dashboard/leaderboard', 'Leaderboard data'],
  ['/api/dashboard/impact', 'Total impact metrics'],
  ['/api/dashboard/impact-distribution', 'Impact distribution over time'],
  ['/api/dashboard/geographic', 'Geographic impact data'],
  ['/api/dashboard/user-stats', 'User participation statistics'],
  ['/api/dashboard/user-growth', 'User growth timeline (A1)'],
  ['/api/dashboard/completion-rates', 'Challenge completion rates (B1)'],
  ['/api/dashboard/sdg-impact-timeline', 'SDG impact over 12 months (C2)'],
  ['/api/dashboard/social-engagement', 'Social engagement timeline (A3)'],
  ['/api/dashboard/top-contributors-sdg', 'Top contributors by SDG (D1)'],
  ['/api/dashboard/verification-status', 'Verification status breakdown (B3)'],
  ['/api/dashboard/avg-completion-time', 'Average challenge completion time (B4)'],
  ['/api/dashboard/points-distribution', 'Points distribution histogram (G1)'],
  ['/api/dashboard/difficulty-distribution', 'Challenge difficulty distribution'],
  ['/api/dashboard/user-type-comparison', 'USER vs EXPERT comparison'],
  ['/api/dashboard/streak-analysis', 'User activity streaks'],
  ['/api/dashboard/completion-time-heatmap', 'Completion patterns by day/hour'],
  ['/api/dashboard/cohort-retention', 'Cohort retention analysis'],
  ['/api/dashboard/challenge-popularity-trends', 'Challenge popularity over time'],
  ['/api/dashboard/urban-rural-participation', 'Urban vs rural participation'],
  ['/api/dashboard/comment-analytics', 'Comment engagement metrics'],
  ['/api/dashboard/sdg-co-occurrence', 'SDG co-occurrence matrix'],
  ['/api/dashboard/top-locations', 'Top locations by activity'],
  ['/api/dashboard/follow-network', 'Social network metrics'],
  ['/api/dashboard/regional-sdg-distribution', 'Regional SDG activity'],
  ['/api/dashboard/global-impact-map', 'Global choropleth map data'],
  ['/api/dashboard/sdg-target-achievement', 'SDG target achievement tracking'],
] as const;

for (const [path, summary] of dashboardPaths) {
  registry.registerPath({
    ...T,
    method: 'get',
    path,
    summary,
    responses: { 200: { description: summary } },
  });
}
