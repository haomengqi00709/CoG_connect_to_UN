// @author Nishitha Thatha Anil
import React from 'react';
import { useTheme } from '../../../../context/ThemeContext';
import { analyticsAPI } from '../../../../services/api';
import { SDG_NAMES } from '../../../../utils/constants';
import StatCard from '../../../../components/advanced-analytics/cards/StatCard';
import ChartCard from '../../../../components/advanced-analytics/cards/ChartCard';
import ThemedSankeyChart from '../../../../components/advanced-analytics/charts/ThemedSankeyChart';
import ThemedHeatmapChart from '../../../../components/advanced-analytics/charts/ThemedHeatmapChart';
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
 * Interconnections View
 * SDG relationships and co-occurrence patterns
 */
const Interconnections = () => {
  const { colors, isDark } = useTheme();
  const { isNerdMode } = useNerdStats();

  const {
    loading,
    error,
    data: interconnectionData,
    nerdStats,
    refetch,
  } = useAnalyticsView(async () => {
    const t0 = Date.now();
    const [coOccurrence, sdgSummary] = await Promise.all([
      analyticsAPI.getSDGCoOccurrence(),
      analyticsAPI.getSDGSummary(),
    ]);
    const elapsed = Date.now() - t0;
    return {
      data: {
        coOccurrence: coOccurrence.data,
        sdgSummary: sdgSummary.data,
      },
      nerdStats: {
        coOccurrence: { responseTime: elapsed, rowCount: (coOccurrence.data || []).length },
        summary: { responseTime: elapsed, rowCount: (sdgSummary.data || []).length },
      },
    };
  });

  if (loading) return <LoadingState message="Loading SDG interconnections..." />;
  if (error) return <ErrorState error={error} onRetry={refetch} />;
  if (!interconnectionData)
    return (
      <EmptyState
        title="No Interconnection Data"
        message="SDG interconnection data is not available at this time."
      />
    );

  const { coOccurrence } = interconnectionData;

  // Prepare Sankey diagram data for SDG flows
  const sankeyData =
    coOccurrence && coOccurrence.length > 0
      ? coOccurrence.slice(0, 20).map((item) => ({
          from: `SDG ${item.sdg1Number}: ${SDG_NAMES[item.sdg1Number] || ''}`,
          to: `SDG ${item.sdg2Number}: ${SDG_NAMES[item.sdg2Number] || ''}`,
          weight: item.coOccurrenceCount || 0,
        }))
      : [];

  // Prepare heatmap data (17x17 matrix)
  const heatmapData = [];
  const sdgNumbers = Array.from({ length: 17 }, (_, i) => i + 1);

  // Create matrix data
  for (let y = 0; y < 17; y++) {
    for (let x = 0; x < 17; x++) {
      if (x !== y) {
        const relation = coOccurrence?.find(
          (item) =>
            (item.sdg1Number === sdgNumbers[x] && item.sdg2Number === sdgNumbers[y]) ||
            (item.sdg1Number === sdgNumbers[y] && item.sdg2Number === sdgNumbers[x]),
        );
        heatmapData.push({
          x: x,
          y: y,
          value: relation?.coOccurrenceCount || 0,
        });
      } else {
        // Diagonal (self-connection) - set to 0 or null
        heatmapData.push({
          x: x,
          y: y,
          value: 0,
        });
      }
    }
  }

  // Calculate statistics
  const totalConnections = coOccurrence?.length || 0;
  const strongestConnection = coOccurrence && coOccurrence.length > 0 ? coOccurrence[0] : null;
  const avgConnectionStrength =
    coOccurrence && coOccurrence.length > 0
      ? coOccurrence.reduce((sum, item) => sum + (item.coOccurrenceCount || 0), 0) /
        coOccurrence.length
      : 0;

  // Most connected SDGs
  const sdgConnectionCounts = {};
  coOccurrence?.forEach((item) => {
    sdgConnectionCounts[item.sdg1Number] = (sdgConnectionCounts[item.sdg1Number] || 0) + 1;
    sdgConnectionCounts[item.sdg2Number] = (sdgConnectionCounts[item.sdg2Number] || 0) + 1;
  });

  const mostConnectedSDG = Object.entries(sdgConnectionCounts).sort((a, b) => b[1] - a[1])[0];

  const top3Pairs = coOccurrence?.slice(0, 3) || [];
  const isolated = 17 - Object.keys(sdgConnectionCounts).length;

  return (
    <div className="space-y-6">
      <ViewHeader
        title="SDG Interconnections"
        subtitle="Relationships and co-occurrence patterns between Sustainable Development Goals"
      />

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          label="Total Connections"
          value={totalConnections.toLocaleString()}
          icon="🔗"
          description="SDG relationships"
        />
        <StatCard
          label="Strongest Link"
          value={
            strongestConnection
              ? `SDG ${strongestConnection.sdg1Number} ↔ SDG ${strongestConnection.sdg2Number}`
              : 'N/A'
          }
          icon="💪"
          description={
            strongestConnection
              ? `${strongestConnection.coOccurrenceCount || 0} co-occurrences`
              : 'No data'
          }
        />
        <StatCard
          label="Most Connected"
          value={
            mostConnectedSDG
              ? `SDG ${mostConnectedSDG[0]}: ${SDG_NAMES[parseInt(mostConnectedSDG[0])] || ''}`
              : 'N/A'
          }
          icon="🌐"
          description={mostConnectedSDG ? `${mostConnectedSDG[1]} connections` : 'No data'}
        />
        <StatCard
          label="Avg Link Strength"
          value={avgConnectionStrength > 0 ? Math.round(avgConnectionStrength) : 0}
          icon="📊"
          description="Co-occurrences per link"
        />
      </div>

      {/* Sankey */}
      {sankeyData.length > 0 ? (
        <ChartCard
          title="SDG Relationship Flow (Top 20 Connections)"
          subtitle="How SDG activity flows between goals — thick bands show the strongest synergies to leverage in multi-goal challenges"
          nerdPanel={
            isNerdMode && (
              <NerdPanel
                inline
                info={{
                  title: 'SDG Relationship Flow (Top 20 Connections)',
                  endpoint: '/api/analytics/sdg/co-occurrence',
                  params: {},
                  description:
                    'Pair-wise SDG co-occurrence — counts users who completed challenges mapping to both SDGs.',
                  sql: `SELECT s1.sdgNumber AS source_sdg, s2.sdgNumber AS target_sdg,
  COUNT(DISTINCT uc.userId) AS co_occurrence_count
FROM "UserChallenge" uc
JOIN "ChallengeSdgMapping" m1 ON m1.challengeId=uc.challengeId
JOIN "ChallengeSdgMapping" m2 ON m2.challengeId=uc.challengeId AND m2.sdgId > m1.sdgId
JOIN "SDG" s1 ON s1.id=m1.sdgId
JOIN "SDG" s2 ON s2.id=m2.sdgId
WHERE uc.completed = true
GROUP BY s1.sdgNumber, s2.sdgNumber
ORDER BY co_occurrence_count DESC LIMIT $1`,
                  sqlParams: [20],
                }}
                responseTime={nerdStats.coOccurrence?.responseTime}
                rowCount={nerdStats.coOccurrence?.rowCount}
                cacheHeader="public, max-age=600, stale-while-revalidate=7200"
              />
            )
          }
          footer={
            <InsightStrip
              items={[
                {
                  icon: '💪',
                  label: 'Strongest pair:',
                  value: strongestConnection
                    ? `SDG ${strongestConnection.sdg1Number} & SDG ${strongestConnection.sdg2Number} — ${strongestConnection.coOccurrenceCount} co-occurrences`
                    : 'N/A',
                  signal: 'positive',
                },
                {
                  icon: '🌐',
                  label: 'Most connected SDG:',
                  value: mostConnectedSDG
                    ? `SDG ${mostConnectedSDG[0]} (${SDG_NAMES[parseInt(mostConnectedSDG[0])] || ''}) — ${mostConnectedSDG[1]} links`
                    : 'N/A',
                  signal: 'info',
                },
                {
                  icon: '💡',
                  label: 'Tip:',
                  value:
                    'Design challenges that span the top 3 linked pairs for maximum cross-SDG impact',
                  signal: 'info',
                },
              ]}
            />
          }
        >
          <ThemedSankeyChart data={sankeyData} title="" options={{ chart: { height: 600 } }} />
        </ChartCard>
      ) : (
        <EmptyState
          title="No Flow Data"
          message="Not enough connection data to display the flow diagram."
        />
      )}

      {/* Heatmap */}
      {heatmapData.length > 0 ? (
        <ChartCard
          title="SDG Co-occurrence Heatmap (17×17 Matrix)"
          subtitle="Every SDG pair's co-occurrence strength — bright cells reveal natural synergies to build compound challenges around"
          nerdPanel={
            isNerdMode && (
              <NerdPanel
                inline
                info={{
                  title: 'SDG Co-occurrence Heatmap (17×17 Matrix)',
                  endpoint: '/api/analytics/sdgs',
                  params: {},
                  description:
                    'All 17 SDGs with challenge counts and completion totals — used to build the 17×17 heatmap matrix.',
                  sql: `SELECT s.id, s.sdgNumber, s.name, s.description, s.color,
  COUNT(DISTINCT c.id) AS challenge_count,
  COUNT(DISTINCT uc.id) AS completion_count,
  SUM(uc.quantity) AS total_impact
FROM "SDG" s
LEFT JOIN "ChallengeSdgMapping" m ON m.sdgId=s.id
LEFT JOIN "Challenge" c ON c.id=m.challengeId AND c.isActive=true
LEFT JOIN "UserChallenge" uc ON uc.challengeId=c.id AND uc.completed=true
GROUP BY s.id, s.sdgNumber, s.name, s.description, s.color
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
                  icon: '🔥',
                  label: 'Top 3 pairs:',
                  value: top3Pairs.map((p) => `SDG ${p.sdg1Number}↔${p.sdg2Number}`).join(', '),
                  signal: 'positive',
                },
                {
                  icon: '❄️',
                  label: 'Isolated SDGs:',
                  value:
                    isolated > 0
                      ? `${isolated} SDG${isolated !== 1 ? 's' : ''} appear in no co-occurring challenges — add cross-goal content`
                      : 'All SDGs connected',
                  signal: isolated > 0 ? 'negative' : 'positive',
                },
                {
                  icon: '📊',
                  label: 'Avg strength:',
                  value: `${Math.round(avgConnectionStrength)} co-occurrences per pair`,
                  signal: 'info',
                },
              ]}
            />
          }
        >
          <ThemedHeatmapChart
            data={heatmapData}
            title=""
            xLabels={sdgNumbers.map((n) => `SDG ${n}: ${SDG_NAMES[n]}`)}
            yLabels={sdgNumbers.map((n) => `SDG ${n}: ${SDG_NAMES[n]}`)}
            options={{
              scales: {
                x: { ticks: { font: { size: 10 } } },
                y: { ticks: { font: { size: 10 } } },
              },
            }}
          />
        </ChartCard>
      ) : (
        <EmptyState
          title="No Heatmap Data"
          message="Not enough connection data to display the heatmap."
        />
      )}

      {/* Connection Details Table */}
      <SectionCard title="Top SDG Connections">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className={`border-b ${isDark ? 'border-slate-700' : 'border-gray-200'}`}>
                <th className={`text-left py-3 px-4 ${colors.textPrimary}`}>SDG Pair</th>
                <th className={`text-left py-3 px-4 ${colors.textPrimary}`}>Goal Names</th>
                <th className={`text-right py-3 px-4 ${colors.textPrimary}`}>Co-occurrences</th>
                <th className={`text-right py-3 px-4 ${colors.textPrimary}`}>Percentage</th>
              </tr>
            </thead>
            <tbody>
              {coOccurrence && coOccurrence.length > 0 ? (
                coOccurrence.slice(0, 20).map((item) => (
                  <tr
                    key={`${item.sdg1Number}-${item.sdg2Number}`}
                    className={`border-b ${isDark ? 'border-slate-700/50' : 'border-gray-100'} hover:${isDark ? 'bg-slate-700/30' : 'bg-gray-50'}`}
                  >
                    <td className={`py-3 px-4 font-semibold ${colors.textPrimary}`}>
                      SDG {item.sdg1Number}: {SDG_NAMES[item.sdg1Number] || ''} ↔ SDG{' '}
                      {item.sdg2Number}: {SDG_NAMES[item.sdg2Number] || ''}
                    </td>
                    <td className={`py-3 px-4 text-sm ${colors.textSecondary}`}>
                      {item.sdg1Name && item.sdg2Name
                        ? `${String(item.sdg1Name).substring(0, 25)}... ↔ ${String(item.sdg2Name).substring(0, 25)}...`
                        : 'N/A'}
                    </td>
                    <td className={`py-3 px-4 text-right ${colors.textPrimary}`}>
                      {(item.coOccurrenceCount || 0).toLocaleString()}
                    </td>
                    <td className={`py-3 px-4 text-right ${colors.textPrimary}`}>
                      {typeof item.coOccurrencePercentage === 'number' &&
                      isFinite(item.coOccurrencePercentage)
                        ? `${item.coOccurrencePercentage.toFixed(1)}%`
                        : '0.0%'}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className={`py-8 text-center ${colors.textMuted}`}>
                    No connection data available
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </SectionCard>

      {/* Info Box */}
      <SectionCard>
        <div className="flex items-start space-x-4">
          <div className="text-3xl">💡</div>
          <div>
            <h4 className={`font-semibold ${colors.textPrimary} mb-2`}>
              Understanding SDG Interconnections
            </h4>
            <p className={`text-sm ${colors.textSecondary} mb-3`}>
              SDG interconnections show how often different Sustainable Development Goals appear
              together in challenges and initiatives. Strong connections indicate synergies where
              progress on one goal supports progress on another.
            </p>
            <ul className={`text-sm ${colors.textSecondary} space-y-1 list-disc list-inside`}>
              <li>The Sankey diagram shows the flow of relationships between SDGs</li>
              <li>The heatmap reveals the strength of all possible SDG pairs</li>
              <li>Darker colors indicate stronger co-occurrence patterns</li>
              <li>Use these insights to design multi-goal initiatives</li>
            </ul>
          </div>
        </div>
      </SectionCard>
    </div>
  );
};

export default Interconnections;
