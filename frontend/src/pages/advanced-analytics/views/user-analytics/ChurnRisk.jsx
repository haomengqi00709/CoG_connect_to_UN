// @author Nishitha Thatha Anil
import React from 'react';
import { useTheme } from '../../../../context/ThemeContext';
import { analyticsAPI } from '../../../../services/api';
import StatCard from '../../../../components/advanced-analytics/cards/StatCard';
import ChartCard from '../../../../components/advanced-analytics/cards/ChartCard';
import ThemedBarChart from '../../../../components/advanced-analytics/charts/ThemedBarChart';
import ThemedDoughnutChart from '../../../../components/advanced-analytics/charts/ThemedDoughnutChart';
import DataTable from '../../../../components/advanced-analytics/tables/DataTable';
import LoadingState from '../../../../components/advanced-analytics/common/LoadingState';
import ErrorState from '../../../../components/advanced-analytics/common/ErrorState';
import EmptyState from '../../../../components/advanced-analytics/common/EmptyState';
import InsightStrip from '../../../../components/advanced-analytics/common/InsightStrip';
import ViewHeader from '../../../../components/advanced-analytics/common/ViewHeader';
import SectionCard from '../../../../components/advanced-analytics/common/SectionCard';
import NerdPanel from '../../../../components/common/NerdPanel';
import useNerdStats from '../../../../hooks/useNerdStats';
import { useAnalyticsView } from '../../../../hooks/useAnalyticsView';
import { NERD_SQL } from '../../../../utils/nerdSql';

/**
 * Churn Risk View
 * Displays churn risk predictions using /analytics/predictive/churn-risk
 */
