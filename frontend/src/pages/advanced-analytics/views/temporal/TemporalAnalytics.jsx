// @author Nishitha Thatha Anil
import React from 'react';
import { useTheme } from '../../../../context/ThemeContext';
import { analyticsAPI } from '../../../../services/api';
import StatCard from '../../../../components/advanced-analytics/cards/StatCard';
import ChartCard from '../../../../components/advanced-analytics/cards/ChartCard';
import ThemedLineChart from '../../../../components/advanced-analytics/charts/ThemedLineChart';
import ThemedBarChart from '../../../../components/advanced-analytics/charts/ThemedBarChart';
import ThemedHeatmapChart from '../../../../components/advanced-analytics/charts/ThemedHeatmapChart';
import LoadingState from '../../../../components/advanced-analytics/common/LoadingState';
import ErrorState from '../../../../components/advanced-analytics/common/ErrorState';
import EmptyState from '../../../../components/advanced-analytics/common/EmptyState';
import NerdPanel from '../../../../components/common/NerdPanel';
import useNerdStats from '../../../../hooks/useNerdStats';
import ViewHeader from '../../../../components/advanced-analytics/common/ViewHeader';
import { accent, accentAlpha, secondary, gold } from '../../../../utils/chartColors';
import { useAnalyticsView } from '../../../../hooks/useAnalyticsView';
import { NERD_SQL } from '../../../../utils/nerdSql';

/**
 * Temporal Analytics View
 * Platform growth trends, activity heatmap, and WoW analysis
 */
