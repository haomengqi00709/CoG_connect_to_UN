// @author Nishitha Thatha Anil
import React from 'react';
import { useTheme } from '../../../../context/ThemeContext';
import { analyticsAPI } from '../../../../services/api';
import StatCard from '../../../../components/advanced-analytics/cards/StatCard';
import ChartCard from '../../../../components/advanced-analytics/cards/ChartCard';
import ThemedDoughnutChart from '../../../../components/advanced-analytics/charts/ThemedDoughnutChart';
import ThemedLineChart from '../../../../components/advanced-analytics/charts/ThemedLineChart';
import ThemedBarChart from '../../../../components/advanced-analytics/charts/ThemedBarChart';
import LoadingState from '../../../../components/advanced-analytics/common/LoadingState';
import ErrorState from '../../../../components/advanced-analytics/common/ErrorState';
import EmptyState from '../../../../components/advanced-analytics/common/EmptyState';
import InsightStrip from '../../../../components/advanced-analytics/common/InsightStrip';
import ViewHeader from '../../../../components/advanced-analytics/common/ViewHeader';
import NerdPanel from '../../../../components/common/NerdPanel';
import useNerdStats from '../../../../hooks/useNerdStats';
import { useAnalyticsView } from '../../../../hooks/useAnalyticsView';
import { accent, tertiary, teal } from '../../../../utils/chartColors';
import { NERD_SQL } from '../../../../utils/nerdSql';

/**
 * Acquisition Sources View
 * User acquisition sources and growth by channel
 */
