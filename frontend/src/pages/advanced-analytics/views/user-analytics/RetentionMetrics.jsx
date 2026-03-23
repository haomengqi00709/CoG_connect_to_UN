// @author Nishitha Thatha Anil
import React from 'react';
import { useTheme } from '../../../../context/ThemeContext';
import { analyticsAPI } from '../../../../services/api';
import StatCard from '../../../../components/advanced-analytics/cards/StatCard';
import ChartCard from '../../../../components/advanced-analytics/cards/ChartCard';
import ThemedBarChart from '../../../../components/advanced-analytics/charts/ThemedBarChart';
import ThemedDoughnutChart from '../../../../components/advanced-analytics/charts/ThemedDoughnutChart';
import ThemedLineChart from '../../../../components/advanced-analytics/charts/ThemedLineChart';
import DataTable from '../../../../components/advanced-analytics/tables/DataTable';
import LoadingState from '../../../../components/advanced-analytics/common/LoadingState';
import ErrorState from '../../../../components/advanced-analytics/common/ErrorState';
import EmptyState from '../../../../components/advanced-analytics/common/EmptyState';
import InsightStrip from '../../../../components/advanced-analytics/common/InsightStrip';
import ViewHeader from '../../../../components/advanced-analytics/common/ViewHeader';
import NerdPanel from '../../../../components/common/NerdPanel';
import useNerdStats from '../../../../hooks/useNerdStats';
import { useAnalyticsView } from '../../../../hooks/useAnalyticsView';
import { accent, secondary, accentAlpha, secondaryAlpha } from '../../../../utils/chartColors';
import { NERD_SQL } from '../../../../utils/nerdSql';

/**
 * Retention Metrics View
 * User lifecycle and retention analysis using /analytics/users/lifecycle
 */
