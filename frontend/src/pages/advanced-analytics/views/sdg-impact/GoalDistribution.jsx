// @author Nishitha Thatha Anil
import React from 'react';
import { useTheme } from '../../../../context/ThemeContext';
import { analyticsAPI } from '../../../../services/api';
import { SDG_COLORS, SDG_NAMES } from '../../../../utils/constants';
import StatCard from '../../../../components/advanced-analytics/cards/StatCard';
import ChartCard from '../../../../components/advanced-analytics/cards/ChartCard';
import ThemedDoughnutChart from '../../../../components/advanced-analytics/charts/ThemedDoughnutChart';
import ThemedBarChart from '../../../../components/advanced-analytics/charts/ThemedBarChart';
import ThemedTreemapChart from '../../../../components/advanced-analytics/charts/ThemedTreemapChart';
import LoadingState from '../../../../components/advanced-analytics/common/LoadingState';
import ErrorState from '../../../../components/advanced-analytics/common/ErrorState';
import EmptyState from '../../../../components/advanced-analytics/common/EmptyState';
import NerdPanel from '../../../../components/common/NerdPanel';
import useNerdStats from '../../../../hooks/useNerdStats';
import InsightStrip from '../../../../components/advanced-analytics/common/InsightStrip';
import ViewHeader from '../../../../components/advanced-analytics/common/ViewHeader';
import SectionCard from '../../../../components/advanced-analytics/common/SectionCard';
import { useAnalyticsView } from '../../../../hooks/useAnalyticsView';

/**
 * Goal Distribution View
 * Distribution of activities across SDGs
 */
