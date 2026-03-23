// @author Nishitha Thatha Anil
import React from 'react';
import { useTheme } from '../../../../context/ThemeContext';
import { analyticsAPI } from '../../../../services/api';
import StatCard from '../../../../components/advanced-analytics/cards/StatCard';
import ChartCard from '../../../../components/advanced-analytics/cards/ChartCard';
import ThemedDoughnutChart from '../../../../components/advanced-analytics/charts/ThemedDoughnutChart';
import ThemedBarChart from '../../../../components/advanced-analytics/charts/ThemedBarChart';
import ThemedRadarChart from '../../../../components/advanced-analytics/charts/ThemedRadarChart';
import DataTable from '../../../../components/advanced-analytics/tables/DataTable';
import LoadingState from '../../../../components/advanced-analytics/common/LoadingState';
import ErrorState from '../../../../components/advanced-analytics/common/ErrorState';
import EmptyState from '../../../../components/advanced-analytics/common/EmptyState';
import InsightStrip from '../../../../components/advanced-analytics/common/InsightStrip';
import ViewHeader from '../../../../components/advanced-analytics/common/ViewHeader';
import NerdPanel from '../../../../components/common/NerdPanel';
import useNerdStats from '../../../../hooks/useNerdStats';
import { useAnalyticsView } from '../../../../hooks/useAnalyticsView';
import { accent, accentAlpha, tertiaryAlpha, tealAlpha } from '../../../../utils/chartColors';

/**
 * User Segmentation View
 * User segmentation by type, activity level, and demographics
 */
