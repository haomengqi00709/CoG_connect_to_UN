// @author Nishitha Thatha Anil
import React from 'react';
import { useTheme } from '../../../../context/ThemeContext';
import { analyticsAPI } from '../../../../services/api';
import { SDG_NAMES } from '../../../../utils/constants';
import { accent, secondary, danger } from '../../../../utils/chartColors';
import StatCard from '../../../../components/advanced-analytics/cards/StatCard';
import ChartCard from '../../../../components/advanced-analytics/cards/ChartCard';
import ThemedBarChart from '../../../../components/advanced-analytics/charts/ThemedBarChart';
import DataTable from '../../../../components/advanced-analytics/tables/DataTable';
import LoadingState from '../../../../components/advanced-analytics/common/LoadingState';
import ErrorState from '../../../../components/advanced-analytics/common/ErrorState';
import EmptyState from '../../../../components/advanced-analytics/common/EmptyState';
import ViewHeader from '../../../../components/advanced-analytics/common/ViewHeader';
import NerdPanel from '../../../../components/common/NerdPanel';
import useNerdStats from '../../../../hooks/useNerdStats';
import { useAnalyticsView } from '../../../../hooks/useAnalyticsView';

/**
 * Cross-Dimensional Analytics View
 * User–Challenge–SDG affinity matrix and success correlations
 */
