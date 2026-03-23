// @author Nishitha Thatha Anil
import React from 'react';
import { useTheme } from '../../../../context/ThemeContext';
import { analyticsAPI } from '../../../../services/api';
import { SDG_COLORS, SDG_NAMES } from '../../../../utils/constants';
import StatCard from '../../../../components/advanced-analytics/cards/StatCard';
import ChartCard from '../../../../components/advanced-analytics/cards/ChartCard';
import ThemedBarChart from '../../../../components/advanced-analytics/charts/ThemedBarChart';
import ThemedRadarChart from '../../../../components/advanced-analytics/charts/ThemedRadarChart';
import LoadingState from '../../../../components/advanced-analytics/common/LoadingState';
import ErrorState from '../../../../components/advanced-analytics/common/ErrorState';
import EmptyState from '../../../../components/advanced-analytics/common/EmptyState';
import NerdPanel from '../../../../components/common/NerdPanel';
import useNerdStats from '../../../../hooks/useNerdStats';
import InsightStrip from '../../../../components/advanced-analytics/common/InsightStrip';
import ViewHeader from '../../../../components/advanced-analytics/common/ViewHeader';
import SectionCard from '../../../../components/advanced-analytics/common/SectionCard';
import { accent, accentAlpha } from '../../../../utils/chartColors';
import { useAnalyticsView } from '../../../../hooks/useAnalyticsView';
import { NERD_SQL } from '../../../../utils/nerdSql';

/**
 * SDG Summary View
 * Overview of SDG coverage and top goals
 */
