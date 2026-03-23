// @author Nishitha Thatha Anil
import React from 'react';
import { useTheme } from '../../../../context/ThemeContext';
import { analyticsAPI } from '../../../../services/api';
import { accent, secondary, danger } from '../../../../utils/chartColors';
import StatCard from '../../../../components/advanced-analytics/cards/StatCard';
import ChartCard from '../../../../components/advanced-analytics/cards/ChartCard';
import ThemedBarChart from '../../../../components/advanced-analytics/charts/ThemedBarChart';
import DataTable from '../../../../components/advanced-analytics/tables/DataTable';
import LoadingState from '../../../../components/advanced-analytics/common/LoadingState';
import ErrorState from '../../../../components/advanced-analytics/common/ErrorState';
import EmptyState from '../../../../components/advanced-analytics/common/EmptyState';
import ViewHeader from '../../../../components/advanced-analytics/common/ViewHeader';
import NerdPanel from '../../../../components/common/NerdPanel';
import useNerdStats from '../../../../hooks/useNerdStats';
import { useAnalyticsView } from '../../../../hooks/useAnalyticsView';

/**
 * Comparative Analytics View
 * User percentile rankings and month-over-month comparison
 *
 * API shapes:
 *   getUserPercentileRankings → [{id, username, user_type, sdg_points,
 *     challenges_completed, posts_count, followers, sdgs_engaged,
 *     points_percentile, completions_percentile, posts_percentile,
 *     followers_percentile, sdg_diversity_percentile, overall_percentile}]
 *


 */
