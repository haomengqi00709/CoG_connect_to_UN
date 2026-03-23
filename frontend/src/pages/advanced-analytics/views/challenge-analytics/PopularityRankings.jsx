// @author Nishitha Thatha Anil
import React from 'react';
import { useTheme } from '../../../../context/ThemeContext';
import { analyticsAPI } from '../../../../services/api';
import StatCard from '../../../../components/advanced-analytics/cards/StatCard';
import ChartCard from '../../../../components/advanced-analytics/cards/ChartCard';
import ThemedBarChart from '../../../../components/advanced-analytics/charts/ThemedBarChart';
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
import { accent } from '../../../../utils/chartColors';

const PopularityRankings = () => {
  const { isDark } = useTheme();
  const { isNerdMode } = useNerdStats();

  const {
    loading,
    error,
    data: popularityData,
    nerdStats,
    refetch: fetchPopularityData,
  } = useAnalyticsView(async () => {
    const t0 = Date.now();
    const [topChallenges, completionsTimeline] = await Promise.all([
      analyticsAPI.getTopChallenges(),
      analyticsAPI.getCompletionsTimeline(),
    ]);
    const elapsed = Date.now() - t0;

    return {
      data: {
        topChallenges: topChallenges.data,
        timeline: completionsTimeline.data,
      },
      nerdStats: {
        topChallenges: { responseTime: elapsed, rowCount: (topChallenges.data || []).length },
        timeline: { responseTime: elapsed, rowCount: (completionsTimeline.data || []).length },
      },
    };
  });

  if (loading) return <LoadingState message="Loading popularity rankings..." />;
  if (error) return <ErrorState error={error} onRetry={fetchPopularityData} />;
  if (!popularityData)
    return (
      <EmptyState
        title="No Popularity Data"
        message="Challenge popularity data is not available at this time."
      />
    );

  const { topChallenges } = popularityData;

  // Top challenges bar chart
  // getTopChallenges returns {title, completion_count, sdg_number, ...}
  const topChallengesChartData = {
    labels:
      topChallenges
        ?.slice(0, 10)
        .map((item) => item.title?.substring(0, 20) || `Challenge ${item.id}`) || [],
    datasets: [
      {
        label: 'Completions',
        data: topChallenges?.slice(0, 10).map((item) => item.completionCount || 0) || [],
        backgroundColor: accent(isDark),
      },
    ],
  };

  // Popularity trend — use real completion counts as a static bar (no random data)
  const popularityTrendData = {
    labels:
      topChallenges?.slice(0, 3).map((c) => c.title?.substring(0, 15) || `Challenge ${c.id}`) || [],
    datasets: [
      {
        label: 'Completions',
        data: topChallenges?.slice(0, 3).map((c) => c.completionCount || 0) || [],
        backgroundColor: isDark
          ? ['rgba(167,139,250,0.8)', 'rgba(236,72,153,0.8)', 'rgba(20,184,166,0.8)']
          : ['rgba(59,130,246,0.8)', 'rgba(16,185,129,0.8)', 'rgba(245,158,11,0.8)'],
        borderRadius: 6,
      },
    ],
  };

  // Table columns
  const columns = [
    { key: 'rank', label: 'Rank', width: '10%' },
    { key: 'challenge_name', label: 'Challenge Name', width: '50%' },
    { key: 'completionCount', label: 'Completions', width: '20%' },
    { key: 'sdg', label: 'SDG', width: '20%' },
  ];

  // Table data
  const tableData =
    topChallenges?.map((item, idx) => ({
      rank: idx + 1,
      challenge_name: item.title || `Challenge ${item.id}`,
      completionCount: item.completionCount || 0,
      sdg: item.sdgNumber ? `SDG ${item.sdgNumber}` : '—',
    })) || [];

  // Insight computed values
  const totalCompletions = topChallenges?.reduce((s, c) => s + (c.completionCount || 0), 0) || 0;
  const avgCompletions = topChallenges?.length
    ? Math.floor(totalCompletions / topChallenges.length)
    : 0;
  const top3Total =
    topChallenges?.slice(0, 3).reduce((s, c) => s + (c.completionCount || 0), 0) || 0;
  const top3Pct = totalCompletions > 0 ? Math.round((top3Total / totalCompletions) * 100) : 0;
  const belowAvg =
    topChallenges?.filter((c) => (c.completionCount || 0) < avgCompletions).length || 0;

  return (
    <div className="space-y-6">
      <ViewHeader
        title="Popularity Rankings"
        subtitle="Most popular challenges by participant count and engagement"
      />

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          label="Most Popular"
          value={topChallenges?.[0]?.title?.substring(0, 20) || 'N/A'}
          icon="🏆"
          description={`${topChallenges?.[0]?.completionCount || 0} completions`}
        />
        <StatCard
          label="Total Challenges"
          value={topChallenges?.length || 0}
          icon="📊"
          description="Active challenges"
        />
        <StatCard
          label="Avg Completions"
          value={
            Math.floor(
              topChallenges?.reduce((sum, c) => sum + (c.completionCount || 0), 0) /
                (topChallenges?.length || 1),
            ) || 0
          }
          icon="👥"
          description="Per challenge"
        />
        <StatCard
          label="Top Completion Rate"
          value={`${topChallenges?.[0]?.completionRate?.toFixed(1) || 0}%`}
          icon="✅"
          description={topChallenges?.[0]?.title?.substring(0, 15) || 'N/A'}
        />
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard
          title="Top 10 Challenges by Participants"
          subtitle="The most-completed challenges on the platform — study what they share in common to replicate their success in new challenge design"
          nerdPanel={
            isNerdMode && (
              <NerdPanel
                inline
                info={{
                  title: 'Top 10 Challenges by Participants',
                  endpoint: '/api/analytics/challenges/top',
                  params: { limit: 10 },
                  description: 'Top challenges ranked by unique participant count.',
                  sql: `SELECT c.id, c.title, c.difficulty, c.points,
  COUNT(uc.id) AS completion_count,
  COUNT(DISTINCT uc.userId) AS unique_participants,
  AVG(uc.quantity) AS avg_quantity
FROM "Challenge" c
LEFT JOIN "UserChallenge" uc ON uc.challengeId=c.id AND uc.completed=true
WHERE c.isActive = true
GROUP BY c.id, c.title, c.difficulty, c.points
ORDER BY unique_participants DESC LIMIT $1`,
                  sqlParams: [10],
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
                  icon: '🏆',
                  label: 'Leader:',
                  value: `${topChallenges?.[0]?.title?.substring(0, 30) || 'N/A'} — ${(topChallenges?.[0]?.completionCount || 0).toLocaleString()} completions`,
                  signal: 'positive',
                },
                {
                  icon: '📊',
                  label: 'Top 3 share:',
                  value: `${top3Pct}% of all completions — ${top3Pct > 50 ? 'high concentration, diversify challenge portfolio' : 'well distributed'}`,
                  signal: top3Pct > 50 ? 'neutral' : 'positive',
                },
                {
                  icon: '💡',
                  label: 'Tip:',
                  value: 'Feature top challenges in onboarding flows to give new users early wins',
                  signal: 'info',
                },
              ]}
            />
          }
        >
          <ThemedBarChart
            data={topChallengesChartData}
            options={{
              indexAxis: 'y',
              scales: {
                x: {
                  beginAtZero: true,
                },
              },
            }}
          />
        </ChartCard>

        <ChartCard
          title="Popularity Trend (Top 3)"
          subtitle="Completion counts for the 3 most popular challenges — compare their relative strength to identify which is the platform's anchor challenge"
          nerdPanel={
            isNerdMode && (
              <NerdPanel
                inline
                info={{
                  title: 'Popularity Trend (Top 3)',
                  endpoint: '/api/analytics/timeline/completions',
                  params: {},
                  description: 'Completion timeline used as popularity trend proxy.',
                  sql: `SELECT DATE_TRUNC($1, completed_at) AS time_period,
  COUNT(*) AS completion_count
FROM "UserChallenge"
WHERE completed = true
GROUP BY time_period ORDER BY time_period ASC LIMIT $2`,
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
                  icon: '📈',
                  label: 'Avg completions:',
                  value: `${avgCompletions.toLocaleString()} per challenge across the platform`,
                  signal: 'info',
                },
                {
                  icon: '📉',
                  label: 'Below average:',
                  value: `${belowAvg} challenge${belowAvg !== 1 ? 's' : ''} — promote them or refresh their content`,
                  signal: belowAvg > 0 ? 'neutral' : 'positive',
                },
                {
                  icon: '💡',
                  label: 'Tip:',
                  value:
                    'A challenge with high starts but low completions needs better in-progress support, not more promotion',
                  signal: 'info',
                },
              ]}
            />
          }
        >
          <ThemedLineChart data={popularityTrendData} />
        </ChartCard>
      </div>

      {/* Challenge Rankings Table */}
      <ChartCard
        title="Complete Rankings"
        subtitle="Full leaderboard of all challenges by completion count — use this to spot long-tail challenges that could benefit from a re-launch or spotlight"
        height="auto"
        nerdPanel={
          isNerdMode && (
            <NerdPanel
              inline
              info={{
                title: 'Complete Rankings',
                endpoint: '/api/analytics/challenges/top',
                params: { limit: 10 },
                description: 'Full challenge leaderboard ordered by unique participants.',
                sql: `SELECT c.id, c.title, c.difficulty, c.points,
  COUNT(uc.id) AS completion_count,
  COUNT(DISTINCT uc.userId) AS unique_participants,
  AVG(uc.quantity) AS avg_quantity
FROM "Challenge" c
LEFT JOIN "UserChallenge" uc ON uc.challengeId=c.id AND uc.completed=true
WHERE c.isActive = true
GROUP BY c.id, c.title, c.difficulty, c.points
ORDER BY unique_participants DESC LIMIT $1`,
                sqlParams: [10],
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
                icon: '📋',
                label: 'Total challenges:',
                value: (topChallenges?.length || 0).toLocaleString(),
                signal: 'info',
              },
              {
                icon: '✨',
                label: 'Total completions:',
                value: totalCompletions.toLocaleString(),
                signal: 'positive',
              },
              {
                icon: '💡',
                label: 'Tip:',
                value:
                  'Sort by SDG column to find which goals have the strongest challenge content supporting them',
                signal: 'info',
              },
            ]}
          />
        }
      >
        <DataTable columns={columns} data={tableData} emptyMessage="No challenge data available" />
      </ChartCard>
    </div>
  );
};

export default PopularityRankings;
