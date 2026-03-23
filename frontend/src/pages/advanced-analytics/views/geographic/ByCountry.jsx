// @author Nishitha Thatha Anil
import React from 'react';
import { useTheme } from '../../../../context/ThemeContext';
import { analyticsAPI } from '../../../../services/api';
import { accent, secondary } from '../../../../utils/chartColors';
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
 * By Country View
 * Country-specific analytics and rankings
 *
 * API shape:
 *   getTopLocationsByActivity → [{location, unique_users, completion_count, unique_challenges, total_impact}]
 */
const ByCountry = () => {
  const { isDark } = useTheme();
  const { isNerdMode } = useNerdStats();

  const {
    loading,
    error,
    data: countryData,
    nerdStats,
    refetch,
  } = useAnalyticsView(async () => {
    const t0 = Date.now();
    const topLocationsRes = await analyticsAPI.getTopLocationsByActivity();
    const elapsed = Date.now() - t0;
    const locations = Array.isArray(topLocationsRes.data) ? topLocationsRes.data : [];

    return {
      data: { locations },
      nerdStats: {
        locations: { responseTime: elapsed, rowCount: (topLocationsRes.data || []).length },
      },
    };
  });

  if (loading) return <LoadingState message="Loading country analytics..." />;
  if (error) return <ErrorState error={error} onRetry={refetch} />;
  if (!countryData || !countryData.locations.length)
    return (
      <EmptyState
        title="No Country Data"
        message="Country analytics data is not available at this time."
      />
    );

  const { locations } = countryData;

  const totalUsers = locations.reduce((sum, item) => sum + (parseInt(item.uniqueUsers) || 0), 0);
  const totalCompletions = locations.reduce(
    (sum, item) => sum + (parseInt(item.completionCount) || 0),
    0,
  );

  // Country rankings bar chart — unique_users field
  const countryRankingsData = {
    labels: locations.slice(0, 15).map((item) => item.location || 'Unknown'),
    datasets: [
      {
        label: 'Unique Users',
        data: locations.slice(0, 15).map((item) => parseInt(item.uniqueUsers) || 0),
        backgroundColor: accent(isDark),
      },
    ],
  };

  // Completions by country bar chart
  const completionsData = {
    labels: locations.slice(0, 15).map((item) => item.location || 'Unknown'),
    datasets: [
      {
        label: 'Completions',
        data: locations.slice(0, 15).map((item) => parseInt(item.completionCount) || 0),
        backgroundColor: secondary(isDark),
      },
    ],
  };

  // Country comparison table
  const countryColumns = [
    { key: 'rank', label: 'Rank', width: '8%' },
    { key: 'country', label: 'Country', width: '28%' },
    { key: 'users', label: 'Unique Users', width: '18%' },
    { key: 'completions', label: 'Completions', width: '18%' },
    { key: 'challenges', label: 'Challenges', width: '15%' },
    { key: 'share', label: '% of Users', width: '13%' },
  ];

  const countryTableData = locations.map((item, idx) => ({
    rank: idx + 1,
    country: item.location || 'Unknown',
    users: parseInt(item.uniqueUsers) || 0,
    completions: parseInt(item.completionCount) || 0,
    challenges: parseInt(item.uniqueChallenges) || 0,
    share:
      totalUsers > 0 ? `${((parseInt(item.uniqueUsers) / totalUsers) * 100).toFixed(1)}%` : '0%',
  }));

  const topLocation = locations[0] || {};
  const avgUsers = locations.length > 0 ? Math.floor(totalUsers / locations.length) : 0;

  return (
    <div className="space-y-6">
      <ViewHeader
        title="Analytics by Country"
        subtitle="Country-specific user analytics and activity rankings"
      />

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          label="Total Countries"
          value={locations.length}
          icon="🌍"
          description="Global reach"
        />
        <StatCard
          label="Leading Country"
          value={topLocation.location || 'N/A'}
          icon="🏆"
          description={`${parseInt(topLocation.uniqueUsers) || 0} users`}
        />
        <StatCard label="Average Users" value={avgUsers} icon="📊" description="Per country" />
        <StatCard
          label="Total Completions"
          value={totalCompletions}
          icon="✅"
          description="Across all countries"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard
          title="Top 15 Countries by Users"
          subtitle="Unique users per location"
          nerdPanel={
            isNerdMode && (
              <NerdPanel
                inline
                info={{
                  title: 'Top 15 Countries by Users',
                  endpoint: '/api/analytics/geographic/top-locations',
                  params: {},
                  description: 'Top locations ranked by unique user count.',
                  sql: `SELECT uc.location,
  COUNT(DISTINCT uc.userId) AS unique_users,
  COUNT(uc.id) AS completion_count,
  SUM(uc.quantity) AS total_impact
FROM "UserChallenge" uc
WHERE uc.completed=true
  AND uc.location IS NOT NULL AND uc.location != ''
GROUP BY uc.location
ORDER BY unique_users DESC LIMIT $1`,
                  sqlParams: [15],
                }}
                responseTime={nerdStats.locations?.responseTime}
                rowCount={nerdStats.locations?.rowCount}
                cacheHeader="public, max-age=300, stale-while-revalidate=3600"
              />
            )
          }
        >
          <ThemedBarChart
            data={countryRankingsData}
            options={{
              indexAxis: 'y',
              scales: { x: { beginAtZero: true } },
            }}
          />
        </ChartCard>

        <ChartCard
          title="Top 15 Countries by Completions"
          subtitle="Challenge completions per location"
          nerdPanel={
            isNerdMode && (
              <NerdPanel
                inline
                info={{
                  title: 'Top 15 Countries by Completions',
                  endpoint: '/api/analytics/geographic/top-locations',
                  params: {},
                  description: 'Top locations ranked by total completion count.',
                  sql: `SELECT uc.location,
  COUNT(DISTINCT uc.userId) AS unique_users,
  COUNT(uc.id) AS completion_count,
  SUM(uc.quantity) AS total_impact
FROM "UserChallenge" uc
WHERE uc.completed=true
  AND uc.location IS NOT NULL AND uc.location != ''
GROUP BY uc.location
ORDER BY unique_users DESC LIMIT $1`,
                  sqlParams: [15],
                }}
                responseTime={nerdStats.locations?.responseTime}
                rowCount={nerdStats.locations?.rowCount}
                cacheHeader="public, max-age=300, stale-while-revalidate=3600"
              />
            )
          }
        >
          <ThemedBarChart
            data={completionsData}
            options={{
              indexAxis: 'y',
              scales: { x: { beginAtZero: true } },
            }}
          />
        </ChartCard>
      </div>

      {/* Country Comparison Table */}
      <ChartCard
        title="Complete Country Rankings"
        height="auto"
        nerdPanel={
          isNerdMode && (
            <NerdPanel
              inline
              info={{
                title: 'Complete Country Rankings',
                endpoint: '/api/analytics/geographic/top-locations',
                params: {},
                description: 'Top locations ranked by unique user count.',
                sql: `SELECT uc.location,
  COUNT(DISTINCT uc.userId) AS unique_users,
  COUNT(uc.id) AS completion_count,
  SUM(uc.quantity) AS total_impact
FROM "UserChallenge" uc
WHERE uc.completed=true
  AND uc.location IS NOT NULL AND uc.location != ''
GROUP BY uc.location
ORDER BY unique_users DESC LIMIT $1`,
                sqlParams: [15],
              }}
              responseTime={nerdStats.locations?.responseTime}
              rowCount={nerdStats.locations?.rowCount}
              cacheHeader="public, max-age=300, stale-while-revalidate=3600"
            />
          )
        }
      >
        <DataTable
          columns={countryColumns}
          data={countryTableData}
          emptyMessage="No country data available"
        />
      </ChartCard>
    </div>
  );
};

export default ByCountry;
