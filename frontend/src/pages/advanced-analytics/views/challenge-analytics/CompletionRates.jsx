// @author Nishitha Thatha Anil
import React from 'react';
import { useTheme } from '../../../../context/ThemeContext';
import { analyticsAPI } from '../../../../services/api';
import StatCard from '../../../../components/advanced-analytics/cards/StatCard';
import ChartCard from '../../../../components/advanced-analytics/cards/ChartCard';
import ThemedLineChart from '../../../../components/advanced-analytics/charts/ThemedLineChart';
import ThemedBarChart from '../../../../components/advanced-analytics/charts/ThemedBarChart';
import ThemedFunnelChart from '../../../../components/advanced-analytics/charts/ThemedFunnelChart';
import LoadingState from '../../../../components/advanced-analytics/common/LoadingState';
import ErrorState from '../../../../components/advanced-analytics/common/ErrorState';
import EmptyState from '../../../../components/advanced-analytics/common/EmptyState';
import InsightStrip from '../../../../components/advanced-analytics/common/InsightStrip';
import ViewHeader from '../../../../components/advanced-analytics/common/ViewHeader';
import NerdPanel from '../../../../components/common/NerdPanel';
import useNerdStats from '../../../../hooks/useNerdStats';
import { useAnalyticsView } from '../../../../hooks/useAnalyticsView';
import { accent, accentAlpha, tertiary, tertiaryAlpha } from '../../../../utils/chartColors';
import { NERD_SQL } from '../../../../utils/nerdSql';