const GoalDistribution = () => {
  const { colors, isDark } = useTheme();
  const { isNerdMode } = useNerdStats();

  const {
    loading,
    error,
    data: distributionData,
    nerdStats,
    refetch,
  } = useAnalyticsView(async () => {
    const t0 = Date.now();
    const [sdgDistribution, sdgImpact] = await Promise.all([
      analyticsAPI.getSDGDistribution(),
      analyticsAPI.getSDGImpactOverTime(),
    ]);
    const elapsed = Date.now() - t0;
    return {
      data: {
        distribution: sdgDistribution.data,
        impact: sdgImpact.data,
      },
      nerdStats: {
        distribution: { responseTime: elapsed, rowCount: (sdgDistribution.data || []).length },
        timeline: { responseTime: elapsed, rowCount: (sdgImpact.data || []).length },
      },
    };
  });

  if (loading) return <LoadingState message="Loading SDG distribution..." />;
  if (error) return <ErrorState error={error} onRetry={refetch} />;
  if (!distributionData)
    return (
      <EmptyState
        title="No Distribution Data"
        message="SDG distribution data is not available at this time."
      />
    );

  const { distribution: rawDist } = distributionData;

  // Normalise API response (sdgNumber/name/completionCount) to the shape this component uses
  const totalCount = rawDist?.reduce((s, r) => s + (Number(r.completionCount) || 0), 0) || 0;
  const distribution =
    rawDist?.map((r) => ({
      ...r,
      goal_number: r.sdgNumber,
      goal_name: r.name,
      count: Number(r.completionCount) || 0,
      percentage: totalCount > 0 ? ((Number(r.completionCount) || 0) / totalCount) * 100 : 0,
    })) || [];

  // Doughnut chart for SDG distribution
  const distributionDoughnutData = {
    labels:
      distribution?.map(
        (item) => `SDG ${item.sdgNumber}: ${SDG_NAMES[item.sdgNumber] || item.name || ''}`,
      ) || [],
    datasets: [
      {
        data: distribution?.map((item) => item.percentage) || [],
        backgroundColor: distribution?.map((item) => SDG_COLORS[item.sdgNumber] || '#3b82f6'),
      },
    ],
  };

  // Bar chart for absolute counts
  const distributionBarData = {
    labels:
      distribution?.map(
        (item) => `SDG ${item.sdgNumber}: ${SDG_NAMES[item.sdgNumber] || item.name || ''}`,
      ) || [],
    datasets: [
      {
        label: 'Contributions',
        data: distribution?.map((item) => item.count) || [],
        backgroundColor: distribution?.map((item) => SDG_COLORS[item.sdgNumber] || '#3b82f6'),
      },
    ],
  };

  // Treemap data for hierarchical view
  const treemapData =
    distribution?.map((item) => ({
      name: `SDG ${item.sdgNumber}: ${item.name}`,
      value: item.count || 0,
    })) || [];

  // Calculate statistics with safe validation
  const totalContributions = distribution?.reduce((sum, item) => sum + (item.count || 0), 0) || 0;
  const mostPopular = distribution && distribution.length > 0 ? distribution[0] : null;
  const leastPopular =
    distribution && distribution.length > 0 ? distribution[distribution.length - 1] : null;
  const avgPerSDG =
    totalContributions > 0 && !isNaN(totalContributions) ? Math.floor(totalContributions / 17) : 0;

  // Insight values
  const top3Share = distribution?.slice(0, 3).reduce((s, d) => s + (d.count || 0), 0) || 0;
  const top3Pct = totalContributions > 0 ? Math.round((top3Share / totalContributions) * 100) : 0;
  const zeroSDGs = distribution?.filter((d) => (d.count || 0) === 0).length || 0;
  const concentration =
    top3Pct > 60
      ? 'High — top 3 SDGs dominate activity'
      : top3Pct > 40
        ? 'Moderate — reasonably balanced'
        : 'Low — well distributed';

  return (
    <div className="space-y-6">
      <ViewHeader
        title="Goal Distribution"
        subtitle="Distribution of contributions and activities across all 17 SDGs"
      />

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          label="Total Contributions"
          value={totalContributions.toLocaleString()}
          icon="✨"
          description="Across all SDGs"
        />
        <StatCard
          label="Most Active SDG"
          value={
            mostPopular
              ? `SDG ${mostPopular.sdgNumber}: ${SDG_NAMES[mostPopular.sdgNumber] || ''}`
              : 'N/A'
          }
          icon="🏆"
          description={
            mostPopular &&
            typeof mostPopular.percentage === 'number' &&
            isFinite(mostPopular.percentage)
              ? `${mostPopular.percentage.toFixed(1)}% of total`
              : 'No data'
          }
        />
        <StatCard
          label="Least Active SDG"
          value={
            leastPopular
              ? `SDG ${leastPopular.sdgNumber}: ${SDG_NAMES[leastPopular.sdgNumber] || ''}`
              : 'N/A'
          }
          icon="📊"
          description={
            leastPopular &&
            typeof leastPopular.percentage === 'number' &&
            isFinite(leastPopular.percentage)
              ? `${leastPopular.percentage.toFixed(1)}% of total`
              : 'No data'
          }
        />
        <StatCard
          label="Average per SDG"
          value={avgPerSDG.toLocaleString()}
          icon="📈"
          description="Mean contributions"
        />
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard
          title="SDG Distribution (%)"
          subtitle="Proportional share of contributions per SDG — an even spread means balanced platform impact across global goals"
          nerdPanel={
            isNerdMode && (
              <NerdPanel
                inline
                info={{
                  title: 'SDG Distribution (%)',
                  endpoint: '/api/analytics/sdgs/distribution',
                  params: {},
                  description:
                    'Completion share per SDG — percentage of all platform completions per goal.',
                  sql: `SELECT s.id, s.sdgNumber, s.name, s.color,
  COUNT(DISTINCT uc.id) AS completion_count,
  SUM(uc.quantity) AS total_impact,
  ROUND(COUNT(DISTINCT uc.id)::numeric
    / NULLIF(SUM(COUNT(DISTINCT uc.id)) OVER (), 0)*100, 1) AS percentage
FROM "SDG" s
LEFT JOIN "ChallengeSdgMapping" m ON m.sdgId=s.id AND m.is_primary=true
LEFT JOIN "UserChallenge" uc ON uc.challengeId=m.challengeId AND uc.completed=true
GROUP BY s.id, s.sdgNumber, s.name, s.color
ORDER BY completion_count DESC`,
                  sqlParams: [],
                }}
                responseTime={nerdStats.distribution?.responseTime}
                rowCount={nerdStats.distribution?.rowCount}
                cacheHeader="public, max-age=600, stale-while-revalidate=7200"
              />
            )
          }
          footer={
            <InsightStrip
              items={[
                {
                  icon: '🏆',
                  label: 'Dominant SDG:',
                  value: `SDG ${mostPopular?.sdgNumber} at ${typeof mostPopular?.percentage === 'number' ? mostPopular.percentage.toFixed(1) : 0}%`,
                  signal: 'info',
                },
                {
                  icon: '⚖️',
                  label: 'Concentration:',
                  value: concentration,
                  signal: top3Pct > 60 ? 'neutral' : 'positive',
                },
                {
                  icon: '💡',
                  label: 'Tip:',
                  value: `Launch challenges for SDG ${leastPopular?.sdgNumber} to improve balance`,
                  signal: 'info',
                },
              ]}
            />
          }
        >
          <ThemedDoughnutChart
            data={distributionDoughnutData}
            options={{
              plugins: {
                legend: { position: 'right', labels: { boxWidth: 12, font: { size: 10 } } },
                tooltip: {
                  callbacks: {
                    label: (ctx) => `${ctx.label || ''}: ${(ctx.parsed || 0).toFixed(1)}%`,
                  },
                },
              },
            }}
          />
        </ChartCard>

        <ChartCard
          title="Contributions by SDG"
          subtitle="Absolute volume per goal — complements the % view by showing where the most real-world action is happening"
          nerdPanel={
            isNerdMode && (
              <NerdPanel
                inline
                info={{
                  title: 'Contributions by SDG',
                  endpoint: '/api/analytics/sdgs/distribution',
                  params: {},
                  description:
                    'Completion share per SDG — percentage of all platform completions per goal.',
                  sql: `SELECT s.id, s.sdgNumber, s.name, s.color,
  COUNT(DISTINCT uc.id) AS completion_count,
  SUM(uc.quantity) AS total_impact,
  ROUND(COUNT(DISTINCT uc.id)::numeric
    / NULLIF(SUM(COUNT(DISTINCT uc.id)) OVER (), 0)*100, 1) AS percentage
FROM "SDG" s
LEFT JOIN "ChallengeSdgMapping" m ON m.sdgId=s.id AND m.is_primary=true
LEFT JOIN "UserChallenge" uc ON uc.challengeId=m.challengeId AND uc.completed=true
GROUP BY s.id, s.sdgNumber, s.name, s.color
ORDER BY completion_count DESC`,
                  sqlParams: [],
                }}
                responseTime={nerdStats.distribution?.responseTime}
                rowCount={nerdStats.distribution?.rowCount}
                cacheHeader="public, max-age=600, stale-while-revalidate=7200"
              />
            )
          }
          footer={
            <InsightStrip
              items={[
                {
                  icon: '📊',
                  label: 'Avg per SDG:',
                  value: `${avgPerSDG.toLocaleString()} contributions`,
                  signal: 'info',
                },
                {
                  icon: '📉',
                  label: 'Below average:',
                  value: `${distribution?.filter((d) => (d.count || 0) < avgPerSDG).length || 0} SDGs — target these for new challenges`,
                  signal: 'neutral',
                },
                ...(zeroSDGs > 0
                  ? [
                      {
                        icon: '⚠️',
                        label: 'Zero activity:',
                        value: `${zeroSDGs} SDG${zeroSDGs !== 1 ? 's' : ''} need dedicated challenges`,
                        signal: 'negative',
                      },
                    ]
                  : []),
              ]}
            />
          }
        >
          <ThemedBarChart
            data={distributionBarData}
            options={{ indexAxis: 'y', scales: { x: { beginAtZero: true } } }}
          />
        </ChartCard>
      </div>

      {/* Charts Row 2 */}
      <ChartCard
        title="SDG Hierarchy (Treemap)"
        subtitle="Size of each block reflects contribution volume — instantly shows which goals dominate and which are under-resourced"
        nerdPanel={
          isNerdMode && (
            <NerdPanel
              inline
              info={{
                title: 'SDG Hierarchy (Treemap)',
                endpoint: '/api/analytics/sdg/impact-timeline',
                params: {},
                description:
                  'Monthly impact per SDG — grouped by month and SDG for timeline/treemap visualisation.',
                sql: `SELECT DATE_TRUNC('month', uc.completedAt) AS month,
  s.sdgNumber, s.name, s.color,
  COUNT(uc.id) AS completions,
  SUM(uc.quantity) AS total_impact
FROM "UserChallenge" uc
JOIN "ChallengeSdgMapping" m ON m.challengeId=uc.challengeId AND m.is_primary=true
JOIN "SDG" s ON s.id=m.sdgId
WHERE uc.completed = true
GROUP BY month, s.sdgNumber, s.name, s.color
ORDER BY month ASC`,
                sqlParams: [],
              }}
              responseTime={nerdStats.timeline?.responseTime}
              rowCount={nerdStats.timeline?.rowCount}
              cacheHeader="public, max-age=600, stale-while-revalidate=7200"
            />
          )
        }
        footer={
          <InsightStrip
            items={[
              {
                icon: '🔲',
                label: 'Largest block:',
                value: `SDG ${mostPopular?.sdgNumber} (${SDG_NAMES[mostPopular?.sdgNumber] || ''}) — ${(mostPopular?.count || 0).toLocaleString()} contributions`,
                signal: 'positive',
              },
              {
                icon: '💡',
                label: 'Insight:',
                value: 'Small blocks are growth opportunities — consider cross-SDG challenges',
                signal: 'info',
              },
            ]}
          />
        }
      >
        <ThemedTreemapChart data={treemapData} />
      </ChartCard>

      {/* Distribution Table */}
      <SectionCard title="Detailed Distribution">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className={`border-b ${isDark ? 'border-slate-700' : 'border-gray-200'}`}>
                <th className={`text-left py-3 px-4 ${colors.textPrimary}`}>SDG</th>
                <th className={`text-left py-3 px-4 ${colors.textPrimary}`}>Goal Name</th>
                <th className={`text-right py-3 px-4 ${colors.textPrimary}`}>Contributions</th>
                <th className={`text-right py-3 px-4 ${colors.textPrimary}`}>Percentage</th>
              </tr>
            </thead>
            <tbody>
              {distribution && distribution.length > 0 ? (
                distribution.map((item) => (
                  <tr
                    key={item.sdgNumber}
                    className={`border-b ${isDark ? 'border-slate-700/50' : 'border-gray-100'} hover:${isDark ? 'bg-slate-700/30' : 'bg-gray-50'}`}
                  >
                    <td className={`py-3 px-4 font-semibold ${colors.textPrimary}`}>
                      {item.sdgNumber || '?'}
                    </td>
                    <td className={`py-3 px-4 ${colors.textSecondary}`}>
                      {item.name ? String(item.name) : `SDG ${item.sdgNumber || ''}`}
                    </td>
                    <td className={`py-3 px-4 text-right ${colors.textPrimary}`}>
                      {(item.count || 0).toLocaleString()}
                    </td>
                    <td className={`py-3 px-4 text-right ${colors.textPrimary}`}>
                      {typeof item.percentage === 'number' && isFinite(item.percentage)
                        ? `${item.percentage.toFixed(1)}%`
                        : '0.0%'}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className={`py-8 text-center ${colors.textMuted}`}>
                    No distribution data available
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </SectionCard>
    </div>
  );
};

export default GoalDistribution;
