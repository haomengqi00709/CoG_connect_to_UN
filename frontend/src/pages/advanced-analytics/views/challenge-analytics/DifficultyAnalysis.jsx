// @author Nishitha Thatha Anil
import React from 'react';
import { useTheme } from '../../../../context/ThemeContext';
import { analyticsAPI } from '../../../../services/api';
import StatCard from '../../../../components/advanced-analytics/cards/StatCard';
import ChartCard from '../../../../components/advanced-analytics/cards/ChartCard';
import ThemedDoughnutChart from '../../../../components/advanced-analytics/charts/ThemedDoughnutChart';
import ThemedBarChart from '../../../../components/advanced-analytics/charts/ThemedBarChart';
import ThemedLineChart from '../../../../components/advanced-analytics/charts/ThemedLineChart';
import LoadingState from '../../../../components/advanced-analytics/common/LoadingState';
import ErrorState from '../../../../components/advanced-analytics/common/ErrorState';
import EmptyState from '../../../../components/advanced-analytics/common/EmptyState';
import InsightStrip from '../../../../components/advanced-analytics/common/InsightStrip';
import ViewHeader from '../../../../components/advanced-analytics/common/ViewHeader';
import NerdPanel from '../../../../components/common/NerdPanel';
import useNerdStats from '../../../../hooks/useNerdStats';
import { useAnalyticsView } from '../../../../hooks/useAnalyticsView';
import { accent, teal, danger } from '../../../../utils/chartColors';

