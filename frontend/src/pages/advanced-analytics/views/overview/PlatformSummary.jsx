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
import { accent, getSeriesColors } from '../../../../utils/chartColors';

/**
 * Platform Summary View
 * Complete platform-wide metrics in one consolidated view.
 */
const PlatformSummary = () => {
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
    const res = await analyticsAPI.getPlatformSummary();
    const elapsed = Date.now() - t0;
    return {
      data: res.data || {},
      nerdStats: {
        summary: { responseTime: elapsed, rowCount: 1 },
      },
    };
  });

  if (loading) return <LoadingState message="Loading platform summary..." />;
  if (error) return <ErrorState error={error} onRetry={fetchData} />;

  const totalUsers = data.totalUsers ?? 0;
  const totalCompletions = data.totalCompletions ?? 0;
  const totalPosts = data.totalPosts ?? 0;
  const totalSdgPoints = data.totalSdgPoints ?? 0;
  const badgesAwarded = data.badgesAwarded ?? 0;
  const researchPapers = data.researchPapers ?? 0;

  // User type distribution for doughnut
  const userTypeCounts = data.userTypeCounts || {};
  const userTypeLabels = Object.keys(userTypeCounts);
  const userTypeValues = Object.values(userTypeCounts);
  const palette = getSeriesColors(isDark);

  const userTypeData = {
    labels: userTypeLabels.length > 0 ? userTypeLabels : ['Users'],
    datasets: [
      {
        data: userTypeValues.length > 0 ? userTypeValues : [totalUsers],
        backgroundColor: palette.slice(0, Math.max(userTypeLabels.length, 1)),
        borderWidth: 2,
      },
    ],
  };

  // SDG contributions bar chart
  const sdgContributions = Array.isArray(data.sdgContributions) ? data.sdgContributions : [];
  const sdgBarData = {
    labels: sdgContributions.slice(0, 10).map((s) => `SDG ${s.sdgNumber || s.id}`),
    datasets: [
      {
        label: 'Contributions',
        data: sdgContributions.slice(0, 10).map((s) => s.totalContributions ?? s.count ?? 0),
        backgroundColor: sdgContributions
          .slice(0, 10)
          .map((s, i) => s.color || palette[i % palette.length]),
        borderRadius: 5,
      },
    ],
  };

  const avgPointsPerUser = totalUsers > 0 ? Math.round(totalSdgPoints / totalUsers) : 0;

  return (
    <div className="space-y-6">
      <ViewHeader title="Platform Summary" subtitle="Complete platform metrics in one view" />

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          icon="👥"
          label="Total Users"
          value={totalUsers.toLocaleString()}
          description="Registered accounts"
          color="blue"
        />
        <StatCard
          icon="✅"
          label="Total Completions"
          value={totalCompletions.toLocaleString()}
          description="Challenge completions"
          color="green"
        />
        <StatCard
          icon="📝"
          label="Total Posts"
          value={totalPosts.toLocaleString()}
          description="Social posts published"
          color="purple"
        />
        <StatCard
          icon="🌍"
          label="SDG Points Awarded"
          value={totalSdgPoints.toLocaleString()}
          description={`~${avgPointsPerUser} per user`}
          color="orange"
        />
      </div>

      {/* Secondary metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <SectionCard title="Additional Highlights">
          <div className="grid grid-cols-2 gap-4">
            <div className={`p-4 rounded-lg ${colors.inlineCard} text-center`}>
              <div className="text-3xl font-bold mb-1" style={{ color: accent(isDark) }}>
                {badgesAwarded.toLocaleString()}
              </div>
              <div className={`text-sm ${colors.textSecondary}`}>Badges Awarded</div>
            </div>
            <div className={`p-4 rounded-lg ${colors.inlineCard} text-center`}>
              <div className="text-3xl font-bold mb-1" style={{ color: accent(isDark) }}>
                {researchPapers.toLocaleString()}
              </div>
              <div className={`text-sm ${colors.textSecondary}`}>Research Papers</div>
            </div>
          </div>
        </SectionCard>

        <ChartCard
          title="User Type Distribution"
          subtitle="Breakdown of accounts by role — students, experts, admins, and more"
          nerdPanel={
            isNerdMode && (
              <NerdPanel
                inline
                info={{
                  title: 'User Type Distribution',
                  endpoint: '/api/analytics/platform/summary',
                  params: {},
                  description: 'Platform-wide totals including user type breakdown.',
                  sql: `SELECT "userType", COUNT(*) AS count FROM "User" GROUP BY "userType"`,
                  sqlParams: [],
                }}
                responseTime={nerdStats.summary?.responseTime}
                rowCount={nerdStats.summary?.rowCount}
              />
            )
          }
          footer={
            <InsightStrip
              items={[
                {
                  icon: '👥',
                  label: 'Registered users:',
                  value: totalUsers.toLocaleString(),
                  signal: 'positive',
                },
                {
                  icon: '🏅',
                  label: 'Badges issued:',
                  value: badgesAwarded.toLocaleString(),
                  signal: 'positive',
                },
              ]}
            />
          }
        >
          <ThemedDoughnutChart data={userTypeData} />
        </ChartCard>
      </div>

      {/* SDG Contributions Chart */}
      {sdgContributions.length > 0 && (
        <ChartCard
          title="SDG Contributions (Top 10)"
          subtitle="Which Sustainable Development Goals are receiving the most platform activity"
          nerdPanel={
            isNerdMode && (
              <NerdPanel
                inline
                info={{
                  title: 'SDG Contributions',
                  endpoint: '/api/analytics/platform/summary',
                  params: {},
                  description: 'Completion counts aggregated per SDG goal number.',
                  sql: `SELECT s.sdgNumber, s.name, s.color,
  COUNT(uc.id) AS total_contributions
FROM "SDG" s
LEFT JOIN "ChallengeSdgMapping" m ON m.sdgId = s.id
LEFT JOIN "UserChallenge" uc ON uc.challengeId = m.challengeId AND uc.completed = true
GROUP BY s.sdgNumber, s.name, s.color
ORDER BY total_contributions DESC
LIMIT 10`,
                  sqlParams: [],
                }}
                responseTime={nerdStats.summary?.responseTime}
                rowCount={sdgContributions.length}
              />
            )
          }
          footer={
            <InsightStrip
              items={[
                {
                  icon: '🌍',
                  label: 'Total SDG points:',
                  value: totalSdgPoints.toLocaleString(),
                  signal: 'positive',
                },
                {
                  icon: '💡',
                  label: 'Tip:',
                  value: 'Create challenges for underrepresented SDGs to balance coverage',
                  signal: 'info',
                },
              ]}
            />
          }
        >
          <ThemedBarChart
            data={sdgBarData}
            options={{
              indexAxis: 'y',
              scales: { x: { beginAtZero: true } },
              plugins: { legend: { display: false } },
            }}
          />
        </ChartCard>
      )}
    </div>
  );
};

export default PlatformSummary;
