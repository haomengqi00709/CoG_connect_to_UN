// @author Nishitha Thatha Anil
import React from 'react';
import { useTheme } from '../../../../context/ThemeContext';
import { analyticsAPI } from '../../../../services/api';
import {
  accent,
  secondary,
  gold,
  accentAlpha,
  secondaryAlpha,
} from '../../../../utils/chartColors';
import { NERD_SQL } from '../../../../utils/nerdSql';
import StatCard from '../../../../components/advanced-analytics/cards/StatCard';
import ChartCard from '../../../../components/advanced-analytics/cards/ChartCard';
import ThemedLineChart from '../../../../components/advanced-analytics/charts/ThemedLineChart';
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
 * Forecasting Models View
 * SDG progress projections using /analytics/predictive/sdg-projection
 */
const ForecastingModels = () => {
  const { isDark } = useTheme();
  const { isNerdMode } = useNerdStats();

  const { loading, error, data, nerdStats, refetch } = useAnalyticsView(async () => {
    const t0 = Date.now();
    const [projectionRes, growthRes] = await Promise.all([
      analyticsAPI.getSDGProgressProjection(),
      analyticsAPI.getPlatformGrowthTrends(),
    ]);
    const elapsed = Date.now() - t0;

    return {
      data: {
        projections: projectionRes.data || [],
        // getPlatformGrowthTrends returns long-format: {month, metric_type, monthly_count, cumulative_value}
        // Extract 'Users' rows and normalize to {month, new_users, total_users}
        growth: (growthRes.data || [])
          .filter((r) => r.metricType === 'Users')
          .map((r) => ({
            month: r.month
              ? new Date(r.month).toLocaleDateString('en-US', { month: 'short', year: '2-digit' })
              : '',
            new_users: parseInt(r.monthlyCount) || 0,
            total_users: parseInt(r.cumulativeValue) || 0,
          }))
          .sort((a, b) => (a.month < b.month ? -1 : 1)),
      },
      nerdStats: {
        projection: { responseTime: elapsed, rowCount: (projectionRes.data || []).length },
        growth: { responseTime: elapsed, rowCount: (growthRes.data || []).length },
      },
    };
  });

  if (loading) return <LoadingState message="Loading forecasting models..." />;
  if (error) return <ErrorState error={error} onRetry={refetch} />;
  if (!data || (!data.projections.length && !data.growth.length))
    return (
      <EmptyState
        title="No Forecast Data"
        message="Forecasting data is not available yet."
        icon="🔮"
      />
    );

  const { projections, growth } = data;

  // Historical growth trend
  const growthChartData = growth.length
    ? {
        labels: growth.slice(-12).map((g) => g.month || g.period || ''),
        datasets: [
          {
            label: 'Total Users',
            data: growth.slice(-12).map((g) => g.totalUsers || 0),
            borderColor: accent(isDark),
            backgroundColor: accentAlpha(isDark),
            tension: 0.4,
            fill: true,
          },
          {
            label: 'New Users',
            data: growth.slice(-12).map((g) => g.newUsers || 0),
            borderColor: secondary(isDark),
            backgroundColor: secondaryAlpha(isDark),
            tension: 0.4,
            fill: false,
          },
        ],
      }
    : null;

  // SDG projection chart (3-month projection)
  const top8Projections = [...projections]
    .sort(
      (a, b) => (parseInt(b.projectedNextQuarter) || 0) - (parseInt(a.projectedNextQuarter) || 0),
    )
    .slice(0, 8);

  const projectionChartData = top8Projections.length
    ? {
        labels: top8Projections.map((p) => `SDG ${p.sdgNumber || ''}`),
        datasets: [
          {
            label: 'Current Completions',
            data: top8Projections.map((p) => parseInt(p.totalCompletionsToDate) || 0),
            backgroundColor: accent(isDark),
            borderRadius: 6,
          },
          {
            label: '3-Month Projection',
            data: top8Projections.map((p) => parseInt(p.projectedNextQuarter) || 0),
            backgroundColor: secondary(isDark),
            borderRadius: 6,
          },
          {
            label: 'Annual Projection',
            data: top8Projections.map((p) => parseInt(p.projectedNextYear) || 0),
            backgroundColor: gold(isDark),
            borderRadius: 6,
          },
        ],
      }
    : null;

  // Summary stats — show averages per SDG, not sum (summing all 17 SDGs inflates values)
  const avgProjected3Mo = projections.length
    ? Math.round(
        projections.reduce((s, p) => s + (parseInt(p.projectedNextQuarter) || 0), 0) /
          projections.length,
      )
    : 0;
  const avgProjectedAnnual = projections.length
    ? Math.round(
        projections.reduce((s, p) => s + (parseInt(p.projectedNextYear) || 0), 0) /
          projections.length,
      )
    : 0;
  const avgGrowthRate =
    growth.length >= 2
      ? (
          (((growth[growth.length - 1]?.totalUsers || 0) - (growth[0]?.totalUsers || 0)) /
            Math.max(1, growth[0]?.totalUsers || 1)) *
          100
        ).toFixed(1)
      : 0;

  // Projection table
  const projectionColumns = [
    { key: 'sdg', label: 'SDG', width: '20%' },
    { key: 'sdg_name', label: 'Goal', width: '30%' },
    { key: 'current', label: 'Current', width: '15%' },
    { key: 'projected_3mo', label: '3-Month', width: '15%' },
    { key: 'projected_annual', label: 'Annual', width: '20%' },
  ];

  const projectionTableData = projections.map((p) => ({
    sdg: `SDG ${p.sdgNumber || ''}`,
    sdg_name: p.name || '—',
    current: parseInt(p.totalCompletionsToDate) || 0,
    projected_3mo: parseInt(p.projectedNextQuarter) || 0,
    projected_annual: parseInt(p.projectedNextYear) || 0,
  }));

  return (
    <div className="space-y-6">
      <ViewHeader
        title="Forecasting Models"
        subtitle="SDG progress projections and platform growth trend analysis"
      />

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          icon="📈"
          label="Growth Rate"
          value={`${avgGrowthRate}%`}
          trend="up"
          description="Platform growth trend"
          color="green"
        />
        <StatCard
          icon="🎯"
          label="Avg 3-Mo Projected"
          value={avgProjected3Mo.toLocaleString()}
          description="Avg per SDG (next quarter)"
          color="blue"
        />
        <StatCard
          icon="📅"
          label="Avg Annual Projected"
          value={avgProjectedAnnual.toLocaleString()}
          description="Avg per SDG (full year)"
          color="purple"
        />
        <StatCard
          icon="🌍"
          label="SDGs Tracked"
          value={projections.length}
          description="Goals with projections"
          color="orange"
        />
      </div>

      {/* Growth Trend */}
      {growthChartData && (
        <ChartCard
          title="Platform Growth Trend (Historical)"
          subtitle="Monthly user growth"
          nerdPanel={
            isNerdMode && (
              <NerdPanel
                inline
                info={{
                  title: 'Platform Growth Trend (Historical)',
                  description:
                    'Monthly cumulative user and completion counts used for trend projection.',
                  ...NERD_SQL.platformGrowth,
                }}
                responseTime={nerdStats.growth?.responseTime}
                rowCount={nerdStats.growth?.rowCount}
              />
            )
          }
        >
          <ThemedLineChart data={growthChartData} />
        </ChartCard>
      )}

      {/* SDG Projections */}
      {projectionChartData && (
        <ChartCard
          title="SDG Completion Projections"
          subtitle="Current vs 3-month vs annual"
          nerdPanel={
            isNerdMode && (
              <NerdPanel
                inline
                info={{
                  title: 'SDG Completion Projections',
                  endpoint: '/api/analytics/predictive/sdg-projection',
                  params: {},
                  description:
                    'Projected SDG completions — multiplies avg monthly rate by forecast horizon.',
                  sql: `WITH monthly_rate AS (
  SELECT m.sdgId,
    DATE_TRUNC('month', uc.completedAt) AS month,
    COUNT(uc.id) AS monthly_completions
  FROM "UserChallenge" uc
  JOIN "ChallengeSdgMapping" m ON m.challengeId=uc.challengeId AND m.is_primary=true
  WHERE uc.completed=true GROUP BY m.sdgId, month
)
SELECT s.sdgNumber, s.name, s.color,
  AVG(mr.monthly_completions) AS avg_monthly_rate,
  AVG(mr.monthly_completions) * $1 AS projected_completions
FROM "SDG" s
JOIN monthly_rate mr ON mr.sdgId=s.id
GROUP BY s.sdgNumber, s.name, s.color
ORDER BY projected_completions DESC`,
                  sqlParams: [12],
                }}
                responseTime={nerdStats.projection?.responseTime}
                rowCount={nerdStats.projection?.rowCount}
                cacheHeader="public, max-age=300, stale-while-revalidate=3600"
              />
            )
          }
        >
          <ThemedBarChart data={projectionChartData} />
        </ChartCard>
      )}

      {/* Projection Table */}
      {projectionTableData.length > 0 && (
        <ChartCard
          title="SDG Projection Details"
          height="auto"
          nerdPanel={
            isNerdMode && (
              <NerdPanel
                inline
                info={{
                  title: 'SDG Projection Details',
                  endpoint: '/api/analytics/predictive/sdg-projection',
                  params: {},
                  description:
                    'Projected SDG completions — multiplies avg monthly rate by forecast horizon.',
                  sql: `WITH monthly_rate AS (
  SELECT m.sdgId,
    DATE_TRUNC('month', uc.completedAt) AS month,
    COUNT(uc.id) AS monthly_completions
  FROM "UserChallenge" uc
  JOIN "ChallengeSdgMapping" m ON m.challengeId=uc.challengeId AND m.is_primary=true
  WHERE uc.completed=true GROUP BY m.sdgId, month
)
SELECT s.sdgNumber, s.name, s.color,
  AVG(mr.monthly_completions) AS avg_monthly_rate,
  AVG(mr.monthly_completions) * $1 AS projected_completions
FROM "SDG" s
JOIN monthly_rate mr ON mr.sdgId=s.id
GROUP BY s.sdgNumber, s.name, s.color
ORDER BY projected_completions DESC`,
                  sqlParams: [12],
                }}
                responseTime={nerdStats.projection?.responseTime}
                rowCount={nerdStats.projection?.rowCount}
                cacheHeader="public, max-age=300, stale-while-revalidate=3600"
              />
            )
          }
        >
          <DataTable
            columns={projectionColumns}
            data={projectionTableData}
            emptyMessage="No projection data"
          />
        </ChartCard>
      )}
    </div>
  );
};

export default ForecastingModels;