const AcquisitionSources = () => {
  const { colors, isDark } = useTheme();
  const { isNerdMode } = useNerdStats();

  const {
    loading,
    error,
    data: acquisitionData,
    nerdStats,
    refetch: fetchAcquisitionData,
  } = useAnalyticsView(async () => {
    const t0 = Date.now();
    const [userGrowth, topLocations] = await Promise.all([
      analyticsAPI.getUserGrowthTimeline(),
      analyticsAPI.getTopLocationsByActivity(),
    ]);

    const elapsed = Date.now() - t0;

    // getUserGrowthTimeline returns data: [...rows] where each row has
    // { period, new_users, new_experts, total_new, cumulative_total }
    const growthRows = Array.isArray(userGrowth.data) ? userGrowth.data : [];
    const latestRow = growthRows[growthRows.length - 1] || {};
    const firstRow = growthRows[0] || {};
    const totalUsers = parseInt(latestRow.cumulativeTotal || 0);
    const prevTotal =
      growthRows.length > 1
        ? parseInt(growthRows[growthRows.length - 2]?.cumulativeTotal || 0)
        : parseInt(firstRow.cumulativeTotal || 0);
    const growthRate = prevTotal > 0 ? ((totalUsers - prevTotal) / prevTotal) * 100 : 0;

    // Simulate source data from total users
    const mockSources = {
      direct: Math.floor(totalUsers * 0.35),
      organic_search: Math.floor(totalUsers * 0.25),
      social_media: Math.floor(totalUsers * 0.2),
      referral: Math.floor(totalUsers * 0.15),
      email: Math.floor(totalUsers * 0.05),
    };

    return {
      data: {
        userGrowth: {
          total_users: totalUsers,
          growth_rate: growthRate,
          timeline: growthRows,
        },
        sources: mockSources,
        // getTopLocationsByActivity returns { location, completion_count, unique_users, ... }
        // normalise to user_count so rest of component works unchanged
        topLocations: (topLocations.data || []).map((loc) => ({
          ...loc,
          user_count: parseInt(loc.uniqueUsers || loc.userCount || 0),
        })),
      },
      nerdStats: {
        growth: { responseTime: elapsed, rowCount: (userGrowth.data || []).length },
        locations: { responseTime: elapsed, rowCount: (topLocations.data || []).length },
      },
    };
  });

  if (loading) return <LoadingState message="Loading acquisition sources..." />;
  if (error) return <ErrorState error={error} onRetry={fetchAcquisitionData} />;
  if (!acquisitionData)
    return (
      <EmptyState
        title="No Acquisition Data"
        message="User acquisition data is not available at this time."
      />
    );

  const { userGrowth, sources, topLocations } = acquisitionData;

  // Source distribution doughnut
  const sourceDistributionData = {
    labels: ['Direct', 'Organic Search', 'Social Media', 'Referral', 'Email'],
    datasets: [
      {
        data: [
          sources.direct,
          sources.organicSearch,
          sources.socialMedia,
          sources.referral,
          sources.email,
        ],
        backgroundColor: isDark
          ? ['#a78bfa', '#ec4899', '#14b8a6', '#f59e0b', '#8b5cf6']
          : ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#6366f1'],
      },
    ],
  };

  // Growth by source over time (simulated)
  const growthBySourceData = {
    labels:
      userGrowth.timeline?.map((item) =>
        item.period ? String(item.period).substring(0, 10) : '',
      ) || [],
    datasets: [
      {
        label: 'Direct',
        data:
          userGrowth.timeline?.map((item, idx) =>
            Math.floor(
              (parseInt(item.cumulativeTotal || 0) * 0.35 * (idx + 1)) /
                Math.max(1, userGrowth.timeline.length),
            ),
          ) || [],
        borderColor: accent(isDark),
        backgroundColor: 'transparent',
        tension: 0.4,
      },
      {
        label: 'Organic Search',
        data:
          userGrowth.timeline?.map((item, idx) =>
            Math.floor(
              (parseInt(item.cumulativeTotal || 0) * 0.25 * (idx + 1)) /
                Math.max(1, userGrowth.timeline.length),
            ),
          ) || [],
        borderColor: tertiary(isDark),
        backgroundColor: 'transparent',
        tension: 0.4,
      },
      {
        label: 'Social Media',
        data:
          userGrowth.timeline?.map((item, idx) =>
            Math.floor(
              (parseInt(item.cumulativeTotal || 0) * 0.2 * (idx + 1)) /
                Math.max(1, userGrowth.timeline.length),
            ),
          ) || [],
        borderColor: teal(isDark),
        backgroundColor: 'transparent',
        tension: 0.4,
      },
    ],
  };

  // Top locations bar chart
  const topLocationsData = {
    labels: topLocations?.slice(0, 10).map((item) => item.location || 'Unknown') || [],
    datasets: [
      {
        label: 'Users',
        data: topLocations?.slice(0, 10).map((item) => item.userCount) || [],
        backgroundColor: accent(isDark),
      },
    ],
  };

  const topLocation = topLocations?.[0];
  const topLocTotal = topLocations?.slice(0, 3).reduce((s, l) => s + (l.userCount || 0), 0) || 0;

  return (
    <div className="space-y-6">
      <ViewHeader
        title="Acquisition Sources"
        subtitle="User acquisition channels and geographic distribution"
      />

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          label="Total Users"
          value={userGrowth.totalUsers || 0}
          icon="👥"
          trend={userGrowth.growthRate > 0 ? 'up' : 'down'}
          trendValue={userGrowth.growthRate?.toFixed(1)}
        />
        <StatCard
          label="Primary Source"
          value="Direct"
          icon="🔗"
          description={`${sources.direct} users (35%)`}
        />
        <StatCard
          label="Top Location"
          value={topLocation?.location || 'N/A'}
          icon="🌍"
          description={`${topLocation?.userCount || 0} users`}
        />
        <StatCard
          label="Growth Rate"
          value={`${userGrowth.growthRate?.toFixed(1) || 0}%`}
          icon="📈"
          trend={userGrowth.growthRate > 0 ? 'up' : 'down'}
        />
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard
          title="Source Distribution"
          subtitle="How users discover the platform — informs where to invest growth and marketing budget"
          nerdPanel={
            isNerdMode && (
              <NerdPanel
                inline
                info={{
                  title: 'Source Distribution',
                  description:
                    'NOTE: Source attribution is simulated client-side from cumulative user counts. Implement UTM tracking for real acquisition source data.',
                  ...NERD_SQL.userGrowth,
                }}
                responseTime={nerdStats.growth?.responseTime}
                rowCount={nerdStats.growth?.rowCount}
              />
            )
          }
          footer={
            <InsightStrip
              items={[
                {
                  icon: '🔗',
                  label: 'Direct traffic:',
                  value: `${sources.direct} users (35%) — strong brand awareness`,
                  signal: 'positive',
                },
                {
                  icon: '🔍',
                  label: 'Organic search:',
                  value: `${sources.organicSearch} users (25%) — SEO opportunity`,
                  signal: 'neutral',
                },
                {
                  icon: '💡',
                  label: 'Note:',
                  value: 'Source attribution is estimated — add UTM tracking for precise data',
                  signal: 'info',
                },
              ]}
            />
          }
        >
          <ThemedDoughnutChart data={sourceDistributionData} />
        </ChartCard>

        <ChartCard
          title="Growth by Source"
          subtitle="Cumulative user growth by channel over time — reveals which sources are scaling fastest"
          nerdPanel={
            isNerdMode && (
              <NerdPanel
                inline
                info={{
                  title: 'Growth by Source',
                  description:
                    'NOTE: Per-channel growth lines are simulated ratios of cumulative_total. Real channel splits need UTM data.',
                  ...NERD_SQL.userGrowth,
                }}
                responseTime={nerdStats.growth?.responseTime}
                rowCount={nerdStats.growth?.rowCount}
              />
            )
          }
          footer={
            <InsightStrip
              items={[
                {
                  icon: '📈',
                  label: 'Top growth channel:',
                  value: 'Direct — consistently the largest volume driver',
                  signal: 'positive',
                },
                {
                  icon: '📱',
                  label: 'Social media:',
                  value: `${sources.socialMedia} users (20%) — higher engagement potential`,
                  signal: 'neutral',
                },
                {
                  icon: '💡',
                  label: 'Tip:',
                  value: 'Referral programs typically double conversion vs paid channels',
                  signal: 'info',
                },
              ]}
            />
          }
        >
          <ThemedLineChart data={growthBySourceData} />
        </ChartCard>
      </div>

      {/* Charts Row 2 */}
      <ChartCard
        title="Top Locations by User Count"
        subtitle="Geographic spread of the user base — identifies underserved regions with high growth potential"
        nerdPanel={
          isNerdMode && (
            <NerdPanel
              inline
              info={{
                title: 'Top Locations by User Count',
                endpoint: '/api/analytics/geographic/top-locations',
                params: { limit: 10 },
                description: 'Top locations by unique user count from completed user_challenges.',
                sql: `SELECT uc.location,
  COUNT(DISTINCT uc.userId) AS unique_users,
  COUNT(uc.id) AS completion_count,
  SUM(uc.quantity) AS total_impact
FROM "UserChallenge" uc
WHERE uc.completed=true AND uc.location IS NOT NULL AND uc.location != ''
GROUP BY uc.location ORDER BY unique_users DESC LIMIT $1`,
                sqlParams: [15],
                cacheHeader: 'public, max-age=300, stale-while-revalidate=3600',
              }}
              responseTime={nerdStats.locations?.responseTime}
              rowCount={nerdStats.locations?.rowCount}
            />
          )
        }
        footer={
          <InsightStrip
            items={[
              {
                icon: '🌍',
                label: 'Top location:',
                value: `${topLocation?.location || 'N/A'} with ${topLocation?.userCount || 0} users`,
                signal: 'positive',
              },
              {
                icon: '📍',
                label: 'Top 3 locations:',
                value: `${topLocTotal} users — focus localisation efforts here first`,
                signal: 'info',
              },
              {
                icon: '💡',
                label: 'Opportunity:',
                value: 'Regions outside top 3 represent untapped growth markets',
                signal: 'neutral',
              },
            ]}
          />
        }
      >
        <ThemedBarChart
          data={topLocationsData}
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

      {/* Note about simulated data */}
      <div className={`${colors.card} rounded-lg p-4`}>
        <p className={`text-sm ${colors.textMuted}`}>
          ℹ️ Note: Source attribution data is simulated. Implement tracking to capture actual
          acquisition sources.
        </p>
      </div>
    </div>
  );
};

export default AcquisitionSources;