const CompletionRates = () => {
  const { isDark } = useTheme();
  const { isNerdMode } = useNerdStats();

  const {
    loading,
    error,
    data: completionData,
    nerdStats,
    refetch: fetchCompletionData,
  } = useAnalyticsView(async () => {
    const t0 = Date.now();
    const [completionRate, completionsTimeline, challengeDetail] = await Promise.all([
      analyticsAPI.getChallengeCompletionRate(),
      analyticsAPI.getCompletionsTimeline({ interval: 'week', limit: 12 }),
      analyticsAPI.getChallengeCompletionRateDetail(),
    ]);
    const elapsed = Date.now() - t0;

    // getChallengeCompletionRate returns an array of per-challenge rows:
    // { id, title, difficulty, total_joined, completed, completion_rate_pct }
    const rateRows = Array.isArray(completionRate.data) ? completionRate.data : [];
    const overallRateVal = rateRows.length
      ? rateRows.reduce((s, r) => s + parseFloat(r.completionRatePct || 0), 0) / rateRows.length
      : 0;

    // getChallengeCompletionRateDetail returns an array of per-challenge rows.
    // Reshape into the performance shape the rest of the component expects.
    const detailRows = Array.isArray(challengeDetail.data) ? challengeDetail.data : [];
    const totalStarted = detailRows.reduce(
      (s, c) => s + parseInt(c.joinedCount || c.totalAttempts || 0),
      0,
    );
    const totalCompleted = detailRows.reduce((s, c) => s + parseInt(c.completedCount || 0), 0);
    const totalInProgress = detailRows.reduce((s, c) => s + parseInt(c.inProgressCount || 0), 0);
    const avgDays = detailRows.length
      ? detailRows.reduce((s, c) => s + parseFloat(c.avgHoursToComplete || 0) / 24, 0) /
        detailRows.length
      : 0;

    const performance = {
      challenges: rateRows.map((c) => ({
        challengeId: c.id,
        challengeName: c.title || `Challenge ${c.id}`,
        completionRate: parseFloat(c.completionRatePct || 0),
      })),
      totalStarted: totalStarted || rateRows.reduce((s, r) => s + parseInt(r.totalJoined || 0), 0),
      totalCompleted:
        totalCompleted || rateRows.reduce((s, r) => s + parseInt(r.completed || 0), 0),
      totalInProgress: totalInProgress,
      avgCompletionDays: avgDays,
    };

    return {
      data: {
        completionRate: {
          overall_rate: overallRateVal,
          timeline: [], // no timeline available from this endpoint
        },
        timeline: completionsTimeline.data,
        performance,
      },
      nerdStats: {
        rate: { responseTime: elapsed, rowCount: (completionRate.data || []).length },
        timeline: { responseTime: elapsed, rowCount: (completionsTimeline.data || []).length },
        detail: { responseTime: elapsed, rowCount: (challengeDetail.data || []).length },
      },
    };
  });

  if (loading) return <LoadingState message="Loading completion rates..." />;
  if (error) return <ErrorState error={error} onRetry={fetchCompletionData} />;
  if (!completionData)
    return (
      <EmptyState
        title="No Completion Data"
        message="Challenge completion data is not available at this time."
      />
    );

  const { completionRate, timeline, performance } = completionData;

  // Completion rate trend chart — built from per-challenge rate rows
  // Use challenge code (e.g. "13.2.1") as x-axis label — short and unique.
  // Fall back to "C{n}" index if no code is available.
  const completionTrendData = {
    labels: performance.challenges.slice(0, 12).map((item, i) =>
      item.challengeCode
        ? item.challengeCode.split('.').slice(0, 3).join('.') // "13.2.1.1004" → "13.2.1"
        : `C${i + 1}`,
    ),
    datasets: [
      {
        label: 'Completion Rate (%)',
        data: performance.challenges
          .slice(0, 12)
          .map((item) => parseFloat(item.completionRate) || 0),
        borderColor: accent(isDark),
        backgroundColor: accentAlpha(isDark),
        tension: 0.4,
        fill: true,
      },
    ],
  };

  // Completions over time — backend returns {time_period, completion_count}
  const timelineRows = Array.isArray(timeline) ? timeline : [];
  const completionsOverTimeData = {
    labels: timelineRows.map((item) =>
      item.timePeriod
        ? new Date(item.timePeriod).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
        : item.date || '',
    ),
    datasets: [
      {
        label: 'Completed Challenges',
        data: timelineRows.map((item) => parseInt(item.completionCount || item.count) || 0),
        borderColor: tertiary(isDark),
        backgroundColor: tertiaryAlpha(isDark),
        tension: 0.4,
        fill: true,
      },
    ],
  };

  // Per-challenge completion rates
  const perChallengeData = {
    labels:
      performance?.challenges
        ?.slice(0, 10)
        .map((item) =>
          (item.challengeName || item.title || `#${item.challengeId || '?'}`).substring(0, 25),
        ) || [],
    datasets: [
      {
        label: 'Completion Rate (%)',
        data: performance?.challenges?.slice(0, 10).map((item) => item.completionRate) || [],
        backgroundColor: accent(isDark),
      },
    ],
  };

  // Completion funnel (simulated stages)
  const funnelData = [
    { name: 'Started', value: performance?.totalStarted || 1000 },
    { name: 'In Progress', value: Math.floor((performance?.totalStarted || 1000) * 0.6) },
    { name: 'Submitted', value: Math.floor((performance?.totalStarted || 1000) * 0.4) },
    { name: 'Completed', value: performance?.totalCompleted || 350 },
  ];

  const overallRate = completionRate.overallRate || 0;
  const topChallenge = performance?.challenges?.[0];
  const lowPerformers =
    performance?.challenges?.filter((c) => (c.completionRate || 0) < 30).length || 0;
  const rateChange = null; // no timeline data available

  return (
    <div className="space-y-6">
      <ViewHeader
        title="Completion Rates"
        subtitle="Challenge completion rates and performance metrics"
      />

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          label="Overall Completion Rate"
          value={`${completionRate.overallRate?.toFixed(1) || 0}%`}
          icon="✅"
          trend={completionRate.trend}
          trendValue={completionRate.trendValue}
        />
        <StatCard
          label="Completed Challenges"
          value={performance?.totalCompleted || 0}
          icon="🎯"
          description="All time"
        />
        <StatCard
          label="In Progress"
          value={performance?.totalInProgress || 0}
          icon="⚡"
          description="Active challenges"
        />
        <StatCard
          label="Avg Completion Time"
          value={`${performance?.avgCompletionDays?.toFixed(1) || 0} days`}
          icon="⏱️"
        />
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard
          title="Completion Rate Trend"
          subtitle="How the platform-wide completion rate has moved over time — rising trend confirms improved challenge design or participant motivation"
          nerdPanel={
            isNerdMode && (
              <NerdPanel
                inline
                info={{
                  title: 'Completion Rate Trend',
                  description:
                    'Per-challenge completion rates — shows which challenges are converting participants.',
                  ...NERD_SQL.completionRateDetail,
                }}
                responseTime={nerdStats.rate?.responseTime}
                rowCount={nerdStats.rate?.rowCount}
              />
            )
          }
          footer={
            <InsightStrip
              items={[
                {
                  icon: '📈',
                  label: 'Current rate:',
                  value: `${overallRate.toFixed(1)}%`,
                  signal:
                    overallRate >= 50 ? 'positive' : overallRate >= 30 ? 'neutral' : 'negative',
                },
                ...(rateChange !== null
                  ? [
                      {
                        icon: '↕️',
                        label: 'Last period change:',
                        value: `${rateChange > 0 ? '+' : ''}${rateChange}%`,
                        signal: Number(rateChange) >= 0 ? 'positive' : 'negative',
                      },
                    ]
                  : []),
                {
                  icon: '💡',
                  label: 'Tip:',
                  value:
                    'Periods with sudden drops often coincide with harder challenges — cross-check with difficulty data',
                  signal: 'info',
                },
              ]}
            />
          }
        >
          <ThemedLineChart
            data={completionTrendData}
            options={{
              scales: {
                x: {
                  ticks: {
                    maxRotation: 0, // keep labels horizontal
                    autoSkip: true,
                    maxTicksLimit: 8, // never show more than 8 labels
                  },
                },
                y: {
                  beginAtZero: true,
                  max: 100,
                  ticks: {
                    callback: (value) => `${value}%`,
                  },
                },
              },
              plugins: {
                tooltip: {
                  callbacks: {
                    // Show full challenge name on hover instead of code
                    title: (ctx) => {
                      const idx = ctx[0]?.dataIndex;
                      const item = performance.challenges[idx];
                      return item ? item.challengeName || item.title || ctx[0].label : ctx[0].label;
                    },
                  },
                },
              },
            }}
          />
        </ChartCard>

        <ChartCard
          title="Completions Over Time"
          subtitle="Volume of challenge completions per period — use this to identify engagement spikes and quiet periods needing campaign support"
          nerdPanel={
            isNerdMode && (
              <NerdPanel
                inline
                info={{
                  title: 'Completions Over Time',
                  endpoint: '/api/analytics/timeline/completions',
                  params: {},
                  description: 'Completion count bucketed by time period.',
                  sql: `SELECT DATE_TRUNC($1, completed_at) AS time_period,
  COUNT(*) AS completion_count
FROM "UserChallenge"
WHERE completed = true
GROUP BY time_period
ORDER BY time_period ASC
LIMIT $2`,
                  sqlParams: ['day', 90],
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
                  icon: '🎯',
                  label: 'Total completed:',
                  value: (performance?.totalCompleted || 0).toLocaleString(),
                  signal: 'positive',
                },
                {
                  icon: '⚡',
                  label: 'In progress:',
                  value: (performance?.totalInProgress || 0).toLocaleString(),
                  signal: 'info',
                },
                {
                  icon: '💡',
                  label: 'Tip:',
                  value:
                    'Plan new challenge launches during historically low-volume months to sustain engagement',
                  signal: 'info',
                },
              ]}
            />
          }
        >
          <ThemedLineChart data={completionsOverTimeData} />
        </ChartCard>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard
          title="Completion Rate by Challenge"
          subtitle="Per-challenge completion rates — quickly surfaces which challenges are converting participants and which are losing them"
          nerdPanel={
            isNerdMode && (
              <NerdPanel
                inline
                info={{
                  title: 'Completion Rate by Challenge',
                  description: 'Per-challenge completion rates, top 10 shown.',
                  ...NERD_SQL.completionRateDetail,
                }}
                responseTime={nerdStats.rate?.responseTime}
                rowCount={nerdStats.rate?.rowCount}
              />
            )
          }
          footer={
            <InsightStrip
              items={[
                ...(topChallenge
                  ? [
                      {
                        icon: '🏆',
                        label: 'Best performer:',
                        value: `${topChallenge.challengeName || `Challenge ${topChallenge.challengeId}`} — ${(topChallenge.completionRate || 0).toFixed(1)}%`,
                        signal: 'positive',
                      },
                    ]
                  : []),
                {
                  icon: '⚠️',
                  label: 'Below 30%:',
                  value: `${lowPerformers} challenge${lowPerformers !== 1 ? 's' : ''} — review their requirements and time-to-complete`,
                  signal: lowPerformers > 0 ? 'negative' : 'positive',
                },
                {
                  icon: '💡',
                  label: 'Tip:',
                  value: 'Use top-performing challenges as templates when designing new ones',
                  signal: 'info',
                },
              ]}
            />
          }
        >
          <ThemedBarChart
            data={perChallengeData}
            options={{
              indexAxis: 'y',
              scales: {
                x: {
                  beginAtZero: true,
                  max: 100,
                  ticks: {
                    callback: (value) => `${value}%`,
                  },
                },
              },
            }}
          />
        </ChartCard>

        <ChartCard
          title="Challenge Completion Funnel"
          subtitle="How participants move from start to completion — each stage shows where momentum is lost and where to focus retention efforts"
          nerdPanel={
            isNerdMode && (
              <NerdPanel
                inline
                info={{
                  title: 'Challenge Completion Funnel',
                  description:
                    'Funnel stages (In Progress, Submitted) are approximated from joined/completed counts.',
                  ...NERD_SQL.completionRateDetail,
                }}
                responseTime={nerdStats.detail?.responseTime}
                rowCount={nerdStats.detail?.rowCount}
              />
            )
          }
          footer={
            <InsightStrip
              items={[
                {
                  icon: '🔽',
                  label: 'Start → complete:',
                  value: `${funnelData[0]?.value ? ((funnelData[3]?.value / funnelData[0]?.value) * 100).toFixed(1) : 0}% end-to-end conversion`,
                  signal: 'info',
                },
                {
                  icon: '💡',
                  label: 'Insight:',
                  value:
                    'The biggest drop between stages is your highest-impact improvement opportunity',
                  signal: 'info',
                },
                {
                  icon: '📊',
                  label: 'Tip:',
                  value:
                    'Add progress checkpoints at the in-progress stage to reduce falloff before submission',
                  signal: 'neutral',
                },
              ]}
            />
          }
        >
          <ThemedFunnelChart data={funnelData} />
        </ChartCard>
      </div>
    </div>
  );
};

export default CompletionRates;
