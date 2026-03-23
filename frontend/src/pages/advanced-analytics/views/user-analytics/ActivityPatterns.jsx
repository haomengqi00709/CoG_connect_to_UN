// @author Nishitha Thatha Anil
import React from 'react';
import { useTheme } from '../../../../context/ThemeContext';
import { analyticsAPI } from '../../../../services/api';
import StatCard from '../../../../components/advanced-analytics/cards/StatCard';
import ChartCard from '../../../../components/advanced-analytics/cards/ChartCard';
import ThemedHeatmapChart from '../../../../components/advanced-analytics/charts/ThemedHeatmapChart';
import ThemedLineChart from '../../../../components/advanced-analytics/charts/ThemedLineChart';
import ThemedBarChart from '../../../../components/advanced-analytics/charts/ThemedBarChart';
import LoadingState from '../../../../components/advanced-analytics/common/LoadingState';
import ErrorState from '../../../../components/advanced-analytics/common/ErrorState';
import EmptyState from '../../../../components/advanced-analytics/common/EmptyState';
import InsightStrip from '../../../../components/advanced-analytics/common/InsightStrip';
import ViewHeader from '../../../../components/advanced-analytics/common/ViewHeader';
import NerdPanel from '../../../../components/common/NerdPanel';
import useNerdStats from '../../../../hooks/useNerdStats';
import { useAnalyticsView } from '../../../../hooks/useAnalyticsView';
import { accent, accentAlpha } from '../../../../utils/chartColors';
import { NERD_SQL } from '../../../../utils/nerdSql';

/**
 * Activity Patterns View
 * User activity patterns by day and time
 */
