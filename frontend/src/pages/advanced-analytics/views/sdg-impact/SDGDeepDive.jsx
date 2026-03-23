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
import SectionCard from '../../../../components/advanced-analytics/common/SectionCard';
import NerdPanel from '../../../../components/common/NerdPanel';
import useNerdStats from '../../../../hooks/useNerdStats';
import { useAnalyticsView } from '../../../../hooks/useAnalyticsView';
import { getSeriesColors } from '../../../../utils/chartColors';
import { SDG_COLORS, SDG_NAMES } from '../../../../utils/constants';

/**
 * SDG Deep Dive View
 * Progress dashboard, coverage gaps, and demographic breakdown across all 17 goals.
 */
const SDGDeepDive = () => {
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
    const [progressRes, gapsRes, ageGroupRes] = await Promise.all([
      analyticsAPI.getSDGProgressDashboard(),
      analyticsAPI.getSDGCoverageGaps(),
      analyticsAPI.getSDGCoverageByAgeGroup(),
    ]);
    const elapsed = Date.now() - t0;
    return {
      data: {
        progress: Array.isArray(progressRes.data) ? progressRes.data : [],
        gaps: Array.isArray(gapsRes.data) ? gapsRes.data : [],
        ageGroups: Array.isArray(ageGroupRes.data) ? ageGroupRes.data : [],
      },
      nerdStats: {
        progress: { responseTime: elapsed, rowCount: (progressRes.data || []).length },
        gaps: { responseTime: elapsed, rowCount: (gapsRes.data || []).length },
        ageGroups: { responseTime: elapsed, rowCount: (ageGroupRes.data || []).length },
      },
    };
  });

  if (loading) return <LoadingState message="Loading SDG deep dive data..." />;
  if (error) return <ErrorState error={error} onRetry={fetchData} />;
  if (!data || (data.progress.length === 0 && data.gaps.length === 0))
    return (
      <EmptyState
        title="No SDG Data"
        message="SDG deep dive data is not available yet."
        icon="🌍"
      />
    );

  const { progress, gaps, ageGroups } = data;
  const palette = getSeriesColors(isDark);

  // Aggregate stats
  const totalSDGsCovered = progress.filter(
    (s) => (parseInt(s.totalContributions) || parseInt(s.completionCount) || 0) > 0,
  ).length;
  const totalContributions = progress.reduce(
    (s, g) => s + (parseInt(g.totalContributions) || parseInt(g.completionCount) || 0),
    0,
  );
  const totalGaps = gaps.length;
  const topSDG =
    progress.length > 0
      ? [...progress].sort(
          (a, b) => (parseInt(b.totalContributions) || 0) - (parseInt(a.totalContributions) || 0),
        )[0]
      : null;

  // SDG progress bar chart
  const progressBarData = {
    labels: progress.map((g) => `SDG ${g.sdgNumber || g.id}`),
    datasets: [
      {
        label: 'Contributions',
        data: progress.map(
          (g) => parseInt(g.totalContributions) || parseInt(g.completionCount) || 0,
        ),
        backgroundColor: progress.map(
          (g, i) => SDG_COLORS?.[g.sdgNumber] || palette[i % palette.length],
        ),
        borderRadius: 4,
      },
    ],
  };

  // Age group doughnut
  const ageGroupMap = {};
  ageGroups.forEach((row) => {
    const group = row.ageGroup || row.age_group || 'Unknown';
    ageGroupMap[group] =
      (ageGroupMap[group] || 0) + (parseInt(row.count) || parseInt(row.contributions) || 1);
  });
  const ageLabels = Object.keys(ageGroupMap);
  const ageValues = Object.values(ageGroupMap);

  const ageGroupDoughnutData = {
    labels: ageLabels.length > 0 ? ageLabels : ['No Age Data'],
    datasets: [
      {
        data: ageValues.length > 0 ? ageValues : [1],
        backgroundColor: palette.slice(0, Math.max(ageLabels.length, 1)),
        borderWidth: 2,
      },
    ],
  };

  // Coverage gaps table
  const gapColumns = [
    { key: 'sdgNumber', label: 'SDG #', width: '10%' },
    { key: 'name', label: 'Goal Name', width: '40%' },
    { key: 'challengeCount', label: 'Challenges', width: '20%' },
    { key: 'completionCount', label: 'Completions', width: '20%' },
    { key: 'status', label: 'Status', width: '10%' },
  ];

  const gapRows = gaps.map((g) => ({
    sdgNumber: g.sdgNumber || g.id || '—',
    name: g.name || SDG_NAMES?.[g.sdgNumber] || `SDG ${g.sdgNumber}`,
    challengeCount: parseInt(g.challengeCount) || 0,
    completionCount: parseInt(g.completionCount) || parseInt(g.totalContributions) || 0,
    status: (parseInt(g.challengeCount) || 0) === 0 ? '🔴 No challenges' : '🟡 Low activity',
  }));

  return (
    <div className="space-y-6">
      <ViewHeader
        title="SDG Deep Dive"
        subtitle="Progress dashboard, coverage gaps, and demographic breakdown"
      />

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          icon="🌍"
          label="SDGs with Activity"
          value={`${totalSDGsCovered}/17`}
          description={`${((totalSDGsCovered / 17) * 100).toFixed(0)}% coverage`}
          color="green"
        />
        <StatCard
          icon="✨"
          label="Total Contributions"
          value={totalContributions.toLocaleString()}
          description="Across all SDGs"
          color="blue"
        />
        <StatCard
          icon="⚠️"
          label="Coverage Gaps"
          value={totalGaps}
          description="SDGs with low/no activity"
          color="red"
        />
        <StatCard
          icon="🏆"
          label="Leading SDG"
          value={topSDG ? `SDG ${topSDG.sdgNumber || topSDG.id}` : 'N/A'}
          description={
            topSDG
              ? `${(parseInt(topSDG.totalContributions) || 0).toLocaleString()} contributions`
              : 'No data'
          }
          color="purple"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* SDG Progress Bar Chart */}
        <ChartCard
          title="SDG Progress Dashboard"
          subtitle="Contribution counts per SDG — a longer bar means more platform activity toward that goal"
          nerdPanel={
            isNerdMode && (
              <NerdPanel
                inline
                info={{
                  title: 'SDG Progress Dashboard',
                  endpoint: '/api/analytics/sdg/progress-dashboard',
                  params: {},
                  description: 'Contribution totals per SDG from completions and impact points.',
                  sql: `SELECT s.sdgNumber, s.name, s.color,
  COUNT(DISTINCT uc.id) AS total_contributions
FROM "SDG" s
LEFT JOIN "ChallengeSdgMapping" m ON m.sdgId = s.id
LEFT JOIN "UserChallenge" uc ON uc.challengeId = m.challengeId AND uc.completed = true
GROUP BY s.sdgNumber, s.name, s.color
ORDER BY s.sdgNumber ASC`,
                  sqlParams: [],
                }}
                responseTime={nerdStats.progress?.responseTime}
                rowCount={nerdStats.progress?.rowCount}
              />
            )
          }
          footer={
            <InsightStrip
              items={[
                {
                  icon: '🎯',
                  label: 'Active SDGs:',
                  value: `${totalSDGsCovered} of 17 goals have contributions`,
                  signal: totalSDGsCovered >= 14 ? 'positive' : 'neutral',
                },
                {
                  icon: '💡',
                  label: 'Tip:',
                  value: 'Feature underperforming SDGs in campaign banners to diversify impact',
                  signal: 'info',
                },
              ]}
            />
          }
        >
          <ThemedBarChart
            data={progressBarData}
            options={{
              indexAxis: 'y',
              scales: { x: { beginAtZero: true } },
              plugins: { legend: { display: false } },
            }}
          />
        </ChartCard>

        {/* Age group doughnut */}
        <ChartCard
          title="SDG Engagement by Age Group"
          subtitle="Which age demographics are most active in contributing to SDG challenges"
          nerdPanel={
            isNerdMode && (
              <NerdPanel
                inline
                info={{
                  title: 'SDG Coverage by Age Group',
                  endpoint: '/api/analytics/sdg/age-group-coverage',
                  params: {},
                  description: 'SDG challenge completions broken down by participant age group.',
                  sql: `SELECT
  CASE
    WHEN EXTRACT(YEAR FROM AGE(u."dateOfBirth")) < 18 THEN 'Under 18'
    WHEN EXTRACT(YEAR FROM AGE(u."dateOfBirth")) BETWEEN 18 AND 24 THEN '18-24'
    WHEN EXTRACT(YEAR FROM AGE(u."dateOfBirth")) BETWEEN 25 AND 34 THEN '25-34'
    WHEN EXTRACT(YEAR FROM AGE(u."dateOfBirth")) BETWEEN 35 AND 44 THEN '35-44'
    ELSE '45+'
  END AS age_group,
  COUNT(uc.id) AS contributions
FROM "User" u
JOIN "UserChallenge" uc ON uc.userId = u.id AND uc.completed = true
GROUP BY age_group
ORDER BY contributions DESC`,
                  sqlParams: [],
                }}
                responseTime={nerdStats.ageGroups?.responseTime}
                rowCount={nerdStats.ageGroups?.rowCount}
              />
            )
          }
          footer={
            <InsightStrip
              items={[
                {
                  icon: '👥',
                  label: 'Age segments:',
                  value: `${ageLabels.length} groups tracked`,
                  signal: 'neutral',
                },
                {
                  icon: '💡',
                  label: 'Insight:',
                  value: 'Tailor challenge content to resonate with your largest age demographic',
                  signal: 'info',
                },
              ]}
            />
          }
        >
          <ThemedDoughnutChart data={ageGroupDoughnutData} />
        </ChartCard>
      </div>

      {/* Coverage gaps table */}
      {gapRows.length > 0 && (
        <ChartCard
          title="SDG Coverage Gaps"
          subtitle="Goals with zero or low challenge availability — these represent the biggest opportunities for new content"
          height="auto"
          nerdPanel={
            isNerdMode && (
              <NerdPanel
                inline
                info={{
                  title: 'SDG Coverage Gaps',
                  endpoint: '/api/analytics/sdg/coverage-gaps',
                  params: {},
                  description: 'SDGs with no challenges or minimal completion activity.',
                  sql: `SELECT s.sdgNumber, s.name,
  COUNT(DISTINCT c.id) AS challenge_count,
  COUNT(DISTINCT uc.id) AS completion_count
FROM "SDG" s
LEFT JOIN "ChallengeSdgMapping" m ON m.sdgId = s.id
LEFT JOIN "Challenge" c ON c.id = m.challengeId AND c.isActive = true
LEFT JOIN "UserChallenge" uc ON uc.challengeId = c.id AND uc.completed = true
GROUP BY s.sdgNumber, s.name
HAVING COUNT(DISTINCT c.id) = 0 OR COUNT(DISTINCT uc.id) < 5
ORDER BY completion_count ASC`,
                  sqlParams: [],
                }}
                responseTime={nerdStats.gaps?.responseTime}
                rowCount={nerdStats.gaps?.rowCount}
              />
            )
          }
        >
          <DataTable
            columns={gapColumns}
            data={gapRows}
            emptyMessage="No coverage gaps detected — all 17 SDGs have activity"
          />
        </ChartCard>
      )}
    </div>
  );
};

export default SDGDeepDive;