const RetentionMetrics = () => {
  const { isDark } = useTheme();
  const { isNerdMode } = useNerdStats();

  const {
    loading,
    error,
    data,
    nerdStats,
    refetch: fetchData,
  } = useAnalyticsView(async () => {
    const t0 = Date.now();
    const [lifecycleRes, cohortRes, growthRes] = await Promise.all([
      analyticsAPI.getUserLifecycle(),
      analyticsAPI.getCohortRetention(),
      analyticsAPI.getPlatformGrowthTrends(),
    ]);
    const elapsed = Date.now() - t0;
    return {
      data: {
        lifecycle: lifecycleRes.data || [],
        cohort: cohortRes.data || [],
        // getPlatformGrowthTrends returns long-format rows: {month, metric_type, monthly_count, cumulative_value}
        // Extract the 'Users' metric and normalize to {month, new_users, total_users}
        growth: (growthRes.data || [])
          .filter((r) => r.metricType === 'Users')
          .map((r) => ({
            month: r.month
              ? new Date(r.month).toLocaleDateString('en-US', { month: 'short', year: '2-digit' })
              : '',
            newUsers: parseInt(r.monthlyCount) || 0,
            totalUsers: parseInt(r.cumulativeValue) || 0,
          }))
          .sort((a, b) => (a.month < b.month ? -1 : 1)),
      },
      nerdStats: {
        lifecycle: { responseTime: elapsed, rowCount: (lifecycleRes.data || []).length },
        cohort: { responseTime: elapsed, rowCount: (cohortRes.data || []).length },
        growth: { responseTime: elapsed, rowCount: (growthRes.data || []).length },
      },
    };
  });

  if (loading) return <LoadingState message="Loading retention metrics..." />;
  if (error) return <ErrorState error={error} onRetry={fetchData} />;
  if (!data || !data.lifecycle.length)
    return (
      <EmptyState
        title="No Retention Data"
        message="Retention data is not available yet."
        icon="📊"
      />
    );

  const { lifecycle, growth } = data;

  // Lifecycle stage distribution
  const stageMap = {};
  lifecycle.forEach((u) => {
    stageMap[u.lifecycleStage] = (stageMap[u.lifecycleStage] || 0) + 1;
  });
  const stageColors = isDark
    ? ['#a78bfa', '#34d399', '#fb923c', '#60a5fa', '#f472b6', '#fbbf24']
    : ['#7c3aed', '#059669', '#d97706', '#2563eb', '#db2777', '#d97706'];

  const lifecycleChartData = {
    labels: Object.keys(stageMap).map((s) => s.replace(/_/g, ' ')),
    datasets: [
      {
        data: Object.values(stageMap),
        backgroundColor: stageColors,
        borderWidth: 2,
      },
    ],
  };

  // Engagement score distribution
  const engagementBuckets = [0, 20, 40, 60, 80];
  const engagementData = {
    labels: engagementBuckets.map((b) => `${b}–${b + 19}`),
    datasets: [
      {
        label: 'Users',
        data: engagementBuckets.map(
          (b) =>
            lifecycle.filter((u) => (u.activityScore || 0) >= b && (u.activityScore || 0) < b + 20)
              .length,
        ),
        backgroundColor: accent(isDark),
        borderRadius: 6,
      },
    ],
  };

  // Growth trend chart
  const growthChartData = growth.length
    ? {
        labels: growth.slice(-12).map((g) => g.month || g.period || ''),
        datasets: [
          {
            label: 'New Users',
            data: growth.slice(-12).map((g) => g.newUsers || 0),
            borderColor: accent(isDark),
            backgroundColor: accentAlpha(isDark, 0.1),
            tension: 0.4,
            fill: true,
          },
          {
            label: 'Retained Users',
            data: growth.slice(-12).map((g) => g.totalUsers || 0),
            borderColor: secondary(isDark),
            backgroundColor: secondaryAlpha(isDark, 0.1),
            tension: 0.4,
            fill: true,
          },
        ],
      }
    : null;

  // Retention summary stats
  const totalUsers = lifecycle.length;
  const activeUsers = lifecycle.filter((u) =>
    ['active', 'power_user', 'new'].includes(u.lifecycleStage),
  ).length;
  const atRiskUsers = lifecycle.filter((u) =>
    ['at_risk', 'churned', 'dormant'].includes(u.lifecycleStage),
  ).length;
  const avgEngagement = lifecycle.length
    ? (lifecycle.reduce((s, u) => s + (u.activityScore || 0), 0) / lifecycle.length).toFixed(1)
    : 0;

  // Lifecycle table
  const stageColumns = [
    { key: 'stage', label: 'Lifecycle Stage', width: '30%' },
    { key: 'count', label: 'Users', width: '15%' },
    { key: 'percentage', label: '% of Total', width: '15%' },
    { key: 'avg_score', label: 'Avg Score', width: '15%' },
    { key: 'health', label: 'Health', width: '25%' },
  ];

  const healthMap = {
    new: '🆕 Onboarding',
    active: '✅ Healthy',
    power_user: '🏆 Excellent',
    at_risk: '⚠️ At Risk',
    dormant: '😴 Dormant',
    churned: '❌ Churned',
  };

  const stageTableData = Object.entries(stageMap).map(([stage, count]) => {
    const stageUsers = lifecycle.filter((u) => u.lifecycleStage === stage);
    const avgScore = stageUsers.length
      ? (stageUsers.reduce((s, u) => s + (u.activityScore || 0), 0) / stageUsers.length).toFixed(1)
      : 0;
    return {
      stage: stage.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
      count,
      percentage: `${((count / totalUsers) * 100).toFixed(1)}%`,
      avg_score: avgScore,
      health: healthMap[stage] || stage,
    };
  });

  // Insight computed values
  const powerUsers = lifecycle.filter((u) => u.lifecycleStage === 'power_user').length;
  const churnedUsers = lifecycle.filter((u) => u.lifecycleStage === 'churned').length;
  const retentionRate = totalUsers > 0 ? ((activeUsers / totalUsers) * 100).toFixed(0) : 0;
  const highEngagers = lifecycle.filter((u) => (u.activityScore || 0) >= 60).length;
  const highEngPct = totalUsers > 0 ? Math.round((highEngagers / totalUsers) * 100) : 0;
  const nudgeCount = lifecycle.filter(
    (u) => (u.activityScore || 0) >= 20 && (u.activityScore || 0) < 40,
  ).length;
  const recentGrowth = growth.slice(-3);
  const growthTrend =
    recentGrowth.length >= 2
      ? recentGrowth[recentGrowth.length - 1].newUsers - recentGrowth[0].newUsers
      : 0;

  return (
    <div className="space-y-6">
      <ViewHeader
        title="Retention Metrics"
        subtitle="User lifecycle stages, engagement scores, and retention analysis"
      />

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          icon="👥"
          label="Total Users"
          value={totalUsers}
          description="In lifecycle analysis"
          color="blue"
        />
        <StatCard
          icon="✅"
          label="Active Users"
          value={activeUsers}
          trendValue={`${((activeUsers / totalUsers) * 100).toFixed(0)}% retention`}
          description="Active & power users"
          color="green"
        />
        <StatCard
          icon="⚠️"
          label="At-Risk Users"
          value={atRiskUsers}
          trendValue={`${((atRiskUsers / totalUsers) * 100).toFixed(0)}% at risk`}
          description="Need re-engagement"
          color="orange"
        />
        <StatCard
          icon="📊"
          label="Avg Engagement"
          value={avgEngagement}
          description="Activity score /100"
          color="purple"
        />
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard
          title="Lifecycle Stage Distribution"
          subtitle="Where users sit in the engagement funnel — from new signups to churned accounts"
          nerdPanel={
            isNerdMode && (
              <NerdPanel
                inline
                info={{
                  title: 'Lifecycle Stage Distribution',
                  endpoint: '/api/analytics/users/lifecycle',
                  params: {},
                  description:
                    'User lifecycle stage per user — derived from days_since_last_activity and challenge count.',
                  sql: `SELECT u.id, u.username,
  EXTRACT(DAY FROM NOW() - MAX(uc.completedAt)) AS days_since_last_activity,
  COUNT(uc.id) FILTER (WHERE uc.completed=true) AS challenges_completed,
  CASE
    WHEN COUNT(uc.id) > 10 AND EXTRACT(DAY FROM NOW() - MAX(uc.completedAt)) <= 7 THEN 'power_user'
    WHEN EXTRACT(DAY FROM NOW() - MAX(uc.completedAt)) <= 30 THEN 'active'
    WHEN EXTRACT(DAY FROM NOW() - MAX(uc.completedAt)) <= 14 THEN 'new'
    WHEN EXTRACT(DAY FROM NOW() - MAX(uc.completedAt)) <= 90 THEN 'at_risk'
    WHEN COUNT(uc.id) > 0 THEN 'dormant'
    ELSE 'churned'
  END AS lifecycle_stage,
  ROUND(LEAST(100, COUNT(uc.id)*5 + GREATEST(0, 30 - EXTRACT(DAY FROM NOW() - MAX(uc.completedAt)))::int)) AS activity_score
FROM "User" u
LEFT JOIN "UserChallenge" uc ON uc.userId=u.id
GROUP BY u.id, u.username`,
                  sqlParams: [],
                  cacheHeader: 'public, max-age=300, stale-while-revalidate=3600',
                }}
                responseTime={nerdStats.lifecycle?.responseTime}
                rowCount={nerdStats.lifecycle?.rowCount}
              />
            )
          }
          footer={
            <InsightStrip
              items={[
                {
                  icon: '🏆',
                  label: 'Power users:',
                  value: `${powerUsers} (${((powerUsers / totalUsers) * 100).toFixed(0)}%)`,
                  signal: 'positive',
                },
                {
                  icon: '✅',
                  label: 'Retention rate:',
                  value: `${retentionRate}% active or new`,
                  signal: Number(retentionRate) >= 60 ? 'positive' : 'negative',
                },
                {
                  icon: '❌',
                  label: 'Churned:',
                  value: `${churnedUsers} users need win-back campaigns`,
                  signal: churnedUsers > 0 ? 'negative' : 'positive',
                },
              ]}
            />
          }
        >
          <ThemedDoughnutChart data={lifecycleChartData} />
        </ChartCard>

        <ChartCard
          title="Engagement Score Distribution"
          subtitle="How engaged your user base is on a 0–100 activity score — ideal to identify high-value segments"
          nerdPanel={
            isNerdMode && (
              <NerdPanel
                inline
                info={{
                  title: 'Engagement Score Distribution',
                  endpoint: '/api/analytics/users/lifecycle',
                  params: {},
                  description: 'Activity score distribution (0-100 buckets) from lifecycle data.',
                  sql: `SELECT u.id, u.username,
  EXTRACT(DAY FROM NOW() - MAX(uc.completedAt)) AS days_since_last_activity,
  COUNT(uc.id) FILTER (WHERE uc.completed=true) AS challenges_completed,
  CASE
    WHEN COUNT(uc.id) > 10 AND EXTRACT(DAY FROM NOW() - MAX(uc.completedAt)) <= 7 THEN 'power_user'
    WHEN EXTRACT(DAY FROM NOW() - MAX(uc.completedAt)) <= 30 THEN 'active'
    WHEN EXTRACT(DAY FROM NOW() - MAX(uc.completedAt)) <= 14 THEN 'new'
    WHEN EXTRACT(DAY FROM NOW() - MAX(uc.completedAt)) <= 90 THEN 'at_risk'
    WHEN COUNT(uc.id) > 0 THEN 'dormant'
    ELSE 'churned'
  END AS lifecycle_stage,
  ROUND(LEAST(100, COUNT(uc.id)*5 + GREATEST(0, 30 - EXTRACT(DAY FROM NOW() - MAX(uc.completedAt)))::int)) AS activity_score
FROM "User" u
LEFT JOIN "UserChallenge" uc ON uc.userId=u.id
GROUP BY u.id, u.username`,
                  sqlParams: [],
                  cacheHeader: 'public, max-age=300, stale-while-revalidate=3600',
                }}
                responseTime={nerdStats.lifecycle?.responseTime}
                rowCount={nerdStats.lifecycle?.rowCount}
              />
            )
          }
          footer={
            <InsightStrip
              items={[
                {
                  icon: '📊',
                  label: 'Avg engagement score:',
                  value: avgEngagement,
                  signal: Number(avgEngagement) >= 50 ? 'positive' : 'neutral',
                },
                {
                  icon: '⚡',
                  label: 'Highly engaged (60+):',
                  value: `${highEngagers} users (${highEngPct}%)`,
                  signal: highEngPct >= 30 ? 'positive' : 'neutral',
                },
                {
                  icon: '💡',
                  label: 'Opportunity:',
                  value: `${nudgeCount} users in 20–39 range can be nudged up`,
                  signal: 'info',
                },
              ]}
            />
          }
        >
          <ThemedBarChart
            data={engagementData}
            options={{ plugins: { legend: { display: false } } }}
          />
        </ChartCard>
      </div>

      {/* Growth Trend */}
      {growthChartData && (
        <ChartCard
          title="Platform Growth Trend (Last 12 Months)"
          subtitle="New vs total users month over month — tracks whether the platform is growing and retaining"
          nerdPanel={
            isNerdMode && (
              <NerdPanel
                inline
                info={{
                  title: 'Platform Growth Trend (Last 12 Months)',
                  description:
                    'Monthly user growth from platform_growth trends, filtered to Users metric_type.',
                  ...NERD_SQL.platformGrowth,
                }}
                responseTime={nerdStats.growth?.responseTime}
                rowCount={nerdStats.growth?.rowCount}
              />
            )
          }
          footer={
            <InsightStrip
              items={[
                {
                  icon: '📈',
                  label: 'Growth trend:',
                  value:
                    growthTrend >= 0
                      ? `+${growthTrend} new users in last 3 months`
                      : `${growthTrend} in last 3 months`,
                  signal: growthTrend >= 0 ? 'positive' : 'negative',
                },
                {
                  icon: '👥',
                  label: 'Latest total:',
                  value: `${growth[growth.length - 1]?.totalUsers || 0} users`,
                  signal: 'info',
                },
                {
                  icon: '🆕',
                  label: 'Latest new users:',
                  value: growth[growth.length - 1]?.newUsers || 0,
                  signal: 'positive',
                },
              ]}
            />
          }
        >
          <ThemedLineChart data={growthChartData} />
        </ChartCard>
      )}

      {/* Lifecycle Stage Table */}
      <ChartCard
        title="Lifecycle Stage Breakdown"
        nerdPanel={
          isNerdMode && (
            <NerdPanel
              inline
              info={{
                title: 'Lifecycle Stage Breakdown',
                endpoint: '/api/analytics/users/lifecycle',
                params: {},
                description:
                  'User lifecycle stage per user — derived from days_since_last_activity and challenge count.',
                sql: `SELECT u.id, u.username,
  EXTRACT(DAY FROM NOW() - MAX(uc.completedAt)) AS days_since_last_activity,
  COUNT(uc.id) FILTER (WHERE uc.completed=true) AS challenges_completed,
  CASE
    WHEN COUNT(uc.id) > 10 AND EXTRACT(DAY FROM NOW() - MAX(uc.completedAt)) <= 7 THEN 'power_user'
    WHEN EXTRACT(DAY FROM NOW() - MAX(uc.completedAt)) <= 30 THEN 'active'
    WHEN EXTRACT(DAY FROM NOW() - MAX(uc.completedAt)) <= 14 THEN 'new'
    WHEN EXTRACT(DAY FROM NOW() - MAX(uc.completedAt)) <= 90 THEN 'at_risk'
    WHEN COUNT(uc.id) > 0 THEN 'dormant'
    ELSE 'churned'
  END AS lifecycle_stage,
  ROUND(LEAST(100, COUNT(uc.id)*5 + GREATEST(0, 30 - EXTRACT(DAY FROM NOW() - MAX(uc.completedAt)))::int)) AS activity_score
FROM "User" u
LEFT JOIN "UserChallenge" uc ON uc.userId=u.id
GROUP BY u.id, u.username`,
                sqlParams: [],
                cacheHeader: 'public, max-age=300, stale-while-revalidate=3600',
              }}
              responseTime={nerdStats.lifecycle?.responseTime}
              rowCount={nerdStats.lifecycle?.rowCount}
            />
          )
        }
      >
        <DataTable columns={stageColumns} data={stageTableData} emptyMessage="No lifecycle data" />
      </ChartCard>
    </div>
  );
};

export default RetentionMetrics;