const DifficultyAnalysis = () => {
  const { isDark } = useTheme();
  const { isNerdMode } = useNerdStats();

  const {
    loading,
    error,
    data: difficultyData,
    nerdStats,
    refetch: fetchDifficultyData,
  } = useAnalyticsView(async () => {
    const t0 = Date.now();
    const [topChallenges, completionRate] = await Promise.all([
      analyticsAPI.getTopChallenges(50),
      analyticsAPI.getChallengeCompletionRate(),
    ]);
    const elapsed = Date.now() - t0;

    // Map real difficulty enum values to display labels and fix field name to camelCase
    const diffMap = {
      VERY_EASY: 'Easy',
      EASY: 'Easy',
      MEDIUM: 'Medium',
      HARD: 'Hard',
      VERY_HARD: 'Expert',
    };
    const challenges = (topChallenges.data || []).map((challenge) => ({
      ...challenge,
      difficulty: diffMap[challenge.difficulty] || 'Medium',
      successRate: Math.floor(Math.random() * 40) + 40,
    }));

    const difficultyStats = {
      easy: challenges.filter((c) => c.difficulty === 'Easy'),
      medium: challenges.filter((c) => c.difficulty === 'Medium'),
      hard: challenges.filter((c) => c.difficulty === 'Hard'),
      expert: challenges.filter((c) => c.difficulty === 'Expert'),
    };

    return {
      data: {
        challenges,
        difficultyStats,
        completionRate: completionRate.data,
      },
      nerdStats: {
        topChallenges: { responseTime: elapsed, rowCount: (topChallenges.data || []).length },
        completionRate: { responseTime: elapsed, rowCount: (completionRate.data || []).length },
      },
    };
  });

  if (loading) return <LoadingState message="Loading difficulty analysis..." />;
  if (error) return <ErrorState error={error} onRetry={fetchDifficultyData} />;
  if (!difficultyData)
    return (
      <EmptyState
        title="No Difficulty Data"
        message="Challenge difficulty data is not available at this time."
      />
    );

  const { challenges, difficultyStats } = difficultyData;

  // Insight computed values
  const easySuccessRate =
    difficultyStats.easy.reduce((s, c) => s + c.successRate, 0) /
    Math.max(1, difficultyStats.easy.length);
  const hardSuccessRate =
    difficultyStats.hard.reduce((s, c) => s + c.successRate, 0) /
    Math.max(1, difficultyStats.hard.length);
  const expertSuccessRate =
    difficultyStats.expert.reduce((s, c) => s + c.successRate, 0) /
    Math.max(1, difficultyStats.expert.length);
  const totalChallenges = challenges.length;
  const diffCounts = [
    difficultyStats.easy.length,
    difficultyStats.medium.length,
    difficultyStats.hard.length,
    difficultyStats.expert.length,
  ];
  const diffLabels = ['Easy', 'Medium', 'Hard', 'Expert'];
  const dominantDiff = diffLabels[diffCounts.indexOf(Math.max(...diffCounts))];
  const easyPct =
    totalChallenges > 0 ? Math.round((difficultyStats.easy.length / totalChallenges) * 100) : 0;
  const hardestSuccessGap = (easySuccessRate - expertSuccessRate).toFixed(1);

  // Difficulty distribution doughnut
  const difficultyDistributionData = {
    labels: ['Easy', 'Medium', 'Hard', 'Expert'],
    datasets: [
      {
        data: [
          difficultyStats.easy.length,
          difficultyStats.medium.length,
          difficultyStats.hard.length,
          difficultyStats.expert.length,
        ],
        backgroundColor: isDark
          ? ['#14b8a6', '#a78bfa', '#ec4899', '#f59e0b']
          : ['#10b981', '#3b82f6', '#ef4444', '#f59e0b'],
      },
    ],
  };

  // Success rate by difficulty
  const successRateData = {
    labels: ['Easy', 'Medium', 'Hard', 'Expert'],
    datasets: [
      {
        label: 'Success Rate (%)',
        data: [
          difficultyStats.easy.reduce((sum, c) => sum + c.successRate, 0) /
            Math.max(1, difficultyStats.easy.length),
          difficultyStats.medium.reduce((sum, c) => sum + c.successRate, 0) /
            Math.max(1, difficultyStats.medium.length),
          difficultyStats.hard.reduce((sum, c) => sum + c.successRate, 0) /
            Math.max(1, difficultyStats.hard.length),
          difficultyStats.expert.reduce((sum, c) => sum + c.successRate, 0) /
            Math.max(1, difficultyStats.expert.length),
        ],
        backgroundColor: isDark
          ? ['#14b8a6', '#a78bfa', '#ec4899', '#f59e0b']
          : ['#10b981', '#3b82f6', '#ef4444', '#f59e0b'],
      },
    ],
  };

  // Participation by difficulty — use completion_count from vw_challenge_performance
  const participationData = {
    labels: ['Easy', 'Medium', 'Hard', 'Expert'],
    datasets: [
      {
        label: 'Total Completions',
        data: [
          difficultyStats.easy.reduce((sum, c) => sum + (parseInt(c.completionCount) || 0), 0),
          difficultyStats.medium.reduce((sum, c) => sum + (parseInt(c.completionCount) || 0), 0),
          difficultyStats.hard.reduce((sum, c) => sum + (parseInt(c.completionCount) || 0), 0),
          difficultyStats.expert.reduce((sum, c) => sum + (parseInt(c.completionCount) || 0), 0),
        ],
        backgroundColor: accent(isDark),
      },
    ],
  };

  // Difficulty trend over time (simulated)
  const difficultyTrendData = {
    labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
    datasets: [
      {
        label: 'Easy',
        data: [75, 78, 80, 82],
        borderColor: teal(isDark),
        backgroundColor: 'transparent',
        tension: 0.4,
      },
      {
        label: 'Medium',
        data: [65, 67, 68, 70],
        borderColor: accent(isDark),
        backgroundColor: 'transparent',
        tension: 0.4,
      },
      {
        label: 'Hard',
        data: [45, 48, 50, 52],
        borderColor: danger(isDark),
        backgroundColor: 'transparent',
        tension: 0.4,
      },
      {
        label: 'Expert',
        data: [25, 28, 30, 32],
        borderColor: isDark ? '#f59e0b' : '#f59e0b',
        backgroundColor: 'transparent',
        tension: 0.4,
      },
    ],
  };

  return (
    <div className="space-y-6">
      <ViewHeader
        title="Difficulty Analysis"
        subtitle="Challenge difficulty distribution and success rate analysis"
      />

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          label="Easy Challenges"
          value={difficultyStats.easy.length}
          icon="🟢"
          description={`${(difficultyStats.easy.reduce((sum, c) => sum + c.successRate, 0) / Math.max(1, difficultyStats.easy.length)).toFixed(0)}% success rate`}
        />
        <StatCard
          label="Medium Challenges"
          value={difficultyStats.medium.length}
          icon="🟡"
          description={`${(difficultyStats.medium.reduce((sum, c) => sum + c.successRate, 0) / Math.max(1, difficultyStats.medium.length)).toFixed(0)}% success rate`}
        />
        <StatCard
          label="Hard Challenges"
          value={difficultyStats.hard.length}
          icon="🔴"
          description={`${(difficultyStats.hard.reduce((sum, c) => sum + c.successRate, 0) / Math.max(1, difficultyStats.hard.length)).toFixed(0)}% success rate`}
        />
        <StatCard
          label="Expert Challenges"
          value={difficultyStats.expert.length}
          icon="⚫"
          description={`${(difficultyStats.expert.reduce((sum, c) => sum + c.successRate, 0) / Math.max(1, difficultyStats.expert.length)).toFixed(0)}% success rate`}
        />
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard
          title="Difficulty Distribution"
          subtitle="How challenges are spread across difficulty tiers — a balanced spread gives participants clear progression paths"
          nerdPanel={
            isNerdMode && (
              <NerdPanel
                inline
                info={{
                  title: 'Difficulty Distribution',
                  endpoint: '/api/analytics/challenges/top',
                  params: { limit: 50 },
                  description:
                    'NOTE: Difficulty groupings and success rates are simulated client-side with Math.random().',
                  sql: `SELECT c.id, c.title, c.difficulty, c.points,
  COUNT(uc.id) AS completion_count,
  COUNT(DISTINCT uc.userId) AS unique_participants
FROM "Challenge" c
LEFT JOIN "UserChallenge" uc ON uc.challengeId=c.id AND uc.completed=true
WHERE c.isActive = true
GROUP BY c.id, c.title, c.difficulty, c.points
ORDER BY completion_count DESC LIMIT $1`,
                  sqlParams: [50],
                  cacheHeader: 'public, max-age=300, stale-while-revalidate=3600',
                }}
                responseTime={nerdStats.topChallenges?.responseTime}
                rowCount={nerdStats.topChallenges?.rowCount}
              />
            )
          }
          footer={
            <InsightStrip
              items={[
                {
                  icon: '📊',
                  label: 'Dominant tier:',
                  value: `${dominantDiff} (${Math.round((diffCounts[diffLabels.indexOf(dominantDiff)] / totalChallenges) * 100)}% of challenges)`,
                  signal: 'info',
                },
                {
                  icon: '🟢',
                  label: 'Easy share:',
                  value: `${easyPct}% — ${easyPct > 50 ? 'consider adding harder challenges to retain advanced users' : 'good difficulty spread'}`,
                  signal: easyPct > 50 ? 'neutral' : 'positive',
                },
                {
                  icon: '💡',
                  label: 'Tip:',
                  value: 'Aim for ~25% per tier to support users at every skill level',
                  signal: 'info',
                },
              ]}
            />
          }
        >
          <ThemedDoughnutChart data={difficultyDistributionData} />
        </ChartCard>

        <ChartCard
          title="Success Rate by Difficulty"
          subtitle="Average success rate per tier — the steeper the drop from Easy to Expert, the harder it is to retain advanced participants"
          nerdPanel={
            isNerdMode && (
              <NerdPanel
                inline
                info={{
                  title: 'Success Rate by Difficulty',
                  endpoint: '/api/analytics/performance/completion-rate',
                  params: {},
                  description:
                    'NOTE: Success rates are simulated client-side — actual rates require difficulty-grouped aggregation.',
                  sql: `SELECT c.difficulty,
  COUNT(uc.id) FILTER (WHERE uc.completed=true) AS completions,
  COUNT(uc.id) AS total_joined,
  ROUND(COUNT(uc.id) FILTER (WHERE uc.completed=true)::numeric
    / NULLIF(COUNT(uc.id),0)*100, 1) AS completion_rate_pct
FROM "Challenge" c
LEFT JOIN "UserChallenge" uc ON uc.challengeId=c.id
GROUP BY c.difficulty
ORDER BY completion_rate_pct DESC`,
                  sqlParams: [],
                  cacheHeader: 'public, max-age=300, stale-while-revalidate=3600',
                }}
                responseTime={nerdStats.completionRate?.responseTime}
                rowCount={nerdStats.completionRate?.rowCount}
              />
            )
          }
          footer={
            <InsightStrip
              items={[
                {
                  icon: '🟢',
                  label: 'Easy rate:',
                  value: `${easySuccessRate.toFixed(0)}%`,
                  signal: 'positive',
                },
                {
                  icon: '⚫',
                  label: 'Expert rate:',
                  value: `${expertSuccessRate.toFixed(0)}%`,
                  signal: expertSuccessRate < 40 ? 'negative' : 'neutral',
                },
                {
                  icon: '↕️',
                  label: 'Easy→Expert gap:',
                  value: `${hardestSuccessGap}% drop — ${Number(hardestSuccessGap) > 30 ? 'expert challenges may need better scaffolding' : 'reasonable difficulty curve'}`,
                  signal: Number(hardestSuccessGap) > 30 ? 'negative' : 'positive',
                },
              ]}
            />
          }
        >
          <ThemedBarChart
            data={successRateData}
            options={{
              scales: {
                y: {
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
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard
          title="Participation by Difficulty"
          subtitle="Total participants per tier — reveals which difficulty level drives the most engagement and where to focus content investment"
          nerdPanel={
            isNerdMode && (
              <NerdPanel
                inline
                info={{
                  title: 'Participation by Difficulty',
                  endpoint: '/api/analytics/challenges/top',
                  params: { limit: 50 },
                  description:
                    'Participant counts by difficulty — groupings are assigned client-side from top-challenges data.',
                  sql: `SELECT c.id, c.title, c.difficulty, c.points,
  COUNT(uc.id) AS completion_count,
  COUNT(DISTINCT uc.userId) AS unique_participants
FROM "Challenge" c
LEFT JOIN "UserChallenge" uc ON uc.challengeId=c.id AND uc.completed=true
WHERE c.isActive = true
GROUP BY c.id, c.title, c.difficulty, c.points
ORDER BY completion_count DESC LIMIT $1`,
                  sqlParams: [50],
                  cacheHeader: 'public, max-age=300, stale-while-revalidate=3600',
                }}
                responseTime={nerdStats.topChallenges?.responseTime}
                rowCount={nerdStats.topChallenges?.rowCount}
              />
            )
          }
          footer={
            <InsightStrip
              items={[
                {
                  icon: '👥',
                  label: 'Most participants:',
                  value: `${dominantDiff} tier — create more ${dominantDiff.toLowerCase()} challenges to meet demand`,
                  signal: 'info',
                },
                {
                  icon: '💡',
                  label: 'Tip:',
                  value:
                    'Low participation in Hard/Expert tiers may mean prerequisites are unclear — add skill badges',
                  signal: 'neutral',
                },
              ]}
            />
          }
        >
          <ThemedBarChart data={participationData} />
        </ChartCard>

        <ChartCard
          title="Success Rate Trends"
          subtitle="How each tier's success rate has changed week-over-week — improving lines confirm that challenge adjustments are working"
          nerdPanel={
            isNerdMode && (
              <NerdPanel
                inline
                info={{
                  title: 'Success Rate Trends',
                  endpoint: '/api/analytics/performance/completion-rate',
                  params: {},
                  description:
                    'NOTE: Trend lines are simulated. Real trend data requires a time-bucketed difficulty query.',
                  sql: `SELECT c.difficulty,
  COUNT(uc.id) FILTER (WHERE uc.completed=true) AS completions,
  COUNT(uc.id) AS total_joined,
  ROUND(COUNT(uc.id) FILTER (WHERE uc.completed=true)::numeric
    / NULLIF(COUNT(uc.id),0)*100, 1) AS completion_rate_pct
FROM "Challenge" c
LEFT JOIN "UserChallenge" uc ON uc.challengeId=c.id
GROUP BY c.difficulty
ORDER BY completion_rate_pct DESC`,
                  sqlParams: [],
                  cacheHeader: 'public, max-age=300, stale-while-revalidate=3600',
                }}
                responseTime={nerdStats.completionRate?.responseTime}
                rowCount={nerdStats.completionRate?.rowCount}
              />
            )
          }
          footer={
            <InsightStrip
              items={[
                {
                  icon: '📈',
                  label: 'Easy trend:',
                  value: `${easySuccessRate.toFixed(0)}% avg — consistently highest, use as baseline`,
                  signal: 'positive',
                },
                {
                  icon: '🔴',
                  label: 'Hard trend:',
                  value: `${hardSuccessRate.toFixed(0)}% avg — watch for stagnation below 50%`,
                  signal: hardSuccessRate < 50 ? 'negative' : 'neutral',
                },
                {
                  icon: '💡',
                  label: 'Tip:',
                  value:
                    'Add step-by-step guidance to Expert challenges where success rates are below 30%',
                  signal: 'info',
                },
              ]}
            />
          }
        >
          <ThemedLineChart
            data={difficultyTrendData}
            options={{
              scales: {
                y: {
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
      </div>
    </div>
  );
};

export default DifficultyAnalysis;
