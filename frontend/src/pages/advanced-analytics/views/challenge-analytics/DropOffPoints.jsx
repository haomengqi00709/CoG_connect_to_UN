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
import NerdPanel from '../../../../components/common/NerdPanel';
import useNerdStats from '../../../../hooks/useNerdStats';
import { useAnalyticsView } from '../../../../hooks/useAnalyticsView';
import { accent, danger } from '../../../../utils/chartColors';
import { NERD_SQL } from '../../../../utils/nerdSql';

const DropOffPoints = () => {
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
    const [detailRes, diffRes] = await Promise.all([
      analyticsAPI.getChallengeCompletionRateDetail(),
      analyticsAPI.getChallengeDifficultyAnalysis(),
    ]);
    const elapsed = Date.now() - t0;
    return {
      data: {
        detail: detailRes.data || [],
        difficulty: diffRes.data || [],
      },
      nerdStats: {
        completionDetail: { responseTime: elapsed, rowCount: (detailRes.data || []).length },
        difficultyAnalysis: { responseTime: elapsed, rowCount: (diffRes.data || []).length },
      },
    };
  });

  if (loading) return <LoadingState message="Loading drop-off analysis..." />;
  if (error) return <ErrorState error={error} onRetry={fetchData} />;
  if (!data || !data.detail.length)
    return (
      <EmptyState
        title="No Drop-off Data"
        message="Challenge completion data is not available yet."
        icon="📉"
      />
    );

  const { detail, difficulty } = data;

  // Key metrics from detail data
  const totalChallenges = detail.length;
  const avgCompletionRate = detail.length
    ? (
        detail.reduce((s, c) => s + (parseFloat(c.completionRatePct || c.completionRate) || 0), 0) /
        detail.length
      ).toFixed(1)
    : 0;
  const highAbandonmentChallenges = detail.filter(
    (c) => parseFloat(c.abandonmentRatePct || c.abandonmentRate || 0) > 50,
  ).length;
  const lowCompletionChallenges = detail.filter(
    (c) => (parseFloat(c.completionRatePct || c.completionRate) || 0) < 30,
  ).length;

  // Abandonment rate distribution
  const abandonBuckets = [0, 20, 40, 60, 80];
  const abandonData = {
    labels: abandonBuckets.map((b) => `${b}–${b + 19}%`),
    datasets: [
      {
        label: 'Challenges',
        data: abandonBuckets.map(
          (b) =>
            detail.filter((c) => (c.abandonmentRate || 0) >= b && (c.abandonmentRate || 0) < b + 20)
              .length,
        ),
        backgroundColor: abandonBuckets.map((b) =>
          b >= 60
            ? 'rgba(239,68,68,0.8)'
            : b >= 40
              ? 'rgba(245,158,11,0.8)'
              : 'rgba(16,185,129,0.8)',
        ),
        borderRadius: 6,
      },
    ],
  };

  // Completion rate by difficulty (from difficulty analysis)
  const difficultyLabels = difficulty.map((d) => d.difficulty || d.level || '');
  const difficultyCompletionData = {
    labels: difficultyLabels,
    datasets: [
      {
        label: 'Completion Rate %',
        data: difficulty.map((d) => parseFloat(d.avgCompletionRate || d.completionRate || 0)),
        backgroundColor: accent(isDark),
        borderRadius: 6,
      },
      {
        label: 'Abandonment Rate %',
        data: difficulty.map((d) => parseFloat(d.avgAbandonmentRate || d.abandonmentRate || 0)),
        backgroundColor: danger(isDark),
        borderRadius: 6,
      },
    ],
  };

  // Status breakdown — backend fields: total_completions, in_progress, abandonment_rate_pct
  const statusMap = { completed: 0, abandoned: 0, in_progress: 0 };
  detail.forEach((c) => {
    statusMap.completed += parseInt(c.totalCompletions || c.completedCount || 0);
    // Derive abandoned from abandonment_rate_pct × total_participants
    const participants = parseInt(c.totalParticipants || 0);
    const abandonPct = parseFloat(c.abandonmentRatePct || c.abandonmentRate || 0);
    statusMap.abandoned += Math.round((participants * abandonPct) / 100);
    statusMap.inProgress += parseInt(c.inProgress || c.inProgressCount || 0);
  });

  const statusData = {
    labels: ['Completed', 'Abandoned', 'In Progress'],
    datasets: [
      {
        data: [statusMap.completed, statusMap.abandoned, statusMap.inProgress],
        backgroundColor: isDark
          ? ['#34d399', '#f87171', '#fbbf24']
          : ['#10b981', '#ef4444', '#f59e0b'],
        borderWidth: 2,
      },
    ],
  };

  // High drop-off challenges table
  const dropOffColumns = [
    { key: 'title', label: 'Challenge', width: '35%' },
    { key: 'completion_rate', label: 'Completion', width: '15%' },
    { key: 'abandonment_rate', label: 'Abandonment', width: '15%' },
    { key: 'total_attempts', label: 'Attempts', width: '15%' },
    { key: 'difficulty', label: 'Difficulty', width: '20%' },
  ];

  const highDropOff = [...detail]
    .sort(
      (a, b) =>
        parseFloat(b.abandonmentRatePct || b.abandonmentRate || 0) -
        parseFloat(a.abandonmentRatePct || a.abandonmentRate || 0),
    )
    .slice(0, 10)
    .map((c) => ({
      title: c.title || '—',
      completion_rate: `${parseFloat(c.completionRatePct || c.completionRate || 0).toFixed(1)}%`,
      abandonment_rate: `${parseFloat(c.abandonmentRatePct || c.abandonmentRate || 0).toFixed(1)}%`,
      total_attempts: c.totalParticipants || c.totalAttempts || c.joinedCount || 0,
      difficulty: c.difficulty || '—',
    }));

  // Insight computed values
  const worstChallenge = highDropOff[0];
  const abandonRate =
    statusMap.abandoned + statusMap.completed + statusMap.inProgress > 0
      ? (
          (statusMap.abandoned /
            (statusMap.abandoned + statusMap.completed + statusMap.inProgress)) *
          100
        ).toFixed(1)
      : 0;
  const completionPct =
    statusMap.abandoned + statusMap.completed + statusMap.inProgress > 0
      ? (
          (statusMap.completed /
            (statusMap.abandoned + statusMap.completed + statusMap.inProgress)) *
          100
        ).toFixed(1)
      : 0;

  return (
    <div className="space-y-6">
      <ViewHeader
        title="Drop-Off Points"
        subtitle="Challenge completion rates, abandonment analysis, and high drop-off identification"
      />

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          icon="📊"
          label="Avg Completion Rate"
          value={`${avgCompletionRate}%`}
          description="Across all challenges"
          color="blue"
        />
        <StatCard
          icon="📉"
          label="High Abandonment"
          value={highAbandonmentChallenges}
          trendValue={`${((highAbandonmentChallenges / totalChallenges) * 100).toFixed(0)}% of total`}
          description=">50% abandonment rate"
          color="red"
        />
        <StatCard
          icon="⚠️"
          label="Low Completion"
          value={lowCompletionChallenges}
          description="<30% completion rate"
          color="orange"
        />
        <StatCard
          icon="🎯"
          label="Challenges Analyzed"
          value={totalChallenges}
          description="Total challenges"
          color="green"
        />
      </div>

      {/* Status Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard
          title="Overall Completion Status"
          subtitle="Breakdown of all challenge attempts by outcome — shows the overall health of participant follow-through across the platform"
          nerdPanel={
            isNerdMode && (
              <NerdPanel
                inline
                info={{
                  title: 'Overall Completion Status',
                  description: 'Completion, abandonment, and in-progress counts per challenge.',
                  ...NERD_SQL.completionRateDetail,
                }}
                responseTime={nerdStats.completionDetail?.responseTime}
                rowCount={nerdStats.completionDetail?.rowCount}
              />
            )
          }
          footer={
            <InsightStrip
              items={[
                {
                  icon: '✅',
                  label: 'Completion rate:',
                  value: `${completionPct}% of all attempts completed`,
                  signal: Number(completionPct) >= 40 ? 'positive' : 'neutral',
                },
                {
                  icon: '📉',
                  label: 'Abandonment rate:',
                  value: `${abandonRate}% of attempts abandoned`,
                  signal: Number(abandonRate) > 40 ? 'negative' : 'positive',
                },
                {
                  icon: '💡',
                  label: 'Tip:',
                  value:
                    'A high in-progress count is healthy — monitor it for stagnation over 30+ days',
                  signal: 'info',
                },
              ]}
            />
          }
        >
          <ThemedDoughnutChart data={statusData} />
        </ChartCard>

        <ChartCard
          title="Abandonment Rate Distribution"
          subtitle="How many challenges fall into each abandonment rate bucket — red bars (60–100%) are your critical intervention targets"
          nerdPanel={
            isNerdMode && (
              <NerdPanel
                inline
                info={{
                  title: 'Abandonment Rate Distribution',
                  description: 'Abandonment rate per challenge (100% - completion_rate_pct).',
                  ...NERD_SQL.completionRateDetail,
                }}
                responseTime={nerdStats.completionDetail?.responseTime}
                rowCount={nerdStats.completionDetail?.rowCount}
              />
            )
          }
          footer={
            <InsightStrip
              items={[
                {
                  icon: '🔴',
                  label: 'High abandonment (>60%):',
                  value: `${detail.filter((c) => (c.abandonmentRate || 0) > 60).length} challenges — prioritise these for UX review`,
                  signal:
                    detail.filter((c) => (c.abandonmentRate || 0) > 60).length > 0
                      ? 'negative'
                      : 'positive',
                },
                {
                  icon: '🟢',
                  label: 'Low abandonment (<20%):',
                  value: `${detail.filter((c) => (c.abandonmentRate || 0) < 20).length} challenges — use as design benchmarks`,
                  signal: 'positive',
                },
                {
                  icon: '💡',
                  label: 'Tip:',
                  value:
                    'Survey abandoned participants — unclear instructions are the most common reason for drop-off',
                  signal: 'info',
                },
              ]}
            />
          }
        >
          <ThemedBarChart
            data={abandonData}
            options={{ plugins: { legend: { display: false } } }}
          />
        </ChartCard>
      </div>

      {/* By Difficulty */}
      {difficultyLabels.length > 0 && (
        <ChartCard
          title="Completion vs Abandonment by Difficulty"
          subtitle="Side-by-side comparison per difficulty tier — reveals whether harder challenges have proportionally worse abandonment or if it's a design issue"
          nerdPanel={
            isNerdMode && (
              <NerdPanel
                inline
                info={{
                  title: 'Completion vs Abandonment by Difficulty',
                  endpoint: '/api/analytics/challenges/difficulty-analysis',
                  params: {},
                  description: 'Completion and abandonment rates grouped by difficulty tier.',
                  sql: `SELECT c.difficulty,
  COUNT(DISTINCT c.id) AS challenge_count,
  COUNT(uc.id) FILTER (WHERE uc.completed=true) AS completions,
  COUNT(uc.id) FILTER (WHERE uc.completed=false) AS abandoned,
  ROUND(COUNT(uc.id) FILTER (WHERE uc.completed=true)::numeric
    / NULLIF(COUNT(uc.id),0)*100, 1) AS success_rate_pct
FROM "Challenge" c
LEFT JOIN "UserChallenge" uc ON uc.challengeId=c.id
GROUP BY c.difficulty
ORDER BY success_rate_pct DESC`,
                  sqlParams: [],
                  cacheHeader: 'public, max-age=300, stale-while-revalidate=3600',
                }}
                responseTime={nerdStats.difficultyAnalysis?.responseTime}
                rowCount={nerdStats.difficultyAnalysis?.rowCount}
              />
            )
          }
          footer={
            <InsightStrip
              items={[
                {
                  icon: '📊',
                  label: 'Avg completion:',
                  value: `${avgCompletionRate}% across all challenges`,
                  signal: Number(avgCompletionRate) >= 40 ? 'positive' : 'neutral',
                },
                {
                  icon: '💡',
                  label: 'Insight:',
                  value:
                    'If Hard/Expert abandonment is disproportionately high vs completion, add milestone rewards mid-challenge',
                  signal: 'info',
                },
                {
                  icon: '⚠️',
                  label: 'Watch:',
                  value: `${highAbandonmentChallenges} challenge${highAbandonmentChallenges !== 1 ? 's' : ''} with >50% abandonment need immediate review`,
                  signal: highAbandonmentChallenges > 0 ? 'negative' : 'positive',
                },
              ]}
            />
          }
        >
          <ThemedBarChart data={difficultyCompletionData} />
        </ChartCard>
      )}

      {/* High Drop-Off Table */}
      <ChartCard
        title="Highest Abandonment Challenges"
        subtitle="Top 10 challenges sorted by abandonment rate — these are your highest-priority targets for content improvement"
        height="auto"
        nerdPanel={
          isNerdMode && (
            <NerdPanel
              inline
              info={{
                title: 'Highest Abandonment Challenges',
                description: 'Top 10 challenges by abandonment rate, sorted descending.',
                ...NERD_SQL.completionRateDetail,
              }}
              responseTime={nerdStats.completionDetail?.responseTime}
              rowCount={nerdStats.completionDetail?.rowCount}
            />
          )
        }
        footer={
          <InsightStrip
            items={[
              ...(worstChallenge
                ? [
                    {
                      icon: '🚨',
                      label: 'Worst offender:',
                      value: `${worstChallenge.title} — ${worstChallenge.abandonmentRate} abandonment rate`,
                      signal: 'negative',
                    },
                  ]
                : []),
              {
                icon: '💡',
                label: 'Action:',
                value:
                  'Review challenge instructions, time requirements, and submission complexity for red-flagged items',
                signal: 'info',
              },
            ]}
          />
        }
      >
        <DataTable columns={dropOffColumns} data={highDropOff} emptyMessage="No drop-off data" />
      </ChartCard>
    </div>
  );
};

export default DropOffPoints;
