// @author Nishitha Thatha Anil
import React from 'react';
import { useTheme } from '../../../../context/ThemeContext';
import { analyticsAPI } from '../../../../services/api';
import {
  accent,
  secondary,
  gold,
  orange,
  accentAlpha,
  orangeAlpha,
} from '../../../../utils/chartColors';
import { NERD_SQL } from '../../../../utils/nerdSql';
import StatCard from '../../../../components/advanced-analytics/cards/StatCard';
import ChartCard from '../../../../components/advanced-analytics/cards/ChartCard';
import ThemedLineChart from '../../../../components/advanced-analytics/charts/ThemedLineChart';
import ThemedBarChart from '../../../../components/advanced-analytics/charts/ThemedBarChart';
import LoadingState from '../../../../components/advanced-analytics/common/LoadingState';
import ErrorState from '../../../../components/advanced-analytics/common/ErrorState';
import EmptyState from '../../../../components/advanced-analytics/common/EmptyState';
import ViewHeader from '../../../../components/advanced-analytics/common/ViewHeader';
import SectionCard from '../../../../components/advanced-analytics/common/SectionCard';
import NerdPanel from '../../../../components/common/NerdPanel';
import useNerdStats from '../../../../hooks/useNerdStats';
import { useAnalyticsView } from '../../../../hooks/useAnalyticsView';

/**
 * Trend Predictions View
 * Platform growth trends and week-over-week analysis
 */