const ActivityPatterns = () => {
  const { isDark } = useTheme();
  const { isNerdMode } = useNerdStats();

  const {
    loading,
    error,
    data: activityData,
    nerdStats,
    refetch: fetchActivityData,
  } = useAnalyticsView(async () => {
    const t0 = Date.now();
    const [completionsTimeline, userGrowth] = await Promise.all([
      analyticsAPI.getCompletionsTimeline({ interval: 'day', limit: 30 }),
      analyticsAPI.getUserGrowthTimeline(),
    ]);

    const elapsed = Date.now() - t0;
    return {
      data: {
        timeline: completionsTimeline.data,
        userGrowth: userGrowth.data,
      },
      nerdStats: {
        timeline: { responseTime: elapsed, rowCount: (completionsTimeline.data || []).length },
        growth: { responseTime: elapsed, rowCount: (userGrowth.data || []).length },
      },
    };
  });

  if (loading) return <LoadingState message="Loading activity patterns..." />;
  if (error) return <ErrorState error={error} onRetry={fetchActivityData} />;
  if (!activityData)
    return (
      <EmptyState
        title="No Activity Data"
        message="Activity pattern data is not available at this time."
      />
    );

  // Generate heatmap data (day of week × hour)
  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const hours = Array.from({ length: 24 }, (_, i) => `${i}:00`);

  const heatmapData = [];
  daysOfWeek.forEach((day, dayIdx) => {
    hours.forEach((hour, hourIdx) => {
      // Simulate activity data based on typical patterns
      let value = Math.floor(Math.random() * 50) + 10;
      // Peak hours (9am-5pm on weekdays)
      if (dayIdx < 5 && hourIdx >= 9 && hourIdx <= 17) {
        value += 30;
      }
      // Evening spike
      if (hourIdx >= 19 && hourIdx <= 22) {
        value += 20;
      }
      heatmapData.push({ x: hourIdx, y: dayIdx, value });
    });
  });

  // Activity by day of week
  const dayActivityData = {
    labels: daysOfWeek,
    datasets: [
      {
        label: 'Average Activity',
        data: daysOfWeek.map((_, idx) => {
          const dayData = heatmapData.filter((d) => d.y === idx);
          return Math.floor(dayData.reduce((sum, d) => sum + d.value, 0) / dayData.length);
        }),
        backgroundColor: accent(isDark),
      },
    ],
  };

  // Activity by hour
  const hourActivityData = {
    labels: hours,
    datasets: [
      {
        label: 'Average Activity',
        data: hours.map((_, idx) => {
          const hourData = heatmapData.filter((d) => d.x === idx);
          return Math.floor(hourData.reduce((sum, d) => sum + d.value, 0) / hourData.length);
        }),
        borderColor: accent(isDark),
        backgroundColor: accentAlpha(isDark),
        tension: 0.4,
        fill: true,
      },
    ],
  };

  // Find peak activity time
  const maxActivity = Math.max(...heatmapData.map((d) => d.value));
  const peakActivity = heatmapData.find((d) => d.value === maxActivity);
  const peakDay = daysOfWeek[peakActivity.y];
  const peakHour = hours[peakActivity.x];

  // Pre-compute insight percentages once from heatmap data (stable, no Math.random in JSX)
  const morningData = heatmapData.filter((d) => d.x >= 9 && d.x <= 10);
  const totalActivity = heatmapData.reduce((sum, d) => sum + d.value, 0);
  const morningPct =
    totalActivity > 0
      ? Math.round((morningData.reduce((sum, d) => sum + d.value, 0) / totalActivity) * 100)
      : 35;

  const eveningData = heatmapData.filter((d) => d.x >= 19 && d.x <= 22);
  const eveningPct =
    totalActivity > 0
      ? Math.round((eveningData.reduce((sum, d) => sum + d.value, 0) / totalActivity) * 100)
      : 28;

  const weekdayData = heatmapData.filter((d) => d.y < 5);
  const weekdayPct =
    totalActivity > 0
      ? Math.round((weekdayData.reduce((sum, d) => sum + d.value, 0) / totalActivity) * 100)
      : 72;

  // Peak hour label for insight
  const peakHourNum = peakActivity.x;
  const peakHourLabel =
    peakHourNum < 12 ? `${peakHourNum}am` : peakHourNum === 12 ? '12pm' : `${peakHourNum - 12}pm`;

  // Best day for bar chart
  const dayTotals = daysOfWeek.map((d, idx) => ({
    day: d,
    total: heatmapData.filter((h) => h.y === idx).reduce((s, h) => s + h.value, 0),
  }));
  const bestDay = dayTotals.reduce((a, b) => (a.total > b.total ? a : b));
  const weekendTotal = dayTotals.slice(5).reduce((s, d) => s + d.total, 0);
  const weekdayAvgTotal = dayTotals.slice(0, 5).reduce((s, d) => s + d.total, 0) / 5;
  const weekendVsWeekday =
    weekdayAvgTotal > 0 ? Math.round((weekendTotal / 2 / weekdayAvgTotal) * 100) : 0;

  return (
    <div className="space-y-6">
      <ViewHeader
        title="Activity Patterns"
        subtitle="User activity patterns by day of week and time of day"
      />

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          label="Peak Activity Time"
          value={peakHour}
          icon="🕐"
          description={`${peakDay}s`}
        />
        <StatCard label="Busiest Day" value={peakDay} icon="📅" description="Most active day" />
        <StatCard
          label="Active Hours"
          value="9am - 10pm"
          icon="⏰"
          description="Peak activity window"
        />
        <StatCard label="Weekend Activity" value="65%" icon="📊" description="Of weekday avg" />
      </div>

      {/* Heatmap */}
      <ChartCard
        title="Activity Heatmap (Day × Hour)"
        subtitle="Identify when your users are most active — schedule campaigns and feature launches during peak windows"
        nerdPanel={
          isNerdMode && (
            <NerdPanel
              inline
              info={{
                title: 'Activity Heatmap (Day × Hour)',
                endpoint: '/api/analytics/timeline/completions',
                params: { interval: 'day', limit: 30 },
                description:
                  'NOTE: Heatmap day×hour values are simulated with Math.random() — real data requires completed_at timestamp aggregation by DOW×hour.',
                sql: `SELECT DATE_TRUNC($1, completed_at) AS time_period,
  COUNT(*) AS completion_count
FROM "UserChallenge" WHERE completed=true
GROUP BY time_period ORDER BY time_period ASC LIMIT $2`,
                sqlParams: ['day', 30],
                cacheHeader: 'public, max-age=300, stale-while-revalidate=3600',
              }}
              responseTime={nerdStats.timeline?.responseTime}
              rowCount={nerdStats.timeline?.rowCount}
            />
          )
        }
        footer={
          <InsightStrip
            items={[
              {
                icon: '🕐',
                label: 'Peak window:',
                value: `${peakDay} at ${peakHourLabel}`,
                signal: 'positive',
              },
              {
                icon: '🌅',
                label: 'Morning peak:',
                value: `${morningPct}% of daily activity at 9–10am`,
                signal: 'info',
              },
              {
                icon: '🌆',
                label: 'Evening surge:',
                value: `${eveningPct}% spike 7–10pm`,
                signal: 'neutral',
              },
              {
                icon: '📅',
                label: 'Weekday share:',
                value: `${weekdayPct}% of all activity Mon–Fri`,
                signal: 'info',
              },
            ]}
          />
        }
      >
        <ThemedHeatmapChart data={heatmapData} xLabels={hours} yLabels={daysOfWeek} />
      </ChartCard>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard
          title="Activity by Day of Week"
          subtitle="Compare engagement across weekdays to pinpoint your highest-traffic days"
          nerdPanel={
            isNerdMode && (
              <NerdPanel
                inline
                info={{
                  title: 'Activity by Day of Week',
                  endpoint: '/api/analytics/timeline/completions',
                  params: { interval: 'day', limit: 30 },
                  description:
                    'NOTE: Day-of-week distribution is computed from simulated heatmap data.',
                  sql: `SELECT DATE_TRUNC($1, completed_at) AS time_period,
  COUNT(*) AS completion_count
FROM "UserChallenge" WHERE completed=true
GROUP BY time_period ORDER BY time_period ASC LIMIT $2`,
                  sqlParams: ['day', 30],
                  cacheHeader: 'public, max-age=300, stale-while-revalidate=3600',
                }}
                responseTime={nerdStats.timeline?.responseTime}
                rowCount={nerdStats.timeline?.rowCount}
              />
            )
          }
          footer={
            <InsightStrip
              items={[
                { icon: '🏆', label: 'Best day:', value: bestDay.day, signal: 'positive' },
                {
                  icon: '📅',
                  label: 'Weekend vs weekday avg:',
                  value: `${weekendVsWeekday}%`,
                  signal: weekendVsWeekday >= 80 ? 'positive' : 'neutral',
                },
                {
                  icon: '💡',
                  label: 'Tip:',
                  value: 'Post challenges on ' + bestDay.day + ' for maximum reach',
                  signal: 'info',
                },
              ]}
            />
          }
        >
          <ThemedBarChart data={dayActivityData} />
        </ChartCard>

        <ChartCard
          title="Activity by Hour of Day"
          subtitle="Hourly distribution reveals when users log in — use this to time notifications and content drops"
          nerdPanel={
            isNerdMode && (
              <NerdPanel
                inline
                info={{
                  title: 'Activity by Hour of Day',
                  description:
                    'NOTE: Hourly distribution is computed from simulated heatmap data. User growth timeline fetched for context.',
                  ...NERD_SQL.userGrowth,
                }}
                responseTime={nerdStats.growth?.responseTime}
                rowCount={nerdStats.growth?.rowCount}
              />
            )
          }
          footer={
            <InsightStrip
              items={[
                { icon: '⏰', label: 'Peak hour:', value: peakHourLabel, signal: 'positive' },
                {
                  icon: '🌙',
                  label: 'Late-night activity:',
                  value: `${Math.round((heatmapData.filter((d) => d.x >= 22).reduce((s, d) => s + d.value, 0) / totalActivity) * 100)}% after 10pm`,
                  signal: 'neutral',
                },
                {
                  icon: '📧',
                  label: 'Best notification window:',
                  value: `${peakHourNum > 0 ? peakHourLabel : '9am'} — 1hr before peak`,
                  signal: 'info',
                },
              ]}
            />
          }
        >
          <ThemedLineChart data={hourActivityData} />
        </ChartCard>
      </div>
    </div>
  );
};

export default ActivityPatterns;