const ChurnRisk = () => {
  const { colors, isDark } = useTheme();
  const { isNerdMode } = useNerdStats();

  const {
    loading,
    error,
    data,
    nerdStats,
    refetch: fetchData,
  } = useAnalyticsView(async () => {
    const t0 = Date.now();
    const [churnRes, lifecycleRes] = await Promise.all([
      analyticsAPI.getChurnRiskPrediction(),
      analyticsAPI.getUserLifecycle(),
    ]);
    const elapsed = Date.now() - t0;
    return {
      data: {
        churn: churnRes.data || [],
        lifecycle: lifecycleRes.data || [],
      },
      nerdStats: {
        churn: { responseTime: elapsed, rowCount: (churnRes.data || []).length },
        lifecycle: { responseTime: elapsed, rowCount: (lifecycleRes.data || []).length },
      },
    };
  });

  if (loading) return <LoadingState message="Loading churn risk analysis..." />;
  if (error) return <ErrorState error={error} onRetry={fetchData} />;
  if (!data || !data.churn.length)
    return (
      <EmptyState title="No Churn Data" message="Churn risk data is not available yet." icon="⚠️" />
    );

  const { churn, lifecycle } = data;

  // Risk tier counts
  const highRisk = churn.filter((u) => u.churnRiskScore >= 70).length;
  const mediumRisk = churn.filter((u) => u.churnRiskScore >= 40 && u.churnRiskScore < 70).length;
  const lowRisk = churn.filter((u) => u.churnRiskScore < 40).length;

  // Risk distribution chart
  const riskDistributionData = {
    labels: ['High Risk (≥70)', 'Medium Risk (40-69)', 'Low Risk (<40)'],
    datasets: [
      {
        data: [highRisk, mediumRisk, lowRisk],
        backgroundColor: isDark
          ? ['#ef4444', '#f59e0b', '#10b981']
          : ['#ef4444', '#f59e0b', '#10b981'],
        borderWidth: 2,
      },
    ],
  };

  // Risk score distribution histogram
  const buckets = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90];
  const histogramData = {
    labels: buckets.map((b) => `${b}-${b + 9}`),
    datasets: [
      {
        label: 'Users',
        data: buckets.map(
          (b) => churn.filter((u) => u.churnRiskScore >= b && u.churnRiskScore < b + 10).length,
        ),
        backgroundColor: buckets.map((b) =>
          b >= 70
            ? 'rgba(239,68,68,0.8)'
            : b >= 40
              ? 'rgba(245,158,11,0.8)'
              : 'rgba(16,185,129,0.8)',
        ),
        borderRadius: 6,
      },
    ],
  };

  // Lifecycle breakdown
  const lifecycleMap = {};
  lifecycle.forEach((u) => {
    lifecycleMap[u.lifecycleStage] = (lifecycleMap[u.lifecycleStage] || 0) + 1;
  });
  const lifecycleData = {
    labels: Object.keys(lifecycleMap),
    datasets: [
      {
        data: Object.values(lifecycleMap),
        backgroundColor: isDark
          ? ['#a78bfa', '#34d399', '#fb923c', '#60a5fa', '#f472b6']
          : ['#7c3aed', '#059669', '#d97706', '#2563eb', '#db2777'],
        borderWidth: 2,
      },
    ],
  };

  // High-risk users table
  const topAtRisk = [...churn].sort((a, b) => b.churnRiskScore - a.churnRiskScore).slice(0, 10);

  const atRiskColumns = [
    { key: 'username', label: 'User', width: '25%' },
    { key: 'churn_risk_score', label: 'Risk Score', width: '15%' },
    { key: 'risk_tier', label: 'Risk Tier', width: '15%' },
    { key: 'days_since_last_activity', label: 'Days Inactive', width: '15%' },
    { key: 'challenges_completed', label: 'Completions', width: '15%' },
    { key: 'recommended_action', label: 'Action', width: '15%' },
  ];

  const atRiskRows = topAtRisk.map((u) => ({
    username: u.username || u.name || '—',
    churn_risk_score: `${u.churnRiskScore}/100`,
    risk_tier:
      u.churnRisk === 'High Risk' || u.churnRisk === 'Churned'
        ? '🔴 High'
        : u.churnRisk === 'Medium Risk'
          ? '🟡 Medium'
          : '🟢 Low',
    days_since_last_activity: u.daysInactive ?? '—',
    challenges_completed: u.completedChallenges ?? 0,
    recommended_action:
      u.churnRisk === 'Churned'
        ? 'Win-back campaign'
        : u.churnRisk === 'High Risk'
          ? 'Re-engage now'
          : u.churnRisk === 'Medium Risk'
            ? 'Send nudge'
            : 'Monitor',
  }));

  const highRiskPct = churn.length > 0 ? ((highRisk / churn.length) * 100).toFixed(0) : 0;
  const avgDaysInactive =
    churn.length > 0
      ? Math.round(churn.reduce((s, u) => s + (u.daysInactive || 0), 0) / churn.length)
      : 0;
  const avgRiskScore =
    churn.length > 0
      ? (churn.reduce((s, u) => s + (u.churnRiskScore || 0), 0) / churn.length).toFixed(0)
      : 0;

  return (
    <div className="space-y-6">
      <ViewHeader
        title="Churn Risk Analysis"
        subtitle="Predictive churn risk scoring and at-risk user identification"
      />

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          icon="⚠️"
          label="High Risk Users"
          value={highRisk}
          trend={highRisk > 5 ? 'down' : 'up'}
          trendValue={`${((highRisk / churn.length) * 100).toFixed(0)}%`}
          description="Score ≥ 70"
          color="red"
        />
        <StatCard
          icon="⚡"
          label="Medium Risk"
          value={mediumRisk}
          description="Score 40–69"
          color="orange"
        />
        <StatCard
          icon="✅"
          label="Low Risk"
          value={lowRisk}
          description="Score < 40"
          color="green"
        />
        <StatCard
          icon="👥"
          label="Total Analyzed"
          value={churn.length}
          description="Users scored"
          color="blue"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard
          title="Risk Tier Distribution"
          subtitle="Proportion of users by churn risk tier — high-risk users need immediate re-engagement"
          nerdPanel={
            isNerdMode && (
              <NerdPanel
                inline
                info={{
                  title: 'Risk Tier Distribution',
                  description:
                    'Churn risk score per user — tiered as high(≥70), medium(40-69), low(<40).',
                  ...NERD_SQL.churnRisk,
                }}
                responseTime={nerdStats.churn?.responseTime}
                rowCount={nerdStats.churn?.rowCount}
              />
            )
          }
          footer={
            <InsightStrip
              items={[
                {
                  icon: '🔴',
                  label: 'High risk:',
                  value: `${highRisk} users (${highRiskPct}%)`,
                  signal: Number(highRiskPct) > 20 ? 'negative' : 'neutral',
                },
                {
                  icon: '🟢',
                  label: 'Low risk:',
                  value: `${lowRisk} users are healthy`,
                  signal: 'positive',
                },
                {
                  icon: '💡',
                  label: 'Action:',
                  value: `Trigger win-back for ${highRisk} high-risk users now`,
                  signal: highRisk > 0 ? 'negative' : 'positive',
                },
              ]}
            />
          }
        >
          <ThemedDoughnutChart data={riskDistributionData} />
        </ChartCard>

        <ChartCard
          title="Risk Score Histogram"
          subtitle="Distribution of churn scores across users — a right-skewed curve signals rising churn pressure"
          nerdPanel={
            isNerdMode && (
              <NerdPanel
                inline
                info={{
                  title: 'Risk Score Histogram',
                  description:
                    'Churn risk score per user — tiered as high(≥70), medium(40-69), low(<40).',
                  ...NERD_SQL.churnRisk,
                }}
                responseTime={nerdStats.churn?.responseTime}
                rowCount={nerdStats.churn?.rowCount}
              />
            )
          }
          footer={
            <InsightStrip
              items={[
                {
                  icon: '📊',
                  label: 'Avg risk score:',
                  value: `${avgRiskScore}/100`,
                  signal: Number(avgRiskScore) >= 50 ? 'negative' : 'positive',
                },
                {
                  icon: '😴',
                  label: 'Avg days inactive:',
                  value: `${avgDaysInactive} days`,
                  signal: avgDaysInactive > 14 ? 'negative' : 'neutral',
                },
                {
                  icon: '🟡',
                  label: 'Medium risk:',
                  value: `${mediumRisk} users (40–69 score) — monitor closely`,
                  signal: 'neutral',
                },
              ]}
            />
          }
        >
          <ThemedBarChart
            data={histogramData}
            options={{ plugins: { legend: { display: false } } }}
          />
        </ChartCard>
      </div>

      {/* Lifecycle breakdown */}
      {lifecycle.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <ChartCard
            title="User Lifecycle Stages"
            nerdPanel={
              isNerdMode && (
                <NerdPanel
                  inline
                  info={{
                    title: 'User Lifecycle Stages',
                    endpoint: '/api/analytics/users/lifecycle',
                    params: {},
                    description:
                      'Lifecycle stage per user — derived from days_since_last_activity and completions.',
                    sql: `SELECT u.id, u.username,
  EXTRACT(DAY FROM NOW() - MAX(uc.completedAt)) AS days_since_last_activity,
  COUNT(uc.id) FILTER (WHERE uc.completed=true) AS challenges_completed,
  CASE
    WHEN COUNT(uc.id) > 10 AND EXTRACT(DAY FROM NOW() - MAX(uc.completedAt)) <= 7 THEN 'power_user'
    WHEN EXTRACT(DAY FROM NOW() - MAX(uc.completedAt)) <= 30 THEN 'active'
    ELSE 'dormant'
  END AS lifecycle_stage
FROM "User" u LEFT JOIN "UserChallenge" uc ON uc.userId=u.id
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
            <ThemedDoughnutChart data={lifecycleData} />
          </ChartCard>

          <SectionCard title="Lifecycle Stage Summary">
            <div className="space-y-3">
              {Object.entries(lifecycleMap).map(([stage, count]) => (
                <div key={stage} className="flex items-center justify-between">
                  <span className={`${colors.textSecondary} capitalize`}>
                    {stage.replace(/_/g, ' ')}
                  </span>
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-32 h-2 rounded-full ${isDark ? 'bg-slate-700' : 'bg-gray-200'}`}
                    >
                      <div
                        className="h-2 rounded-full bg-purple-500"
                        style={{ width: `${(count / lifecycle.length) * 100}%` }}
                      />
                    </div>
                    <span className={`text-sm font-medium ${colors.textPrimary} w-10 text-right`}>
                      {count}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </SectionCard>
        </div>
      )}

      {/* At-Risk Users Table */}
      <ChartCard
        title="Top At-Risk Users"
        height="auto"
        nerdPanel={
          isNerdMode && (
            <NerdPanel
              inline
              info={{
                title: 'Top At-Risk Users',
                description:
                  'Churn risk score per user — tiered as high(≥70), medium(40-69), low(<40).',
                ...NERD_SQL.churnRisk,
              }}
              responseTime={nerdStats.churn?.responseTime}
              rowCount={nerdStats.churn?.rowCount}
            />
          )
        }
      >
        <DataTable
          columns={atRiskColumns}
          data={atRiskRows}
          emptyMessage="No at-risk users found"
        />
      </ChartCard>
    </div>
  );
};

export default ChurnRisk;