const CrossDimensional = () => {
  const { isDark } = useTheme();
  const { isNerdMode } = useNerdStats();

  const { loading, error, data, nerdStats, refetch } = useAnalyticsView(async () => {
    const t0 = Date.now();
    const [affinityRes, correlationsRes] = await Promise.all([
      analyticsAPI.getAffinityMatrix(),
      analyticsAPI.getSuccessCorrelations(),
    ]);
    const elapsed = Date.now() - t0;
    // getSuccessCorrelations returns a single object {posts_vs_completion, likes_vs_completion, ...}
    // Convert to [{factor, correlation}] array for uniform handling
    const rawCorr = correlationsRes.data || {};
    const corrArray = Array.isArray(rawCorr)
      ? rawCorr
      : Object.entries(rawCorr)
          .filter(([k]) => k !== 'users_analyzed')
          .map(([key, value]) => ({
            factor: key.replace(/_vs_/g, ' vs ').replace(/_/g, ' '),
            correlation: parseFloat(value) || 0,
          }));

    return {
      data: {
        affinity: affinityRes.data || [],
        correlations: corrArray,
      },
      nerdStats: {
        affinity: { responseTime: elapsed, rowCount: (affinityRes.data || []).length },
        correlations: { responseTime: elapsed, rowCount: (correlationsRes.data || []).length },
      },
    };
  });

  if (loading) return <LoadingState message="Loading cross-dimensional analytics..." />;
  if (error) return <ErrorState error={error} onRetry={refetch} />;
  if (!data || (!data.affinity.length && !data.correlations.length))
    return (
      <EmptyState
        title="No Cross-Dimensional Data"
        message="Cross-dimensional data is not available yet."
        icon="🔗"
      />
    );

  const { affinity, correlations } = data;

  // Normalise to arrays regardless of what the API returned
  const affinityArr = Array.isArray(affinity) ? affinity : [];
  const correlationsArr = Array.isArray(correlations) ? correlations : [];

  // SDG affinity — top SDGs by user engagement
  const sdgAffinityMap = {};
  affinityArr.forEach((row) => {
    const sdgNum = row.sdgNumber || row.sdgId || '';
    const sdg = `SDG ${sdgNum}: ${SDG_NAMES[sdgNum] || ''}`;
    sdgAffinityMap[sdg] = (sdgAffinityMap[sdg] || 0) + (row.affinityScore || row.score || 1);
  });
  const top10SDGs = Object.entries(sdgAffinityMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10);

  const affinityBarData = top10SDGs.length
    ? {
        labels: top10SDGs.map(([k]) => k),
        datasets: [
          {
            label: 'Affinity Score',
            data: top10SDGs.map(([, v]) => parseFloat(v).toFixed(2)),
            backgroundColor: accent(isDark),
            borderRadius: 6,
          },
        ],
      }
    : null;

  // Success correlations
  const topCorrelations = [...correlationsArr]
    .sort((a, b) => Math.abs(b.correlation || 0) - Math.abs(a.correlation || 0))
    .slice(0, 8);

  const correlationBarData = topCorrelations.length
    ? {
        labels: topCorrelations.map((c) => c.factor || c.variable || '—'),
        datasets: [
          {
            label: 'Correlation Coefficient',
            data: topCorrelations.map((c) => parseFloat(c.correlation || 0).toFixed(3)),
            backgroundColor: topCorrelations.map((c) =>
              (c.correlation || 0) > 0 ? secondary(isDark) : danger(isDark),
            ),
            borderRadius: 6,
          },
        ],
      }
    : null;

  // Affinity table
  const affinityColumns = [
    { key: 'sdg', label: 'SDG', width: '25%' },
    { key: 'sdgName', label: 'Goal Name', width: '35%' },
    { key: 'affinityScore', label: 'Affinity Score', width: '20%' },
    { key: 'completions', label: 'Completions', width: '20%' },
  ];

  const top8Affinity = [...affinityArr]
    .sort((a, b) => (b.affinityScore || b.score || 0) - (a.affinityScore || a.score || 0))
    .slice(0, 8)
    .map((row) => ({
      sdg: `SDG ${row.sdgNumber || ''}: ${SDG_NAMES[row.sdgNumber] || row.sdgName || ''}`,
      sdgName: row.sdgName || '—',
      affinityScore: parseFloat(row.affinityScore || row.score || 0).toFixed(2),
      completions: row.totalCompletions || row.completions || 0,
    }));

  // Correlations table
  const corrColumns = [
    { key: 'factor', label: 'Success Factor', width: '35%' },
    { key: 'correlation', label: 'Correlation', width: '20%' },
    { key: 'strength', label: 'Strength', width: '20%' },
    { key: 'direction', label: 'Direction', width: '25%' },
  ];

  const corrTableData = topCorrelations.map((c) => {
    const corr = parseFloat(c.correlation || 0);
    const absCorr = Math.abs(corr);
    return {
      factor: c.factor || c.variable || '—',
      correlation: corr.toFixed(3),
      strength: absCorr >= 0.7 ? 'Strong' : absCorr >= 0.4 ? 'Moderate' : 'Weak',
      direction: corr > 0 ? '📈 Positive' : '📉 Negative',
    };
  });

  return (
    <div className="space-y-6">
      <ViewHeader
        title="Cross-Dimensional Analytics"
        subtitle="User–Challenge–SDG affinity matrix and success factor correlations"
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          icon="🔗"
          label="SDG Affinities"
          value={Object.keys(sdgAffinityMap).length}
          description="SDGs with affinity data"
          color="blue"
        />
        <StatCard
          icon="📊"
          label="Success Factors"
          value={correlationsArr.length}
          description="Correlations analyzed"
          color="green"
        />
        <StatCard
          icon="🏆"
          label="Top SDG"
          value={top10SDGs[0]?.[0] || '—'}
          description="Highest affinity"
          color="purple"
        />
        <StatCard
          icon="✅"
          label="Strong Correlations"
          value={correlationsArr.filter((c) => Math.abs(c.correlation || 0) >= 0.7).length}
          description="|r| ≥ 0.7"
          color="orange"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {affinityBarData && (
          <ChartCard
            title="SDG User Affinity Scores"
            subtitle="Top 10 SDGs by user affinity"
            nerdPanel={
              isNerdMode && (
                <NerdPanel
                  inline
                  info={{
                    title: 'SDG User Affinity Scores',
                    endpoint: '/api/analytics/cross/affinity-matrix',
                    params: {},
                    description:
                      'Completion counts grouped by SDG × difficulty — reveals which user segments engage with which goals.',
                    sql: `SELECT s.sdgNumber, s.name, c.difficulty,
  COUNT(DISTINCT uc.userId) AS unique_users,
  COUNT(uc.id) AS completions,
  AVG(uc.quantity) AS avg_impact
FROM "SDG" s
JOIN "ChallengeSdgMapping" m ON m.sdgId=s.id AND m.is_primary=true
JOIN "Challenge" c ON c.id=m.challengeId
JOIN "UserChallenge" uc ON uc.challengeId=c.id AND uc.completed=true
GROUP BY s.sdgNumber, s.name, c.difficulty
ORDER BY completions DESC`,
                    sqlParams: [],
                  }}
                  responseTime={nerdStats.affinity?.responseTime}
                  rowCount={nerdStats.affinity?.rowCount}
                  cacheHeader="public, max-age=300, stale-while-revalidate=3600"
                />
              )
            }
          >
            <ThemedBarChart
              data={affinityBarData}
              options={{ plugins: { legend: { display: false } } }}
            />
          </ChartCard>
        )}

        {correlationBarData && (
          <ChartCard
            title="Success Factor Correlations"
            subtitle="Positive = green, Negative = red"
            nerdPanel={
              isNerdMode && (
                <NerdPanel
                  inline
                  info={{
                    title: 'Success Factor Correlations',
                    endpoint: '/api/analytics/cross/success-correlations',
                    params: {},
                    description:
                      'Success rate (completions/attempts) grouped by difficulty × SDG — identifies high-converting combinations.',
                    sql: `SELECT c.difficulty, s.sdgNumber, s.name,
  COUNT(uc.id) AS total_attempts,
  COUNT(uc.id) FILTER (WHERE uc.completed=true) AS completions,
  ROUND(COUNT(uc.id) FILTER (WHERE uc.completed=true)::numeric
    / NULLIF(COUNT(uc.id),0)*100, 1) AS success_rate
FROM "Challenge" c
JOIN "ChallengeSdgMapping" m ON m.challengeId=c.id AND m.is_primary=true
JOIN "SDG" s ON s.id=m.sdgId
JOIN "UserChallenge" uc ON uc.challengeId=c.id
GROUP BY c.difficulty, s.sdgNumber, s.name
ORDER BY success_rate DESC`,
                    sqlParams: [],
                  }}
                  responseTime={nerdStats.correlations?.responseTime}
                  rowCount={nerdStats.correlations?.rowCount}
                  cacheHeader="public, max-age=300, stale-while-revalidate=3600"
                />
              )
            }
          >
            <ThemedBarChart
              data={correlationBarData}
              options={{ plugins: { legend: { display: false } } }}
            />
          </ChartCard>
        )}
      </div>

      {top8Affinity.length > 0 && (
        <ChartCard
          title="SDG Affinity Matrix"
          height="auto"
          nerdPanel={
            isNerdMode && (
              <NerdPanel
                inline
                info={{
                  title: 'SDG Affinity Matrix',
                  endpoint: '/api/analytics/cross/affinity-matrix',
                  params: {},
                  description:
                    'Completion counts grouped by SDG × difficulty — reveals which user segments engage with which goals.',
                  sql: `SELECT s.sdgNumber, s.name, c.difficulty,
  COUNT(DISTINCT uc.userId) AS unique_users,
  COUNT(uc.id) AS completions,
  AVG(uc.quantity) AS avg_impact
FROM "SDG" s
JOIN "ChallengeSdgMapping" m ON m.sdgId=s.id AND m.is_primary=true
JOIN "Challenge" c ON c.id=m.challengeId
JOIN "UserChallenge" uc ON uc.challengeId=c.id AND uc.completed=true
GROUP BY s.sdgNumber, s.name, c.difficulty
ORDER BY completions DESC`,
                  sqlParams: [],
                }}
                responseTime={nerdStats.affinity?.responseTime}
                rowCount={nerdStats.affinity?.rowCount}
                cacheHeader="public, max-age=300, stale-while-revalidate=3600"
              />
            )
          }
        >
          <DataTable
            columns={affinityColumns}
            data={top8Affinity}
            emptyMessage="No affinity data"
          />
        </ChartCard>
      )}

      {corrTableData.length > 0 && (
        <ChartCard
          title="Success Factor Correlation Details"
          height="auto"
          nerdPanel={
            isNerdMode && (
              <NerdPanel
                inline
                info={{
                  title: 'Success Factor Correlation Details',
                  endpoint: '/api/analytics/cross/success-correlations',
                  params: {},
                  description:
                    'Success rate (completions/attempts) grouped by difficulty × SDG — identifies high-converting combinations.',
                  sql: `SELECT c.difficulty, s.sdgNumber, s.name,
  COUNT(uc.id) AS total_attempts,
  COUNT(uc.id) FILTER (WHERE uc.completed=true) AS completions,
  ROUND(COUNT(uc.id) FILTER (WHERE uc.completed=true)::numeric
    / NULLIF(COUNT(uc.id),0)*100, 1) AS success_rate
FROM "Challenge" c
JOIN "ChallengeSdgMapping" m ON m.challengeId=c.id AND m.is_primary=true
JOIN "SDG" s ON s.id=m.sdgId
JOIN "UserChallenge" uc ON uc.challengeId=c.id
GROUP BY c.difficulty, s.sdgNumber, s.name
ORDER BY success_rate DESC`,
                  sqlParams: [],
                }}
                responseTime={nerdStats.correlations?.responseTime}
                rowCount={nerdStats.correlations?.rowCount}
                cacheHeader="public, max-age=300, stale-while-revalidate=3600"
              />
            )
          }
        >
          <DataTable
            columns={corrColumns}
            data={corrTableData}
            emptyMessage="No correlation data"
          />
        </ChartCard>
      )}
    </div>
  );
};

export default CrossDimensional;