const ComparativeAnalytics = () => {
  const { isDark } = useTheme();
  const { isNerdMode } = useNerdStats();

  const { loading, error, data, nerdStats, refetch } = useAnalyticsView(async () => {
    // Fetch both independently so one failure doesn't block the other
    const t0 = Date.now();
    const [percentilesResult, momResult] = await Promise.allSettled([
      analyticsAPI.getUserPercentileRankings(),
      analyticsAPI.getMonthOverMonth(),
    ]);
    const elapsed = Date.now() - t0;

    const percentiles =
      percentilesResult.status === 'fulfilled'
        ? Array.isArray(percentilesResult.value.data)
          ? percentilesResult.value.data
          : []
        : [];

    // getMonthOverMonth returns a single object, not an array
    const momRaw = momResult.status === 'fulfilled' ? momResult.value.data || {} : {};

    return {
      data: { percentiles, mom: momRaw },
      nerdStats: {
        percentiles: {
          responseTime: elapsed,
          rowCount: (percentilesResult.value?.data || []).length,
        },
        mom: { responseTime: elapsed, rowCount: (momResult.value?.data || []).length },
      },
    };
  });

  if (loading) return <LoadingState message="Loading comparative analytics..." />;
  if (error) return <ErrorState error={error} onRetry={refetch} />;
  if (!data)
    return (
      <EmptyState
        title="No Comparative Data"
        message="Comparative analytics data is not available yet."
        icon="📊"
      />
    );

  const { percentiles, mom } = data;

  // MoM data — backend returns {currentMonth: {newUsers, challengeJoins, completions, ...}, previousMonth: {...}}
  const current = mom.currentMonth || {};
  const previous = mom.previousMonth || {};

  // Compute growth rates on the frontend (backend doesn't return them separately)
  const pctChange = (cur, prev) => {
    const c = Number(cur) || 0;
    const p = Number(prev) || 0;
    if (p === 0) return c > 0 ? 100 : 0;
    return parseFloat((((c - p) / p) * 100).toFixed(1));
  };
  const growth = {
    newUsersGrowthPct: pctChange(current.newUsers, previous.newUsers),
    joinsGrowthPct: pctChange(current.challengeJoins, previous.challengeJoins),
    completionsGrowthPct: pctChange(current.completions, previous.completions),
  };

  const userGrowthPct = parseFloat(growth.newUsersGrowthPct || 0).toFixed(1);
  const completionGrowthPct = parseFloat(growth.completionsGrowthPct || 0).toFixed(1);

  // MoM comparison bar chart (current vs previous)
  const momComparisonData = {
    labels: ['New Users', 'Challenge Joins', 'Completions', 'Posts', 'Likes', 'Comments'],
    datasets: [
      {
        label: 'Current Month',
        data: [
          parseInt(current.newUsers) || 0,
          parseInt(current.challengeJoins) || 0,
          parseInt(current.completions) || 0,
          parseInt(current.posts) || 0,
          parseInt(current.likes) || 0,
          parseInt(current.comments) || 0,
        ],
        backgroundColor: accent(isDark),
        borderRadius: 4,
      },
      {
        label: 'Previous Month',
        data: [
          parseInt(previous.newUsers) || 0,
          parseInt(previous.challengeJoins) || 0,
          parseInt(previous.completions) || 0,
          parseInt(previous.posts) || 0,
          parseInt(previous.likes) || 0,
          parseInt(previous.comments) || 0,
        ],
        backgroundColor: isDark ? '#475569' : '#cbd5e1',
        borderRadius: 4,
      },
    ],
  };

  // Growth rates bar chart
  const growthBarData = {
    labels: ['User Growth', 'Joins Growth', 'Completion Growth'],
    datasets: [
      {
        label: 'Growth %',
        data: [
          parseFloat(growth.newUsersGrowthPct || 0),
          parseFloat(growth.joinsGrowthPct || 0),
          parseFloat(growth.completionsGrowthPct || 0),
        ],
        backgroundColor: [
          parseFloat(growth.newUsersGrowthPct || 0) >= 0 ? secondary(isDark) : danger(isDark),
          parseFloat(growth.joinsGrowthPct || 0) >= 0 ? secondary(isDark) : danger(isDark),
          parseFloat(growth.completionsGrowthPct || 0) >= 0 ? secondary(isDark) : danger(isDark),
        ],
        borderRadius: 6,
      },
    ],
  };

  // Top users by overall percentile
  const top20 = [...percentiles]
    .sort((a, b) => parseFloat(b.overallPercentile || 0) - parseFloat(a.overallPercentile || 0))
    .slice(0, 20);

  const percentileBarData = top20.length
    ? {
        labels: top20.map((u) => u.username || '—'),
        datasets: [
          {
            label: 'Overall Percentile',
            data: top20.map((u) => parseFloat(u.overallPercentile || 0)),
            backgroundColor: accent(isDark),
            borderRadius: 4,
          },
        ],
      }
    : null;

  // Percentile table
  const percentileColumns = [
    { key: 'rank', label: 'Rank', width: '7%' },
    { key: 'username', label: 'User', width: '18%' },
    { key: 'user_type', label: 'Type', width: '10%' },
    { key: 'overall_pct', label: 'Overall %ile', width: '13%' },
    { key: 'points_pct', label: 'Points %ile', width: '13%' },
    { key: 'completions_pct', label: 'Completions %ile', width: '15%' },
    { key: 'sdg_points', label: 'SDG Points', width: '12%' },
    { key: 'completed', label: 'Completed', width: '12%' },
  ];

  const percentileTableData = top20.map((u, idx) => ({
    rank: idx + 1,
    username: u.username || '—',
    user_type: u.userType || '—',
    overall_pct: `${parseFloat(u.overallPercentile || 0).toFixed(1)}%`,
    points_pct: `${parseFloat(u.pointsPercentile || 0).toFixed(1)}%`,
    completions_pct: `${parseFloat(u.completionsPercentile || 0).toFixed(1)}%`,
    sdg_points: parseInt(u.sdgPoints) || 0,
    completed: parseInt(u.challengesCompleted) || 0,
  }));

  const hasPercentiles = percentiles.length > 0;
  const hasMom = Object.keys(current).length > 0;

  if (!hasPercentiles && !hasMom)
    return (
      <EmptyState
        title="No Comparative Data"
        message="Comparative analytics data is not available yet."
        icon="📊"
      />
    );

  return (
    <div className="space-y-6">
      <ViewHeader
        title="Comparative Analytics"
        subtitle="User percentile rankings and month-over-month platform comparison"
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          icon="📈"
          label="User Growth (MTD)"
          value={`${userGrowthPct}%`}
          description="New users this month vs same days last month"
          color="blue"
        />
        <StatCard
          icon="✅"
          label="Completion Growth"
          value={`${completionGrowthPct}%`}
          description="Completions this month vs same days last month"
          color="green"
        />
        <StatCard
          icon="👥"
          label="New Users"
          value={parseInt(current.newUsers) || 0}
          description="This month"
          color="purple"
        />
        <StatCard
          icon="🎯"
          label="Completions"
          value={parseInt(current.completions) || 0}
          description="This month"
          color="orange"
        />
      </div>

      {hasMom && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <ChartCard
            title="Current vs Previous Month"
            subtitle="Key metrics comparison"
            nerdPanel={
              isNerdMode && (
                <NerdPanel
                  inline
                  info={{
                    title: 'Current vs Previous Month',
                    endpoint: '/api/analytics/comparative/month-over-month',
                    params: {},
                    description: 'Monthly completions with LAG window for MoM % change.',
                    sql: `WITH monthly AS (
  SELECT DATE_TRUNC('month', completed_at) AS month,
    COUNT(*) AS completions, SUM(quantity) AS impact
  FROM "UserChallenge" WHERE completed=true GROUP BY month
)
SELECT month, completions, impact,
  LAG(completions) OVER (ORDER BY month) AS prev_completions,
  ROUND((completions - LAG(completions) OVER (ORDER BY month))::numeric
    / NULLIF(LAG(completions) OVER (ORDER BY month),0)*100, 1) AS mom_pct_change
FROM monthly ORDER BY month DESC LIMIT $1`,
                    sqlParams: [12],
                  }}
                  responseTime={nerdStats.mom?.responseTime}
                  rowCount={nerdStats.mom?.rowCount}
                  cacheHeader="public, max-age=300, stale-while-revalidate=3600"
                />
              )
            }
          >
            <ThemedBarChart
              data={momComparisonData}
              options={{ scales: { y: { beginAtZero: true } } }}
            />
          </ChartCard>

          <ChartCard
            title="Month-over-Month Growth Rates"
            subtitle="Positive = green, Negative = red"
            nerdPanel={
              isNerdMode && (
                <NerdPanel
                  inline
                  info={{
                    title: 'Month-over-Month Growth Rates',
                    endpoint: '/api/analytics/comparative/month-over-month',
                    params: {},
                    description: 'Monthly completions with LAG window for MoM % change.',
                    sql: `WITH monthly AS (
  SELECT DATE_TRUNC('month', completed_at) AS month,
    COUNT(*) AS completions, SUM(quantity) AS impact
  FROM "UserChallenge" WHERE completed=true GROUP BY month
)
SELECT month, completions, impact,
  LAG(completions) OVER (ORDER BY month) AS prev_completions,
  ROUND((completions - LAG(completions) OVER (ORDER BY month))::numeric
    / NULLIF(LAG(completions) OVER (ORDER BY month),0)*100, 1) AS mom_pct_change
FROM monthly ORDER BY month DESC LIMIT $1`,
                    sqlParams: [12],
                  }}
                  responseTime={nerdStats.mom?.responseTime}
                  rowCount={nerdStats.mom?.rowCount}
                  cacheHeader="public, max-age=300, stale-while-revalidate=3600"
                />
              )
            }
          >
            <ThemedBarChart
              data={growthBarData}
              options={{
                plugins: { legend: { display: false } },
                scales: { y: { beginAtZero: false } },
              }}
            />
          </ChartCard>
        </div>
      )}

      {hasPercentiles && percentileBarData && (
        <ChartCard
          title="Top 20 Users by Overall Percentile"
          subtitle="Weighted: 35% points + 35% completions + 15% posts + 15% followers"
          nerdPanel={
            isNerdMode && (
              <NerdPanel
                inline
                info={{
                  title: 'Top 20 Users by Overall Percentile',
                  endpoint: '/api/analytics/comparative/user-percentiles',
                  params: {},
                  description:
                    'PERCENT_RANK() scores for points, completions, posts, and followers across all users.',
                  sql: `SELECT u.id, u.username,
  PERCENT_RANK() OVER (ORDER BY u.sdgPoints) AS points_percentile,
  PERCENT_RANK() OVER (ORDER BY completions.count) AS completions_percentile,
  PERCENT_RANK() OVER (ORDER BY posts.count) AS posts_percentile,
  PERCENT_RANK() OVER (ORDER BY followers.count) AS followers_percentile
FROM "User" u
LEFT JOIN (
  SELECT user_id, COUNT(*) AS count FROM "UserChallenge" WHERE completed=true GROUP BY user_id
) completions ON completions.userId=u.id
LEFT JOIN (SELECT user_id, COUNT(*) AS count FROM "Post" GROUP BY user_id) posts ON posts.userId=u.id
LEFT JOIN (SELECT following_id AS user_id, COUNT(*) AS count FROM "Follow" GROUP BY following_id) followers ON followers.userId=u.id
ORDER BY u.sdgPoints DESC`,
                  sqlParams: [],
                }}
                responseTime={nerdStats.percentiles?.responseTime}
                rowCount={nerdStats.percentiles?.rowCount}
                cacheHeader="public, max-age=300, stale-while-revalidate=3600"
              />
            )
          }
        >
          <ThemedBarChart
            data={percentileBarData}
            options={{
              plugins: { legend: { display: false } },
              scales: { y: { beginAtZero: true, max: 100 } },
            }}
          />
        </ChartCard>
      )}

      {hasPercentiles && percentileTableData.length > 0 && (
        <ChartCard
          title="User Percentile Rankings"
          subtitle="Top 20 by overall percentile score"
          height="auto"
          nerdPanel={
            isNerdMode && (
              <NerdPanel
                inline
                info={{
                  title: 'User Percentile Rankings',
                  endpoint: '/api/analytics/comparative/user-percentiles',
                  params: {},
                  description:
                    'PERCENT_RANK() scores for points, completions, posts, and followers across all users.',
                  sql: `SELECT u.id, u.username,
  PERCENT_RANK() OVER (ORDER BY u.sdgPoints) AS points_percentile,
  PERCENT_RANK() OVER (ORDER BY completions.count) AS completions_percentile,
  PERCENT_RANK() OVER (ORDER BY posts.count) AS posts_percentile,
  PERCENT_RANK() OVER (ORDER BY followers.count) AS followers_percentile
FROM "User" u
LEFT JOIN (
  SELECT user_id, COUNT(*) AS count FROM "UserChallenge" WHERE completed=true GROUP BY user_id
) completions ON completions.userId=u.id
LEFT JOIN (SELECT user_id, COUNT(*) AS count FROM "Post" GROUP BY user_id) posts ON posts.userId=u.id
LEFT JOIN (SELECT following_id AS user_id, COUNT(*) AS count FROM "Follow" GROUP BY following_id) followers ON followers.userId=u.id
ORDER BY u.sdgPoints DESC`,
                  sqlParams: [],
                }}
                responseTime={nerdStats.percentiles?.responseTime}
                rowCount={nerdStats.percentiles?.rowCount}
                cacheHeader="public, max-age=300, stale-while-revalidate=3600"
              />
            )
          }
        >
          <DataTable
            columns={percentileColumns}
            data={percentileTableData}
            emptyMessage="No percentile data"
          />
        </ChartCard>
      )}
    </div>
  );
};

export default ComparativeAnalytics;
