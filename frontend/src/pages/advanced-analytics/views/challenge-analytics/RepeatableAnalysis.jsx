// @author Nishitha Thatha Anil
import React from 'react';
import { useTheme } from '../../../../context/ThemeContext';
import { analyticsAPI } from '../../../../services/api';
import StatCard from '../../../../components/advanced-analytics/cards/StatCard';
import ChartCard from '../../../../components/advanced-analytics/cards/ChartCard';
import ThemedBarChart from '../../../../components/advanced-analytics/charts/ThemedBarChart';
import ThemedDoughnutChart from '../../../../components/advanced-analytics/charts/ThemedDoughnutChart';
import LoadingState from '../../../../components/advanced-analytics/common/LoadingState';
import ErrorState from '../../../../components/advanced-analytics/common/ErrorState';
import EmptyState from '../../../../components/advanced-analytics/common/EmptyState';
import InsightStrip from '../../../../components/advanced-analytics/common/InsightStrip';
import ViewHeader from '../../../../components/advanced-analytics/common/ViewHeader';
import SectionCard from '../../../../components/advanced-analytics/common/SectionCard';
import NerdPanel from '../../../../components/common/NerdPanel';
import useNerdStats from '../../../../hooks/useNerdStats';
import { useAnalyticsView } from '../../../../hooks/useAnalyticsView';
import { accent, secondary, amber } from '../../../../utils/chartColors';

/**
 * Repeatable & Featured Challenge Analysis View
 * Performance analysis of repeatable challenges and featured placements.
 */
