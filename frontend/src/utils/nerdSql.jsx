// @author Nishitha Thatha Anil
/**
 * nerdSql.js
 * Canonical NerdPanel info objects for SQL strings shared across 2+ panels.
 * Spread into NerdPanel info props to avoid verbatim duplication:
 *
 *   <NerdPanel inline info={{ title: '...', description: '...', ...NERD_SQL.socialTrends }} ... />
 */

export const NERD_SQL = {
  // ── Social engagement trends (posts / likes / comments over time) ──────────
  // Used in: PostEngagement (3×), CommentActivity (3×), EngagementOverview (3×), TrendingTopics (1×)
  socialTrends: {
    endpoint: '/api/analytics/engagement/social-trends',
    params: { days: 365 },
    sqlParams: [365],
    cacheHeader: 'public, max-age=300, stale-while-revalidate=3600',
    sql: `WITH daily_stats AS (
  SELECT DATE_TRUNC('day', created_at) AS period, 'posts' AS metric, COUNT(*) AS count
  FROM "Post" WHERE created_at >= NOW() - make_interval(days => $1) GROUP BY period
  UNION ALL
  SELECT DATE_TRUNC('day', created_at), 'likes', COUNT(*)
  FROM "Like" WHERE created_at >= NOW() - make_interval(days => $1) GROUP BY DATE_TRUNC('day', created_at)
  UNION ALL
  SELECT DATE_TRUNC('day', created_at), 'comments', COUNT(*)
  FROM "Comment" WHERE created_at >= NOW() - make_interval(days => $1) GROUP BY DATE_TRUNC('day', created_at)
)
SELECT period, metric, count FROM daily_stats ORDER BY period, metric`,
  },

  // ── User growth timeline (weekly signups + cumulative) ────────────────────
  // Used in: EngagementOverview, AcquisitionSources, ActivityPatterns
  userGrowth: {
    endpoint: '/api/analytics/engagement/user-growth',
    params: { interval: 'week', days: 365 },
    sqlParams: ['week', 365],
    cacheHeader: 'public, max-age=300, stale-while-revalidate=3600',
    sql: `SELECT DATE_TRUNC($1, created_at) AS period,
  COUNT(*) FILTER (WHERE user_type = 'USER') AS new_users,
  COUNT(*) FILTER (WHERE user_type = 'EXPERT') AS new_experts,
  COUNT(*) AS total_new,
  SUM(COUNT(*)) OVER (ORDER BY DATE_TRUNC($1, created_at)) AS cumulative_total
FROM "User"
WHERE created_at >= NOW() - make_interval(days => $2)
GROUP BY period
ORDER BY period ASC`,
  },

  // ── Top SDGs by completion count ──────────────────────────────────────────
  // Used in: ImpactTimeline, TrendingTopics, GoalDistribution, Dashboard
  topSdgs: {
    endpoint: '/api/analytics/sdgs/top',
    params: { limit: 10 },
    sqlParams: [10],
    cacheHeader: 'public, max-age=60, stale-while-revalidate=300',
    sql: `WITH challenge_completions AS (
  SELECT challenge_id, COUNT(*) AS completion_count, COALESCE(SUM(quantity),0) AS total_impact
  FROM "UserChallenge" WHERE completed=true GROUP BY challenge_id
)
SELECT s.sdgNumber, s.name, s.color,
  COALESCE(SUM(cc.completion_count),0) AS completion_count,
  COALESCE(SUM(cc.total_impact),0) AS total_impact
FROM "SDG" s
JOIN "ChallengeSdgMapping" m ON m.sdgId=s.id AND m.is_primary=true
LEFT JOIN challenge_completions cc ON cc.challengeId=m.challengeId
GROUP BY s.sdgNumber, s.name, s.color
ORDER BY completion_count DESC LIMIT $1`,
  },

  // ── Cohort retention (monthly cohorts × months_since_join) ───────────────
  // Used in: CohortAnalysis (2×), RetentionMetrics
  cohortRetention: {
    endpoint: '/api/analytics/community/cohort-retention',
    params: {},
    sqlParams: [],
    cacheHeader: 'public, max-age=300, stale-while-revalidate=3600',
    sql: `WITH cohorts AS (
  SELECT DATE_TRUNC('month', created_at) AS cohort_month, id AS user_id
  FROM "User" WHERE created_at >= NOW() - INTERVAL '12 months'
),
cohort_sizes AS (
  SELECT cohort_month, COUNT(*) AS cohort_size FROM cohorts GROUP BY cohort_month
),
activity AS (
  SELECT DISTINCT c.cohort_month, c.userId,
    DATE_TRUNC('month', uc.completedAt) AS activity_month,
    EXTRACT(MONTH FROM AGE(DATE_TRUNC('month', uc.completedAt), c.cohort_month)) AS months_since_join
  FROM cohorts c
  LEFT JOIN "UserChallenge" uc ON c.userId=uc.userId AND uc.completed=true
  WHERE uc.completedAt IS NOT NULL
)
SELECT activity.cohort_month, activity.months_since_join,
  COUNT(DISTINCT activity.userId) AS active_users,
  cs.cohort_size,
  ROUND(COUNT(DISTINCT activity.userId)*100.0 / NULLIF(cs.cohort_size,0), 1) AS retention_pct
FROM activity
JOIN cohort_sizes cs ON cs.cohort_month=activity.cohort_month
GROUP BY activity.cohort_month, activity.months_since_join, cs.cohort_size
ORDER BY activity.cohort_month, activity.months_since_join`,
  },

  // ── RFM segmentation ──────────────────────────────────────────────────────
  // Used in: CohortAnalysis (3×), RetentionMetrics
  rfmSegments: {
    endpoint: '/api/analytics/users/rfm-segments',
    params: {},
    sqlParams: [],
    cacheHeader: 'public, max-age=300, stale-while-revalidate=3600',
    sql: `WITH rfm AS (
  SELECT u.id, u.username,
    EXTRACT(DAY FROM NOW() - MAX(uc.completedAt)) AS recency_days,
    COUNT(uc.id) FILTER (WHERE uc.completed=true) AS frequency,
    COALESCE(SUM(uc.quantity),0) AS monetary
  FROM "User" u LEFT JOIN "UserChallenge" uc ON uc.userId=u.id
  GROUP BY u.id, u.username
)
SELECT *, CASE
  WHEN recency_days <= 7  AND frequency >= 10 THEN 'Champions'
  WHEN recency_days <= 30 AND frequency >= 5  THEN 'Loyal Customers'
  WHEN recency_days <= 30 AND frequency >= 1  THEN 'Potential Loyalists'
  WHEN recency_days > 90  AND frequency >= 5  THEN 'At-Risk Loyal'
  WHEN recency_days > 90  AND frequency = 0   THEN 'Lost Users'
  ELSE 'Casual Users'
END AS segment_name
FROM rfm ORDER BY frequency DESC, recency_days ASC`,
  },

  // ── Churn risk scoring ────────────────────────────────────────────────────
  // Used in: ChurnRisk (3×), RiskAlerts (3×)
  churnRisk: {
    endpoint: '/api/analytics/predictive/churn-risk',
    params: {},
    sqlParams: [],
    cacheHeader: 'public, max-age=300, stale-while-revalidate=3600',
    sql: `SELECT u.id, u.username, u.name,
  EXTRACT(DAY FROM NOW() - MAX(uc.completedAt)) AS days_since_last_activity,
  COUNT(uc.id) FILTER (WHERE uc.completed=true) AS challenges_completed,
  CASE
    WHEN EXTRACT(DAY FROM NOW() - MAX(uc.completedAt)) > 60 THEN 'high'
    WHEN EXTRACT(DAY FROM NOW() - MAX(uc.completedAt)) > 30 THEN 'medium'
    ELSE 'low'
  END AS risk_tier,
  ROUND(LEAST(100, EXTRACT(DAY FROM NOW() - COALESCE(MAX(uc.completedAt), u.createdAt))*1.5))::int AS churn_risk_score
FROM "User" u
LEFT JOIN "UserChallenge" uc ON uc.userId=u.id
GROUP BY u.id, u.username, u.name, u.createdAt
ORDER BY churn_risk_score DESC`,
  },

  // ── Platform growth (monthly users + completions) ─────────────────────────
  // Used in: TemporalAnalytics, TrendPredictions, ForecastingModels
  platformGrowth: {
    endpoint: '/api/analytics/temporal/platform-growth',
    params: {},
    sqlParams: [],
    cacheHeader: 'public, max-age=60, stale-while-revalidate=300',
    sql: `SELECT DATE_TRUNC('month', created_at) AS month,
  'Users' AS metric_type,
  COUNT(*) AS monthly_count,
  SUM(COUNT(*)) OVER (ORDER BY DATE_TRUNC('month', created_at)) AS cumulative_value
FROM "User" GROUP BY month
UNION ALL
SELECT DATE_TRUNC('month', completed_at), 'Challenge Completions', COUNT(*),
  SUM(COUNT(*)) OVER (ORDER BY DATE_TRUNC('month', completed_at))
FROM "UserChallenge" WHERE completed=true
GROUP BY DATE_TRUNC('month', completed_at)
ORDER BY month ASC`,
  },

  // ── Challenge completion rate detail ──────────────────────────────────────
  // Used in: DropOffPoints (3×), CompletionRates
  completionRateDetail: {
    endpoint: '/api/analytics/challenges/completion-rate-detail',
    params: {},
    sqlParams: [],
    cacheHeader: 'public, max-age=300, stale-while-revalidate=3600',
    sql: `SELECT c.id, c.title, c.difficulty,
  COUNT(uc.id) AS joined_count,
  COUNT(uc.id) FILTER (WHERE uc.completed=true) AS completed_count,
  COUNT(uc.id) FILTER (WHERE uc.completed=false) AS in_progress_count,
  AVG(EXTRACT(EPOCH FROM (uc.completedAt - uc.joined_at))/3600)
    FILTER (WHERE uc.completed=true) AS avg_hours_to_complete
FROM "Challenge" c
LEFT JOIN "UserChallenge" uc ON uc.challengeId=c.id
GROUP BY c.id, c.title, c.difficulty
ORDER BY joined_count DESC`,
  },

  // ── Network centrality (full weighted score) ──────────────────────────────
  // Used in: NetworkAnalytics (5×)
  networkCentrality: {
    endpoint: '/api/analytics/network/centrality',
    params: { limit: 50 },
    sqlParams: [50],
    cacheHeader: 'public, max-age=300, stale-while-revalidate=3600',
    sql: `WITH
follower_agg  AS (SELECT following_id AS user_id, COUNT(*) AS in_degree   FROM "Follow" GROUP BY following_id),
following_agg AS (SELECT follower_id  AS user_id, COUNT(*) AS out_degree  FROM "Follow" GROUP BY follower_id),
post_agg      AS (SELECT user_id, COUNT(*) AS posts_created               FROM "Post"   GROUP BY user_id),
like_agg      AS (SELECT p.userId, COUNT(*) AS likes_received            FROM "Post" p JOIN "Like" l ON l.postId=p.id GROUP BY p.userId),
comment_agg   AS (SELECT p.userId, COUNT(*) AS comments_received         FROM "Post" p JOIN "Comment" c ON c.postId=p.id GROUP BY p.userId),
mutual_agg    AS (SELECT f1.followingId AS user_id, COUNT(*) AS mutual_connections FROM "Follow" f1 JOIN "Follow" f2 ON f2.followerId=f1.followingId AND f2.followingId=f1.followerId GROUP BY f1.followingId)
SELECT u.id, u.username, u.name, u.userType, u.sdgPoints,
  COALESCE(fi.in_degree,0) AS in_degree, COALESCE(fo.out_degree,0) AS out_degree,
  COALESCE(fi.in_degree,0)+COALESCE(fo.out_degree,0) AS total_degree,
  COALESCE(pa.posts_created,0) AS posts_created, COALESCE(la.likes_received,0) AS likes_received,
  COALESCE(ca.comments_received,0) AS comments_received, COALESCE(ma.mutual_connections,0) AS mutual_connections,
  ROUND((COALESCE(fi.in_degree,0)*3+COALESCE(pa.posts_created,0)*2+(COALESCE(la.likes_received,0)+COALESCE(ca.comments_received,0))*0.5)::numeric,2) AS centrality_score
FROM "User" u
LEFT JOIN follower_agg fi ON fi.userId=u.id LEFT JOIN following_agg fo ON fo.userId=u.id
LEFT JOIN post_agg pa ON pa.userId=u.id LEFT JOIN like_agg la ON la.userId=u.id
LEFT JOIN comment_agg ca ON ca.userId=u.id LEFT JOIN mutual_agg ma ON ma.userId=u.id
WHERE u.deletedAt IS NULL ORDER BY centrality_score DESC LIMIT $1`,
  },
};