const TemporalAnalytics = () => {
  const { isDark } = useTheme();
  const { isNerdMode } = useNerdStats();

  const { loading, error, data, nerdStats, refetch } = useAnalyticsView(async () => {
    const t0 = Date.now();
    const [growthRes, heatmapRes, wowRes] = await Promise.all([
      analyticsAPI.getPlatformGrowthTrends(),
      analyticsAPI.getActivityHeatmap(),
      analyticsAPI.getWoWTrends(),
    ]);
    const elapsed = Date.now() - t0;

    const rawGrowth = growthRes.data || [];
    // getPlatformGrowthTrends returns long-format: {month, metric_type, monthly_count, cumulative_value}
    // Pivot into wide format keyed by month string
    const growthByMonth = {};
    rawGrowth.forEach((r) => {
      const m = r.month
        ? new Date(r.month).toLocaleDateString('en-US', { month: 'short', year: '2-digit' })
        : '';
      if (!growthByMonth[m])
        growthByMonth[m] = { month: m, new_users: 0, total_users: 0, new_completions: 0 };
      if (r.metricType === 'Users') {
        growthByMonth[m].newUsers = parseInt(r.monthlyCount) || 0;
        growthByMonth[m].totalUsers = parseInt(r.cumulativeValue) || 0;
      } else if (r.metricType === 'Challenge Completions') {
        growthByMonth[m].newCompletions = parseInt(r.monthlyCount) || 0;
      }
    });
    const growth = Object.values(growthByMonth).sort((a, b) => (a.month < b.month ? -1 : 1));

    return {
      data: {
        growth,
        heatmap: heatmapRes.data || [],
        wow: wowRes.data || [],
      },
      nerdStats: {
        growth: { responseTime: elapsed, rowCount: (growthRes.data || []).length },
        heatmap: { responseTime: elapsed, rowCount: (heatmapRes.data || []).length },
        wow: { responseTime: elapsed, rowCount: (wowRes.data || []).length },
      },
    };
  });

  if (loading) return <LoadingState message="Loading temporal analytics..." />;
  if (error) return <ErrorState error={error} onRetry={refetch} />;
  if (!data || (!data.growth.length && !data.heatmap.length))
    return (
      <EmptyState
        title="No Temporal Data"
        message="Temporal analytics data is not available yet."
        icon="📅"
      />
    );

  const { growth, heatmap, wow } = data;

  // Growth trend chart
  const growthChartData = growth.length
    ? {
        labels: growth.slice(-12).map((g) => g.month || g.period || ''),
        datasets: [
          {
            label: 'New Users',
            data: growth.slice(-12).map((g) => g.newUsers || 0),
            borderColor: accent(isDark),
            backgroundColor: accentAlpha(isDark, 0.15),
            tension: 0.4,
            fill: true,
          },
          {
            label: 'New Completions',
            data: growth.slice(-12).map((g) => g.newCompletions || 0),
            borderColor: secondary(isDark),
            tension: 0.4,
            fill: false,
          },
          {
            label: '3-Mo Moving Avg',
            data: growth.slice(-12).map((_, i, arr) => {
              const slice = arr.slice(Math.max(0, i - 2), i + 1);
              return Math.round(slice.reduce((s, g) => s + (g.newUsers || 0), 0) / slice.length);
            }),
            borderColor: gold(isDark),
            borderDash: [5, 5],
            tension: 0.4,
            fill: false,
          },
        ],
      }
    : null;

  // WoW trends
  const wowChartData = wow.length
    ? {
        labels: wow.slice(-8).map((w) => w.week || w.period || ''),
        datasets: [
          {
            label: 'Completions',
            data: wow.slice(-8).map((w) => w.completionsThisWeek || w.completions || 0),
            backgroundColor: accent(isDark),
            borderRadius: 6,
          },
          {
            label: 'New Users',
            data: wow.slice(-8).map((w) => w.newUsersThisWeek || w.newUsers || 0),
            backgroundColor: secondary(isDark),
            borderRadius: 6,
          },
        ],
      }
    : null;

  // Heatmap: activity by day×hour
  const daysOfWeek = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const hours = Array.from({ length: 24 }, (_, i) => `${i}h`);
  const heatmapPoints = heatmap.length
    ? heatmap.map((h) => ({
        x: h.hourOfDay ?? 0,
        y: h.dayOfWeek ?? 0,
        value: h.activityCount || 0,
      }))
    : [];

  // Summary stats
  const latestGrowth = growth[growth.length - 1] || {};
  const prevGrowth = growth[growth.length - 2] || {};
  const momGrowth = prevGrowth.newUsers
    ? (
        (((latestGrowth.newUsers || 0) - prevGrowth.newUsers) / Math.max(1, prevGrowth.newUsers)) *
        100
      ).toFixed(1)
    : 0;
  const latestWoW = wow[wow.length - 1] || {};
  const wowChange = latestWoW.wowChangePct ?? 0;
  const movingAvg3 =
    growth.length >= 3
      ? Math.round(growth.slice(-3).reduce((s, g) => s + (g.newUsers || 0), 0) / 3)
      : 0;

  return (
    <div className="space-y-6">
      <ViewHeader
        title="Temporal Analytics"
        subtitle="Platform growth trends, activity heatmap, and week-over-week analysis"
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          icon="📈"
          label="MoM New Users"
          value={`${momGrowth}%`}
          trend={parseFloat(momGrowth) >= 0 ? 'up' : 'down'}
          color="blue"
          description="Month-over-month growth"
        />
        <StatCard
          icon="🔄"
          label="WoW Change"
          value={`${parseFloat(wowChange).toFixed(1)}%`}
          trend={parseFloat(wowChange) >= 0 ? 'up' : 'down'}
          color="green"
          description="Week-over-week completions"
        />
        <StatCard
          icon="📊"
          label="3-Mo Moving Avg"
          value={movingAvg3}
          description="New users per month"
          color="purple"
        />
        <StatCard
          icon="👥"
          label="Total Users"
          value={latestGrowth.totalUsers || 0}
          description="Current platform"
          color="orange"
        />
      </div>

      {growthChartData && (
        <ChartCard
          title="Platform Growth with Moving Average"
          subtitle="Last 12 months"
          nerdPanel={
            isNerdMode && (
              <NerdPanel
                inline
                info={{
                  title: 'Platform Growth with Moving Average',
                  description:
                    'Monthly cumulative users and completions — long format, metric_type field.',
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

      {heatmapPoints.length > 0 && (
        <ChartCard
          title="Activity Heatmap"
          subtitle="By day of week × hour of day"
          nerdPanel={
            isNerdMode && (
              <NerdPanel
                inline
                info={{
                  title: 'Activity Heatmap',
                  endpoint: '/api/analytics/temporal/activity-heatmap',
                  params: {},
                  description:
                    'Activity counts by day-of-week (0=Sun) × hour — last 90 days of completions.',
                  sql: `SELECT
  EXTRACT(DOW FROM completed_at) AS day_of_week,
  EXTRACT(HOUR FROM completed_at) AS hour,
  COUNT(*) AS completion_count
FROM "UserChallenge"
WHERE completed = true
  AND completed_at IS NOT NULL
  AND completed_at >= NOW() - make_interval(days => $1)
GROUP BY day_of_week, hour
ORDER BY day_of_week, hour`,
                  sqlParams: [],
                }}
                responseTime={nerdStats.heatmap?.responseTime}
                rowCount={nerdStats.heatmap?.rowCount}
                cacheHeader="public, max-age=60, stale-while-revalidate=300"
              />
            )
          }
        >
          <ThemedHeatmapChart data={heatmapPoints} xLabels={hours} yLabels={daysOfWeek} />
        </ChartCard>
      )}

      {wowChartData && (
        <ChartCard
          title="Week-over-Week Trends"
          subtitle="Last 8 weeks"
          nerdPanel={
            isNerdMode && (
              <NerdPanel
                inline
                info={{
                  title: 'Week-over-Week Trends',
                  endpoint: '/api/analytics/temporal/wow-trends',
                  params: {},
                  description:
                    'Week-over-week completion change — uses LAG window function for % delta.',
                  sql: `WITH weekly AS (
  SELECT DATE_TRUNC('week', completed_at) AS week,
    COUNT(*) AS completions
  FROM "UserChallenge" WHERE completed=true GROUP BY week
)
SELECT week, completions,
  LAG(completions) OVER (ORDER BY week) AS prev_week,
  ROUND((completions - LAG(completions) OVER (ORDER BY week))::numeric
    / NULLIF(LAG(completions) OVER (ORDER BY week),0)*100, 1) AS wow_pct_change
FROM weekly ORDER BY week DESC LIMIT $1`,
                  sqlParams: [12],
                }}
                responseTime={nerdStats.wow?.responseTime}
                rowCount={nerdStats.wow?.rowCount}
                cacheHeader="public, max-age=60, stale-while-revalidate=300"
              />
            )
          }
        >
          <ThemedBarChart data={wowChartData} />
        </ChartCard>
      )}
    </div>
  );
};

export default TemporalAnalytics;