const RepeatableAnalysis = () => {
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
    const [repeatableRes, featuredRes] = await Promise.all([
      analyticsAPI.getRepeatableAnalysis(),
      analyticsAPI.getFeaturedChallengePerformance(),
    ]);
    const elapsed = Date.now() - t0;
    return {
      data: {
        repeatable: Array.isArray(repeatableRes.data) ? repeatableRes.data : [],
        featured: Array.isArray(featuredRes.data) ? featuredRes.data : [],
      },
      nerdStats: {
        repeatable: { responseTime: elapsed, rowCount: (repeatableRes.data || []).length },
        featured: { responseTime: elapsed, rowCount: (featuredRes.data || []).length },
      },
    };
  });

  if (loading) return <LoadingState message="Loading repeatable & featured analysis..." />;
  if (error) return <ErrorState error={error} onRetry={fetchData} />;
  if (!data || (data.repeatable.length === 0 && data.featured.length === 0))
    return (
      <EmptyState
        title="No Data Available"
        message="Repeatable and featured challenge data is not available yet."
        icon="🔁"
      />
    );

  const { repeatable, featured } = data;

  // Repeatable stats
  const totalRepeatable = repeatable.length;
  const totalRepeatAttempts = repeatable.reduce(
    (s, c) => s + (parseInt(c.totalAttempts) || parseInt(c.repeatCount) || 0),
    0,
  );
  const avgCompletionRateRepeatable =
    repeatable.length > 0
      ? (
          repeatable.reduce((s, c) => s + (parseFloat(c.completionRate) || 0), 0) /
          repeatable.length
        ).toFixed(1)
      : '0.0';

  // Featured stats
  const totalFeatured = featured.length;
  const avgFeaturedCompletions =
    featured.length > 0
      ? Math.round(
          featured.reduce(
            (s, c) => s + (parseInt(c.totalCompletions) || parseInt(c.completed) || 0),
            0,
          ) / featured.length,
        )
      : 0;

  // Repeatable bar chart: top 10 by attempts
  const topRepeatable = [...repeatable]
    .sort(
      (a, b) =>
        (parseInt(b.totalAttempts) || parseInt(b.repeatCount) || 0) -
        (parseInt(a.totalAttempts) || parseInt(a.repeatCount) || 0),
    )
    .slice(0, 10);

  const repeatableBarData = {
    labels: topRepeatable.map((c) =>
      (c.title || `Challenge ${c.id || c.challengeId}`).substring(0, 22),
    ),
    datasets: [
      {
        label: 'Total Attempts',
        data: topRepeatable.map((c) => parseInt(c.totalAttempts) || parseInt(c.repeatCount) || 0),
        backgroundColor: accent(isDark),
        borderRadius: 5,
      },
    ],
  };

  // Featured challenge doughnut: completions vs not yet completed
  const featuredTotal = featured.reduce(
    (s, c) => s + (parseInt(c.totalJoined) || parseInt(c.totalAttempts) || 0),
    0,
  );
  const featuredCompleted = featured.reduce(
    (s, c) => s + (parseInt(c.totalCompletions) || parseInt(c.completed) || 0),
    0,
  );
  const featuredInProgress = Math.max(0, featuredTotal - featuredCompleted);

  const featuredDoughnutData = {
    labels: ['Completed', 'In Progress / Not Completed'],
    datasets: [
      {
        data: [featuredCompleted, featuredInProgress],
        backgroundColor: isDark ? ['#34d399', '#a78bfa'] : ['#10b981', '#6366f1'],
        borderWidth: 2,
      },
    ],
  };

  return (
    <div className="space-y-6">
      <ViewHeader
        title="Repeatable & Featured Challenges"
        subtitle="Performance analysis of repeatable challenges and featured placements"
      />

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatCard
          icon="🔁"
          label="Repeatable Challenges"
          value={totalRepeatable}
          description="Challenges allowing multiple attempts"
          color="blue"
        />
        <StatCard
          icon="🎯"
          label="Total Repeat Attempts"
          value={totalRepeatAttempts.toLocaleString()}
          description={`Avg completion rate: ${avgCompletionRateRepeatable}%`}
          color="green"
        />
        <StatCard
          icon="⭐"
          label="Featured Challenges"
          value={totalFeatured}
          description={`Avg ${avgFeaturedCompletions} completions each`}
          color="orange"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Repeatable challenges bar chart */}
        <ChartCard
          title="Top Repeatable Challenges by Attempts"
          subtitle="Which repeatable challenges attract the most return engagement"
          nerdPanel={
            isNerdMode && (
              <NerdPanel
                inline
                info={{
                  title: 'Repeatable Challenge Analysis',
                  endpoint: '/api/analytics/challenges/repeatable-analysis',
                  params: {},
                  description:
                    'Repeatable challenges with total attempt counts and completion rates.',
                  sql: `SELECT c.id, c.title,
  COUNT(uc.id) AS total_attempts,
  ROUND(COUNT(uc.id) FILTER (WHERE uc.completed = true)::numeric
    / NULLIF(COUNT(uc.id), 0) * 100, 1) AS completion_rate
FROM "Challenge" c
JOIN "UserChallenge" uc ON uc."challengeId" = c.id
WHERE c."isRepeatable" = true AND c."isActive" = true
GROUP BY c.id, c.title
ORDER BY total_attempts DESC`,
                  sqlParams: [],
                }}
                responseTime={nerdStats.repeatable?.responseTime}
                rowCount={nerdStats.repeatable?.rowCount}
              />
            )
          }
          footer={
            <InsightStrip
              items={[
                {
                  icon: '🔁',
                  label: 'Avg completion rate:',
                  value: `${avgCompletionRateRepeatable}% across repeatable challenges`,
                  signal: Number(avgCompletionRateRepeatable) >= 50 ? 'positive' : 'neutral',
                },
                {
                  icon: '💡',
                  label: 'Tip:',
                  value:
                    'High-attempt low-completion repeatable challenges may need clearer instructions',
                  signal: 'info',
                },
              ]}
            />
          }
        >
          <ThemedBarChart
            data={repeatableBarData}
            options={{
              indexAxis: 'y',
              scales: { x: { beginAtZero: true } },
              plugins: { legend: { display: false } },
            }}
          />
        </ChartCard>

        {/* Featured challenge completion doughnut */}
        <ChartCard
          title="Featured Challenge Completion Status"
          subtitle="Overall completion vs in-progress ratio across all featured challenges"
          nerdPanel={
            isNerdMode && (
              <NerdPanel
                inline
                info={{
                  title: 'Featured Challenge Performance',
                  endpoint: '/api/analytics/challenges/featured-performance',
                  params: {},
                  description:
                    'Completion metrics for challenges that were placed in featured slots.',
                  sql: `SELECT c.id, c.title,
  COUNT(uc.id) AS total_joined,
  COUNT(uc.id) FILTER (WHERE uc.completed = true) AS total_completions,
  ROUND(COUNT(uc.id) FILTER (WHERE uc.completed = true)::numeric
    / NULLIF(COUNT(uc.id), 0) * 100, 1) AS completion_rate
FROM "Challenge" c
JOIN "UserChallenge" uc ON uc."challengeId" = c.id
WHERE c."isFeatured" = true
GROUP BY c.id, c.title
ORDER BY total_completions DESC`,
                  sqlParams: [],
                }}
                responseTime={nerdStats.featured?.responseTime}
                rowCount={nerdStats.featured?.rowCount}
              />
            )
          }
          footer={
            <InsightStrip
              items={[
                {
                  icon: '⭐',
                  label: 'Featured challenges:',
                  value: `${totalFeatured} challenges in featured slots`,
                  signal: 'positive',
                },
                {
                  icon: '✅',
                  label: 'Completed:',
                  value: `${featuredCompleted.toLocaleString()} of ${featuredTotal.toLocaleString()} joined`,
                  signal:
                    featuredCompleted / Math.max(featuredTotal, 1) >= 0.5 ? 'positive' : 'neutral',
                },
              ]}
            />
          }
        >
          <ThemedDoughnutChart data={featuredDoughnutData} />
        </ChartCard>
      </div>

      {/* Summary breakdown */}
      {featured.length > 0 && (
        <SectionCard title="Featured Challenge Breakdown">
          <div className="space-y-3">
            {featured.slice(0, 8).map((c) => {
              const joined = parseInt(c.totalJoined) || parseInt(c.totalAttempts) || 0;
              const completed = parseInt(c.totalCompletions) || parseInt(c.completed) || 0;
              const rate = joined > 0 ? ((completed / joined) * 100).toFixed(0) : 0;
              return (
                <div key={c.id || c.challengeId} className="flex items-center gap-3">
                  <div className={`flex-1 text-sm ${colors.textPrimary} truncate`}>
                    {c.title || `Challenge ${c.id || c.challengeId}`}
                  </div>
                  <div
                    className={`w-40 h-2 rounded-full ${isDark ? 'bg-slate-700' : 'bg-gray-200'}`}
                  >
                    <div
                      className="h-2 rounded-full"
                      style={{
                        width: `${Math.min(Number(rate), 100)}%`,
                        backgroundColor: amber(isDark),
                      }}
                    />
                  </div>
                  <span className={`text-xs font-medium ${colors.textSecondary} w-12 text-right`}>
                    {rate}%
                  </span>
                </div>
              );
            })}
          </div>
        </SectionCard>
      )}
    </div>
  );
};

export default RepeatableAnalysis;