const TrendPredictions = () => {
  const { colors, isDark } = useTheme();
  const { isNerdMode } = useNerdStats();

  const { loading, error, data, nerdStats, refetch } = useAnalyticsView(async () => {
    const t0 = Date.now();
    const [growthRes, wowRes] = await Promise.all([
      analyticsAPI.getPlatformGrowthTrends(),
      analyticsAPI.getWoWTrends(),
    ]);
    const elapsed = Date.now() - t0;
    const rawGrowth = growthRes.data || [];
    // getPlatformGrowthTrends returns long-format: {month, metric_type, monthly_count, cumulative_value}
    const growthByMonth = {};
    rawGrowth.forEach((r) => {
      const m = r.month
        ? new Date(r.month).toLocaleDateString('en-US', { month: 'short', year: '2-digit' })
        : '';
      if (!growthByMonth[m])
        growthByMonth[m] = { month: m, new_users: 0, total_users: 0, total_completions: 0 };
      if (r.metricType === 'Users') {
        growthByMonth[m].newUsers = parseInt(r.monthlyCount) || 0;
        growthByMonth[m].totalUsers = parseInt(r.cumulativeValue) || 0;
      } else if (r.metricType === 'Challenge Completions') {
        growthByMonth[m].totalCompletions = parseInt(r.cumulativeValue) || 0;
      }
    });
    const growth = Object.values(growthByMonth).sort((a, b) => (a.month < b.month ? -1 : 1));

    // getWoWTrends returns {week (timestamp), participations, completions, active_users,
    //   posts, likes, completion_rate, wow_participation_growth, wow_user_growth}
    const wow = (wowRes.data || [])
      .map((w) => ({
        ...w,
        week: w.week
          ? new Date(w.week).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
          : '',
      }))
      .reverse(); // backend returns DESC, reverse to chronological

    return {
      data: { growth, wow },
      nerdStats: {
        growth: { responseTime: elapsed, rowCount: (growthRes.data || []).length },
        wow: { responseTime: elapsed, rowCount: (wowRes.data || []).length },
      },
    };
  });

  if (loading) return <LoadingState message="Loading trend predictions..." />;
  if (error) return <ErrorState error={error} onRetry={refetch} />;
  if (!data || (!data.growth.length && !data.wow.length))
    return (
      <EmptyState
        title="No Trend Data"
        message="Trend prediction data is not available yet."
        icon="📈"
      />
    );

  const { growth, wow } = data;

  // Platform growth trends chart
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
            label: 'New Users (MoM)',
            data: growth.slice(-12).map((g) => g.newUsers || 0),
            borderColor: secondary(isDark),
            tension: 0.4,
            fill: false,
          },
          {
            label: 'Total Completions',
            data: growth.slice(-12).map((g) => g.totalCompletions || 0),
            borderColor: gold(isDark),
            tension: 0.4,
            fill: false,
          },
        ],
      }
    : null;

  // MoM growth rate chart
  const momRateData =
    growth.length >= 2
      ? {
          labels: growth
            .slice(1)
            .slice(-11)
            .map((g) => g.month || g.period || ''),
          datasets: [
            {
              label: 'User Growth Rate %',
              data: growth
                .slice(1)
                .slice(-11)
                .map((g, i) => {
                  const prev = growth[i];
                  const curr = g.totalUsers || 0;
                  const prevVal = prev.totalUsers || 1;
                  return (((curr - prevVal) / prevVal) * 100).toFixed(1);
                }),
              borderColor: orange(isDark),
              backgroundColor: orangeAlpha(isDark),
              tension: 0.4,
              fill: true,
            },
          ],
        }
      : null;

  // WoW trends chart — backend returns {week, completions, participations, wow_participation_growth}
  const wowChartData = wow.length
    ? {
        labels: wow.slice(-8).map((w) => w.week),
        datasets: [
          {
            label: 'Completions',
            data: wow.slice(-8).map((w) => w.completions || 0),
            backgroundColor: accent(isDark),
            borderRadius: 6,
          },
          {
            label: 'Active Users',
            data: wow.slice(-8).map((w) => w.activeUsers || 0),
            backgroundColor: secondary(isDark),
            borderRadius: 6,
          },
        ],
      }
    : null;

  // Summary stats
  const latestGrowth = growth[growth.length - 1] || {};
  const prevGrowth = growth[growth.length - 2] || {};
  const momRate = prevGrowth.totalUsers
    ? (
        (((latestGrowth.totalUsers || 0) - prevGrowth.totalUsers) / prevGrowth.totalUsers) *
        100
      ).toFixed(1)
    : 0;
  const latestWoW = wow[wow.length - 1] || {};
  const wowRate =
    latestWoW.wowParticipationGrowth != null
      ? parseFloat(latestWoW.wowParticipationGrowth).toFixed(1)
      : 0;

  // Moving average display
  const movingAvg =
    growth.length >= 3
      ? (growth.slice(-3).reduce((s, g) => s + (g.newUsers || 0), 0) / 3).toFixed(0)
      : 0;

  return (
    <div className="space-y-6">
      <ViewHeader
        title="Trend Predictions"
        subtitle="Month-over-month growth trends and week-over-week activity analysis"
      />

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          icon="📈"
          label="MoM Growth"
          value={`${momRate}%`}
          trend={parseFloat(momRate) >= 0 ? 'up' : 'down'}
          description="Month-over-month users"
          color="blue"
        />
        <StatCard
          icon="📊"
          label="WoW Change"
          value={`${wowRate}%`}
          trend={parseFloat(wowRate) >= 0 ? 'up' : 'down'}
          description="Week-over-week completions"
          color="green"
        />
        <StatCard
          icon="🔄"
          label="3-Mo Moving Avg"
          value={movingAvg}
          description="New users per month"
          color="purple"
        />
        <StatCard
          icon="👥"
          label="Total Users"
          value={latestGrowth.totalUsers || 0}
          description="Current platform size"
          color="orange"
        />
      </div>

      {/* Growth Trend Chart */}
      {growthChartData && (
        <ChartCard
          title="Platform Growth Trend"
          subtitle="Last 12 months"
          nerdPanel={
            isNerdMode && (
              <NerdPanel
                inline
                info={{
                  title: 'Platform Growth Trend',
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

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {momRateData && (
          <ChartCard
            title="Monthly Growth Rate %"
            subtitle="MoM user growth percentage"
            nerdPanel={
              isNerdMode && (
                <NerdPanel
                  inline
                  info={{
                    title: 'Monthly Growth Rate %',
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
            <ThemedLineChart data={momRateData} />
          </ChartCard>
        )}

        {wowChartData && (
          <ChartCard
            title="Week-over-Week Completions"
            nerdPanel={
              isNerdMode && (
                <NerdPanel
                  inline
                  info={{
                    title: 'Week-over-Week Completions',
                    endpoint: '/api/analytics/temporal/wow-trends',
                    params: {},
                    description:
                      'Week-over-week % change in completions — basis for short-term trend prediction.',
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
                  cacheHeader="public, max-age=300, stale-while-revalidate=3600"
                />
              )
            }
          >
            <ThemedBarChart data={wowChartData} />
          </ChartCard>
        )}
      </div>

      {/* Insights */}
      <SectionCard title="Trend Insights">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {
              icon: '📈',
              title: 'Growth Direction',
              value: parseFloat(momRate) >= 0 ? 'Positive' : 'Declining',
              desc: `${Math.abs(momRate)}% ${parseFloat(momRate) >= 0 ? 'growth' : 'decline'} MoM`,
            },
            {
              icon: '🔄',
              title: 'Weekly Momentum',
              value:
                parseFloat(wowRate) >= 5 ? 'Strong' : parseFloat(wowRate) >= 0 ? 'Stable' : 'Weak',
              desc: `${wowRate}% WoW change`,
            },
            {
              icon: '📊',
              title: 'Platform Scale',
              value: (latestGrowth.totalUsers || 0) > 500 ? 'Growing' : 'Early Stage',
              desc: `${latestGrowth.totalUsers || 0} total users`,
            },
          ].map((insight, i) => (
            <div key={i} className={`p-4 rounded-lg ${colors.inlineCard}`}>
              <div className="text-2xl mb-2">{insight.icon}</div>
              <div className={`font-semibold ${colors.textPrimary} mb-1`}>{insight.title}</div>
              <div className={`text-lg font-bold ${colors.textPrimary} mb-1`}>{insight.value}</div>
              <div className={`text-sm ${colors.textSecondary}`}>{insight.desc}</div>
            </div>
          ))}
        </div>
      </SectionCard>
    </div>
  );
};

export default TrendPredictions;