const UserSegmentation = () => {
  const { isDark } = useTheme();
  const { isNerdMode } = useNerdStats();

  const {
    loading,
    error,
    data: segmentData,
    nerdStats,
    refetch: fetchSegmentData,
  } = useAnalyticsView(async () => {
    const t0 = Date.now();
    const [dashboardSummary, leaderboard] = await Promise.all([
      analyticsAPI.getDashboardSummary(),
      analyticsAPI.getUserLeaderboard({ limit: 100 }),
    ]);

    const elapsed = Date.now() - t0;

    // Segment users based on available data
    const users = leaderboard.data || [];
    const segments = {
      byActivityLevel: {
        high: users.filter((u) => (u.totalPoints || 0) > 500).length,
        medium: users.filter((u) => (u.totalPoints || 0) > 200 && (u.totalPoints || 0) <= 500)
          .length,
        low: users.filter((u) => (u.totalPoints || 0) <= 200).length,
      },
      byEngagement: {
        champion: users.filter((u) => (u.totalCompletions || 0) > 10).length,
        active: users.filter(
          (u) => (u.totalCompletions || 0) > 5 && (u.totalCompletions || 0) <= 10,
        ).length,
        casual: users.filter((u) => (u.totalCompletions || 0) > 0 && (u.totalCompletions || 0) <= 5)
          .length,
        inactive: Math.max(0, (dashboardSummary.data?.totalUsers || 0) - users.length),
      },
    };

    return {
      data: {
        summary: dashboardSummary.data,
        segments,
        users,
      },
      nerdStats: {
        dashboard: { responseTime: elapsed, rowCount: 1 },
        leaderboard: { responseTime: elapsed, rowCount: (leaderboard.data || []).length },
      },
    };
  });

  if (loading) return <LoadingState message="Loading user segments..." />;
  if (error) return <ErrorState error={error} onRetry={fetchSegmentData} />;
  if (!segmentData)
    return (
      <EmptyState
        title="No Segmentation Data"
        message="User segmentation data is not available at this time."
      />
    );

  const { summary, segments, users } = segmentData;

  // Activity level distribution
  const activityLevelData = {
    labels: ['High Activity', 'Medium Activity', 'Low Activity'],
    datasets: [
      {
        data: [
          segments.byActivityLevel.high,
          segments.byActivityLevel.medium,
          segments.byActivityLevel.low,
        ],
        backgroundColor: isDark
          ? ['#a78bfa', '#ec4899', '#14b8a6']
          : ['#3b82f6', '#10b981', '#f59e0b'],
      },
    ],
  };

  // Engagement level distribution
  const engagementLevelData = {
    labels: ['Champions', 'Active Users', 'Casual Users', 'Inactive'],
    datasets: [
      {
        data: [
          segments.byEngagement.champion,
          segments.byEngagement.active,
          segments.byEngagement.casual,
          segments.byEngagement.inactive,
        ],
        backgroundColor: isDark
          ? ['#a78bfa', '#ec4899', '#14b8a6', '#f59e0b']
          : ['#3b82f6', '#10b981', '#f59e0b', '#ef4444'],
      },
    ],
  };

  // Segment comparison radar
  const segmentComparisonData = {
    labels: ['Completions', 'Points', 'Social Activity', 'Engagement Rate', 'Consistency'],
    datasets: [
      {
        label: 'High Activity',
        data: [90, 85, 75, 88, 80],
        backgroundColor: accentAlpha(isDark, 0.2),
        borderColor: accent(isDark),
      },
      {
        label: 'Medium Activity',
        data: [60, 55, 50, 58, 55],
        backgroundColor: tertiaryAlpha(isDark, 0.2),
        borderColor: isDark ? '#ec4899' : '#10b981',
      },
      {
        label: 'Low Activity',
        data: [30, 25, 20, 28, 22],
        backgroundColor: tealAlpha(isDark, 0.2),
        borderColor: isDark ? '#14b8a6' : '#f59e0b',
      },
    ],
  };

  // Segment performance bar chart
  const segmentPerformanceData = {
    labels: ['Champions', 'Active', 'Casual', 'Inactive'],
    datasets: [
      {
        label: 'Avg Points',
        data: [
          users
            .filter((u) => (u.totalCompletions || 0) > 10)
            .reduce((sum, u) => sum + (u.totalPoints || 0), 0) /
            Math.max(1, segments.byEngagement.champion),
          users
            .filter((u) => (u.totalCompletions || 0) > 5 && (u.totalCompletions || 0) <= 10)
            .reduce((sum, u) => sum + (u.totalPoints || 0), 0) /
            Math.max(1, segments.byEngagement.active),
          users
            .filter((u) => (u.totalCompletions || 0) > 0 && (u.totalCompletions || 0) <= 5)
            .reduce((sum, u) => sum + (u.totalPoints || 0), 0) /
            Math.max(1, segments.byEngagement.casual),
          0,
        ],
        backgroundColor: accent(isDark),
      },
    ],
  };

  // Segment table
  const segmentColumns = [
    { key: 'segment', label: 'Segment', width: '25%' },
    { key: 'users', label: 'Users', width: '15%' },
    { key: 'percentage', label: '% of Total', width: '15%' },
    { key: 'avgPoints', label: 'Avg Points', width: '15%' },
    { key: 'avgChallenges', label: 'Avg Challenges', width: '15%' },
    { key: 'status', label: 'Status', width: '15%' },
  ];

  const totalUsers = summary?.totalUsers || 1;
  const segmentTableData = [
    {
      segment: '🏆 Champions',
      users: segments.byEngagement.champion,
      percentage: `${((segments.byEngagement.champion / totalUsers) * 100).toFixed(1)}%`,
      avgPoints: Math.floor(
        users
          .filter((u) => (u.totalCompletions || 0) > 10)
          .reduce((sum, u) => sum + (u.totalPoints || 0), 0) /
          Math.max(1, segments.byEngagement.champion),
      ),
      avgChallenges: '10+',
      status: '✅ Excellent',
    },
    {
      segment: '⚡ Active Users',
      users: segments.byEngagement.active,
      percentage: `${((segments.byEngagement.active / totalUsers) * 100).toFixed(1)}%`,
      avgPoints: Math.floor(
        users
          .filter((u) => (u.totalCompletions || 0) > 5 && (u.totalCompletions || 0) <= 10)
          .reduce((sum, u) => sum + (u.totalPoints || 0), 0) /
          Math.max(1, segments.byEngagement.active),
      ),
      avgChallenges: '5-10',
      status: '✅ Good',
    },
    {
      segment: '👤 Casual Users',
      users: segments.byEngagement.casual,
      percentage: `${((segments.byEngagement.casual / totalUsers) * 100).toFixed(1)}%`,
      avgPoints: Math.floor(
        users
          .filter((u) => (u.totalCompletions || 0) > 0 && (u.totalCompletions || 0) <= 5)
          .reduce((sum, u) => sum + (u.totalPoints || 0), 0) /
          Math.max(1, segments.byEngagement.casual),
      ),
      avgChallenges: '1-5',
      status: '⚠️ Moderate',
    },
    {
      segment: '💤 Inactive',
      users: segments.byEngagement.inactive,
      percentage: `${((segments.byEngagement.inactive / totalUsers) * 100).toFixed(1)}%`,
      avgPoints: 0,
      avgChallenges: '0',
      status: '❌ At Risk',
    },
  ];

  // Segment insight computed values
  const highActivityPct = ((segments.byActivityLevel.high / (users.length || 1)) * 100).toFixed(0);
  const championAvgPoints = segmentTableData[0]?.avgPoints || 0;
  const inactivePct = ((segments.byEngagement.inactive / (totalUsers || 1)) * 100).toFixed(0);

  const leaderboardNerdPanel = (title, description) =>
    isNerdMode && (
      <NerdPanel
        inline
        info={{
          title,
          description,
          endpoint: '/api/analytics/leaderboard',
          params: { limit: 100 },
          sql: `SELECT u.id, u.username, u.name, u.sdgPoints AS total_points,
  u.userType, COUNT(uc.id) AS challenges_completed,
  COUNT(DISTINCT m.sdgId) AS sdgs_contributed,
  RANK() OVER (ORDER BY u.sdgPoints DESC) AS rank
FROM "User" u
LEFT JOIN "UserChallenge" uc ON uc.userId=u.id AND uc.completed=true
LEFT JOIN "ChallengeSdgMapping" m ON m.challengeId=uc.challengeId AND m.is_primary=true
GROUP BY u.id, u.username, u.name, u.sdgPoints, u.userType
ORDER BY total_points DESC LIMIT $1`,
          sqlParams: [100],
          cacheHeader: 'public, max-age=300, stale-while-revalidate=3600',
        }}
        responseTime={nerdStats.leaderboard?.responseTime}
        rowCount={nerdStats.leaderboard?.rowCount}
      />
    );

  return (
    <div className="space-y-6">
      <ViewHeader
        title="User Segmentation"
        subtitle="User segments by activity level, engagement, and performance"
      />

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard label="Total Segments" value="4" icon="📊" description="Engagement levels" />
        <StatCard
          label="Champions"
          value={segments.byEngagement.champion}
          icon="🏆"
          description={`${((segments.byEngagement.champion / totalUsers) * 100).toFixed(1)}% of users`}
        />
        <StatCard
          label="Active Users"
          value={segments.byEngagement.active + segments.byEngagement.casual}
          icon="⚡"
          description="Active engagement"
        />
        <StatCard
          label="At Risk"
          value={segments.byEngagement.inactive}
          icon="⚠️"
          description="Need re-engagement"
        />
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard
          title="Activity Level Distribution"
          subtitle="Proportion of users by activity tier — helps size re-engagement programs and reward initiatives"
          nerdPanel={leaderboardNerdPanel(
            'Activity Level Distribution',
            'Users segmented by activity tier: high (>500pts), medium (200-500), low (≤200). Thresholds applied client-side.',
          )}
          footer={
            <InsightStrip
              items={[
                {
                  icon: '⚡',
                  label: 'High activity users:',
                  value: `${segments.byActivityLevel.high} (${highActivityPct}%)`,
                  signal: Number(highActivityPct) >= 30 ? 'positive' : 'neutral',
                },
                {
                  icon: '📉',
                  label: 'Low activity users:',
                  value: `${segments.byActivityLevel.low} — candidates for nurture campaigns`,
                  signal: 'negative',
                },
                {
                  icon: '💡',
                  label: 'Focus area:',
                  value: 'Convert medium→high with challenge nudges',
                  signal: 'info',
                },
              ]}
            />
          }
        >
          <ThemedDoughnutChart data={activityLevelData} />
        </ChartCard>

        <ChartCard
          title="Engagement Level Distribution"
          subtitle="Engagement funnel from Champions (10+ completions) to Inactive — shows platform health at a glance"
          nerdPanel={leaderboardNerdPanel(
            'Engagement Level Distribution',
            'Engagement funnel: Champions (10+ completions), Active (5-10), Casual (1-5), Inactive.',
          )}
          footer={
            <InsightStrip
              items={[
                {
                  icon: '🏆',
                  label: 'Champions:',
                  value: `${segments.byEngagement.champion} power users driving platform value`,
                  signal: 'positive',
                },
                {
                  icon: '💤',
                  label: 'Inactive:',
                  value: `${segments.byEngagement.inactive} users (${inactivePct}%) need a re-engagement push`,
                  signal: Number(inactivePct) > 20 ? 'negative' : 'neutral',
                },
                {
                  icon: '🎯',
                  label: 'Casual→Active path:',
                  value: `${segments.byEngagement.casual} casual users are one challenge away from active tier`,
                  signal: 'neutral',
                },
              ]}
            />
          }
        >
          <ThemedDoughnutChart data={engagementLevelData} />
        </ChartCard>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard
          title="Segment Performance Comparison"
          subtitle="Radar view across 5 dimensions — reveals where each segment excels and where there's room to grow"
          nerdPanel={leaderboardNerdPanel(
            'Segment Performance Comparison',
            'NOTE: Radar comparison values (completions, social activity, consistency) are HARDCODED for display. Real data requires per-metric scoring.',
          )}
          footer={
            <InsightStrip
              items={[
                {
                  icon: '🔍',
                  label: 'Biggest gap:',
                  value: 'Social activity — even high-activity users score lower here',
                  signal: 'neutral',
                },
                {
                  icon: '💡',
                  label: 'Insight:',
                  value: 'Social features could level-up medium users to high',
                  signal: 'info',
                },
              ]}
            />
          }
        >
          <ThemedRadarChart data={segmentComparisonData} />
        </ChartCard>

        <ChartCard
          title="Average Points by Segment"
          subtitle="Points earned per segment — quantifies the value gap between engaged and disengaged users"
          nerdPanel={leaderboardNerdPanel(
            'Average Points by Segment',
            'Average sdg_points per engagement tier, calculated client-side from leaderboard data.',
          )}
          footer={
            <InsightStrip
              items={[
                {
                  icon: '🏆',
                  label: 'Champions avg:',
                  value: `${championAvgPoints} pts — set as target for Active users`,
                  signal: 'positive',
                },
                {
                  icon: '📊',
                  label: 'Points spread:',
                  value: 'Large gap between Champion and Casual indicates retention leverage',
                  signal: 'info',
                },
              ]}
            />
          }
        >
          <ThemedBarChart data={segmentPerformanceData} />
        </ChartCard>
      </div>

      {/* Segment Details Table */}
      <ChartCard
        title="Detailed Segment Breakdown"
        nerdPanel={leaderboardNerdPanel(
          'Detailed Segment Breakdown',
          'Segment summary table — user counts, avg points, and avg challenges per tier.',
        )}
      >
        <DataTable
          columns={segmentColumns}
          data={segmentTableData}
          emptyMessage="No segment data available"
        />
      </ChartCard>
    </div>
  );
};

export default UserSegmentation;