const SDGSummary = () => {
  const { colors, isDark } = useTheme();
  const { isNerdMode } = useNerdStats();

  const {
    loading,
    error,
    data: sdgData,
    nerdStats,
    refetch,
  } = useAnalyticsView(async () => {
    const t0 = Date.now();
    const [sdgSummary, topSDGs] = await Promise.all([
      analyticsAPI.getSDGSummary(),
      analyticsAPI.getTopSDGs(17),
    ]);
    const elapsed = Date.now() - t0;
    return {
      data: {
        summary: sdgSummary.data,
        topSDGs: topSDGs.data,
      },
      nerdStats: {
        summary: { responseTime: elapsed, rowCount: (sdgSummary.data || []).length },
        topSdgs: { responseTime: elapsed, rowCount: (topSDGs.data || []).length },
      },
    };
  });

  if (loading) return <LoadingState message="Loading SDG summary..." />;
  if (error) return <ErrorState error={error} onRetry={refetch} />;
  if (!sdgData)
    return (
      <EmptyState title="No SDG Data" message="SDG summary data is not available at this time." />
    );

  const { summary, topSDGs } = sdgData;

  // Top SDGs bar chart
  const topSDGsChartData = {
    labels:
      topSDGs?.map(
        (item) => `SDG ${item.sdgNumber}: ${SDG_NAMES[item.sdgNumber] || item.name || ''}`,
      ) || [],
    datasets: [
      {
        label: 'Total Contributions',
        data: topSDGs?.map((item) => item.totalContributions) || [],
        backgroundColor: topSDGs?.map((item) => SDG_COLORS[item.sdgNumber] || '#3b82f6') || [],
      },
    ],
  };

  // SDG coverage radar chart (all 17 SDGs)
  const sdgCoverageData = {
    labels: Array.from({ length: 17 }, (_, i) => `SDG ${i + 1}`),
    datasets: [
      {
        label: 'Contributions',
        data: Array.from({ length: 17 }, (_, i) => {
          const sdg = topSDGs?.find((item) => item.sdgNumber === i + 1);
          return sdg?.totalContributions || 0;
        }),
        backgroundColor: accentAlpha(isDark, 0.2),
        borderColor: accent(isDark),
        pointBackgroundColor: accent(isDark),
        pointBorderColor: '#fff',
        pointHoverBackgroundColor: '#fff',
        pointHoverBorderColor: accent(isDark),
      },
    ],
  };

  // Calculate coverage statistics with safe validation
  const totalSDGs = 17;
  const coveredSDGs = topSDGs?.filter((sdg) => (sdg.totalContributions || 0) > 0).length || 0;
  const coveragePercentage =
    totalSDGs > 0 && !isNaN(coveredSDGs) ? ((coveredSDGs / totalSDGs) * 100).toFixed(1) : '0.0';

  // Insight values
  const uncoveredSDGs = 17 - coveredSDGs;
  const top3Contributions =
    topSDGs?.slice(0, 3).reduce((s, g) => s + (g.totalContributions || 0), 0) || 0;
  const top3Pct =
    summary?.totalContributions > 0
      ? Math.round((top3Contributions / summary.totalContributions) * 100)
      : 0;
  const bottomSDG =
    topSDGs && topSDGs.length > 0
      ? [...topSDGs].sort((a, b) => (a.totalContributions || 0) - (b.totalContributions || 0))[0]
      : null;

  return (
    <div className="space-y-6">
      <ViewHeader
        title="SDG Summary"
        subtitle="Overview of Sustainable Development Goals coverage and impact"
      />

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          label="SDG Coverage"
          value={`${coveredSDGs}/17`}
          icon="🎯"
          description={`${coveragePercentage}% coverage`}
        />
        <StatCard
          label="Top SDG"
          value={
            topSDGs?.[0]?.sdgNumber
              ? `SDG ${topSDGs[0].sdgNumber}: ${SDG_NAMES[topSDGs[0].sdgNumber] || ''}`
              : 'N/A'
          }
          icon="🏆"
          description={
            topSDGs?.[0]?.name ? String(topSDGs[0].name).substring(0, 30) : 'No data available'
          }
        />
        <StatCard
          label="Total Contributions"
          value={summary?.totalContributions || 0}
          icon="✨"
          description="Across all SDGs"
        />
        <StatCard
          label="Active Challenges"
          value={summary?.totalChallenges || 0}
          icon="📊"
          description="SDG-related challenges"
        />
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard
          title="Top 10 SDGs by Contributions"
          subtitle="Which SDGs are driving the most platform activity — use this to celebrate leading goals and address lagging ones"
          nerdPanel={
            isNerdMode && (
              <NerdPanel
                inline
                info={{
                  title: 'Top 10 SDGs by Contributions',
                  description: 'Top 10 SDGs by total completion count, ordered descending.',
                  ...NERD_SQL.topSdgs,
                }}
                responseTime={nerdStats.topSdgs?.responseTime}
                rowCount={nerdStats.topSdgs?.rowCount}
              />
            )
          }
          footer={
            <InsightStrip
              items={[
                {
                  icon: '🏆',
                  label: 'Leading SDG:',
                  value: `SDG ${topSDGs?.[0]?.sdgNumber} — ${(topSDGs?.[0]?.totalContributions || 0).toLocaleString()} contributions`,
                  signal: 'positive',
                },
                {
                  icon: '📊',
                  label: 'Top 3 goals:',
                  value: `account for ${top3Pct}% of all contributions`,
                  signal: top3Pct > 60 ? 'neutral' : 'positive',
                },
                {
                  icon: '💡',
                  label: 'Tip:',
                  value: 'Feature lower-ranked SDGs in campaign banners to diversify impact',
                  signal: 'info',
                },
              ]}
            />
          }
        >
          <ThemedBarChart
            data={topSDGsChartData}
            options={{
              indexAxis: 'y',
              scales: { x: { beginAtZero: true } },
            }}
          />
        </ChartCard>

        <ChartCard
          title="SDG Coverage Radar (All 17 Goals)"
          subtitle="Visualises balance across all 17 goals — a fuller shape means more evenly distributed impact"
          nerdPanel={
            isNerdMode && (
              <NerdPanel
                inline
                info={{
                  title: 'SDG Coverage Radar (All 17 Goals)',
                  endpoint: '/api/analytics/sdgs',
                  params: {},
                  description:
                    'Full SDG list with challenge and completion counts — radar shows proportional coverage across all 17 goals.',
                  sql: `SELECT s.id, s.sdgNumber, s.name, s.color,
  COUNT(DISTINCT c.id) AS challenge_count,
  COUNT(DISTINCT uc.id) AS completion_count,
  SUM(uc.quantity) AS total_impact
FROM "SDG" s
LEFT JOIN "ChallengeSdgMapping" m ON m.sdgId=s.id
LEFT JOIN "Challenge" c ON c.id=m.challengeId AND c.isActive=true
LEFT JOIN "UserChallenge" uc ON uc.challengeId=c.id AND uc.completed=true
GROUP BY s.id, s.sdgNumber, s.name, s.color
ORDER BY s.sdgNumber ASC`,
                  sqlParams: [],
                }}
                responseTime={nerdStats.summary?.responseTime}
                rowCount={nerdStats.summary?.rowCount}
                cacheHeader="public, max-age=600, stale-while-revalidate=7200"
              />
            )
          }
          footer={
            <InsightStrip
              items={[
                {
                  icon: '🎯',
                  label: 'Coverage:',
                  value: `${coveredSDGs} of 17 SDGs have contributions (${coveragePercentage}%)`,
                  signal: Number(coveragePercentage) >= 80 ? 'positive' : 'neutral',
                },
                {
                  icon: '⚠️',
                  label: 'Gaps:',
                  value: `${uncoveredSDGs} SDG${uncoveredSDGs !== 1 ? 's' : ''} have zero activity — create targeted challenges`,
                  signal: uncoveredSDGs > 0 ? 'negative' : 'positive',
                },
                ...(bottomSDG
                  ? [
                      {
                        icon: '📉',
                        label: 'Weakest:',
                        value: `SDG ${bottomSDG.sdgNumber} (${SDG_NAMES[bottomSDG.sdgNumber] || ''}) — ${bottomSDG.totalContributions || 0} contributions`,
                        signal: 'negative',
                      },
                    ]
                  : []),
              ]}
            />
          }
        >
          <ThemedRadarChart data={sdgCoverageData} />
        </ChartCard>
      </div>

      {/* SDG Grid */}
      <SectionCard title="All 17 SDGs">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
          {topSDGs && topSDGs.length > 0 ? (
            topSDGs.map((sdg) => (
              <div
                key={sdg.sdgNumber}
                className={`p-4 rounded-lg text-center ${colors.inlineCard} hover:scale-105 transition-transform border-t-4`}
                style={{ borderColor: SDG_COLORS[sdg.sdgNumber] || '#ccc' }}
              >
                <div className={`text-2xl font-bold ${colors.textPrimary} mb-1`}>
                  {sdg.sdgNumber || '?'}
                </div>
                <div className={`text-xs ${colors.textSecondary} mb-2`}>
                  {sdg.name ? String(sdg.name).substring(0, 20) : `SDG ${sdg.sdgNumber || ''}`}
                </div>
                <div className={`text-sm font-semibold ${colors.textPrimary}`}>
                  {(sdg.totalContributions || 0).toLocaleString()}
                </div>
                <div className={`text-xs ${colors.textMuted}`}>contributions</div>
              </div>
            ))
          ) : (
            <div className={`col-span-full text-center py-8 ${colors.textMuted}`}>
              No SDG data available
            </div>
          )}
        </div>
      </SectionCard>
    </div>
  );
};

export default SDGSummary;
