// @author Nishitha Thatha Anil
import React from 'react';
import { useTheme } from '../../../../context/ThemeContext';
import { analyticsAPI } from '../../../../services/api';
import { accent, secondary } from '../../../../utils/chartColors';
import StatCard from '../../../../components/advanced-analytics/cards/StatCard';
import ChartCard from '../../../../components/advanced-analytics/cards/ChartCard';
import WorldMapChart from '../../../../components/charts/WorldMapChart';
import ThemedBarChart from '../../../../components/advanced-analytics/charts/ThemedBarChart';
import LoadingState from '../../../../components/advanced-analytics/common/LoadingState';
import ErrorState from '../../../../components/advanced-analytics/common/ErrorState';
import EmptyState from '../../../../components/advanced-analytics/common/EmptyState';
import ViewHeader from '../../../../components/advanced-analytics/common/ViewHeader';
import SectionCard from '../../../../components/advanced-analytics/common/SectionCard';
import NerdPanel from '../../../../components/common/NerdPanel';
import useNerdStats from '../../../../hooks/useNerdStats';
import { useAnalyticsView } from '../../../../hooks/useAnalyticsView';

/**
 * Distribution Map View
 * Global geographic distribution of users and activities
 *
 * API shapes:
 *   getGlobalImpactMapData  → [{location, latitude, longitude, challenge_title, ...}]
 *   getTopLocationsByActivity → [{location, unique_users, completion_count, unique_challenges, total_impact}]
 */
const DistributionMap = () => {
  const { colors, isDark } = useTheme();
  const { isNerdMode } = useNerdStats();

  const {
    loading,
    error,
    data: mapData,
    nerdStats,
    refetch,
  } = useAnalyticsView(async () => {
    const t0 = Date.now();
    const [globalMap, topLocationsRes] = await Promise.all([
      analyticsAPI.getGlobalImpactMapData(),
      analyticsAPI.getTopLocationsByActivity(),
    ]);
    const elapsed = Date.now() - t0;

    // getGlobalImpactMapData → flat array of per-completion records
    const impactRows = Array.isArray(globalMap.data) ? globalMap.data : [];

    // Derive aggregate stats from the raw rows
    const uniqueLocations = [...new Set(impactRows.map((r) => r.location).filter(Boolean))];
    const uniqueUsers = [...new Set(impactRows.map((r) => r.userName).filter(Boolean))];

    // getTopLocationsByActivity → [{location, unique_users, completion_count, ...}]
    const topLocations = Array.isArray(topLocationsRes.data) ? topLocationsRes.data : [];

    // Total unique users across top locations
    const totalUsersFromLocations = topLocations.reduce(
      (s, l) => s + (parseInt(l.uniqueUsers) || 0),
      0,
    );

    return {
      data: {
        countriesCount: uniqueLocations.length || topLocations.length,
        totalUsers: uniqueUsers.length || totalUsersFromLocations,
        topLocations,
      },
      nerdStats: {
        mapData: { responseTime: elapsed, rowCount: (globalMap.data || []).length },
        locations: { responseTime: elapsed, rowCount: (topLocationsRes.data || []).length },
      },
    };
  });

  if (loading) return <LoadingState message="Loading global distribution..." />;
  if (error) return <ErrorState error={error} onRetry={refetch} />;
  if (!mapData)
    return (
      <EmptyState
        title="No Map Data"
        message="Geographic distribution data is not available at this time."
      />
    );

  const { countriesCount, totalUsers, topLocations } = mapData;

  // Top countries bar chart — use unique_users field
  const topCountriesData = {
    labels: topLocations.slice(0, 10).map((item) => item.location || 'Unknown'),
    datasets: [
      {
        label: 'Users',
        data: topLocations.slice(0, 10).map((item) => parseInt(item.uniqueUsers) || 0),
        backgroundColor: accent(isDark),
      },
    ],
  };

  // Completions bar chart by location
  const completionsData = {
    labels: topLocations.slice(0, 10).map((item) => item.location || 'Unknown'),
    datasets: [
      {
        label: 'Completions',
        data: topLocations.slice(0, 10).map((item) => parseInt(item.completionCount) || 0),
        backgroundColor: secondary(isDark),
      },
    ],
  };

  const topLocation = topLocations[0] || {};

  return (
    <div className="space-y-6">
      <ViewHeader
        title="Global Distribution Map"
        subtitle="Geographic distribution of users and platform activity worldwide"
      />

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          label="Total Countries"
          value={countriesCount}
          icon="🌍"
          description="Global presence"
        />
        <StatCard
          label="Top Location"
          value={topLocation.location || 'N/A'}
          icon="🏆"
          description={`${parseInt(topLocation.uniqueUsers) || 0} users`}
        />
        <StatCard
          label="Total Users"
          value={totalUsers}
          icon="👥"
          description="Across all locations"
        />
        <StatCard
          label="Total Completions"
          value={topLocations.reduce((s, l) => s + (parseInt(l.completionCount) || 0), 0)}
          icon="✅"
          description="All locations"
        />
      </div>

      {/* World Map */}
      <ChartCard
        title="Global Activity Distribution"
        subtitle="Completions by location"
        height="auto"
        nerdPanel={
          isNerdMode && (
            <NerdPanel
              inline
              info={{
                title: 'Global Activity Distribution',
                endpoint: '/api/analytics/geographic/impact-map',
                params: {},
                description:
                  'Geo-coordinates of completed user_challenges with impact scores for map overlay.',
                sql: `SELECT uc.location, uc.latitude, uc.longitude,
  c.title AS challenge_title, c.impactUnit,
  uc.quantity, u.name AS user_name, uc.completedAt
FROM "UserChallenge" uc
JOIN "Challenge" c ON uc.challengeId = c.id
JOIN "User" u ON uc.userId = u.id
WHERE uc.completed = true
  AND uc.latitude IS NOT NULL
  AND uc.longitude IS NOT NULL
ORDER BY uc.completedAt DESC`,
                sqlParams: [],
              }}
              responseTime={nerdStats.mapData?.responseTime}
              rowCount={nerdStats.mapData?.rowCount}
              cacheHeader="public, max-age=300, stale-while-revalidate=3600"
            />
          )
        }
      >
        <div style={{ height: '500px' }}>
          <WorldMapChart locationData={topLocations} />
        </div>
      </ChartCard>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard
          title="Top 10 Locations by Users"
          subtitle="Unique users per location"
          nerdPanel={
            isNerdMode && (
              <NerdPanel
                inline
                info={{
                  title: 'Top 10 Locations by Users',
                  endpoint: '/api/analytics/geographic/top-locations',
                  params: { limit: 15 },
                  description: 'Top locations ranked by unique user count.',
                  sql: `SELECT uc.location,
  COUNT(DISTINCT uc.userId) AS unique_users,
  COUNT(uc.id) AS completion_count,
  SUM(uc.quantity) AS total_impact
FROM "UserChallenge" uc
WHERE uc.completed=true
  AND uc.location IS NOT NULL AND uc.location != ''
GROUP BY uc.location
ORDER BY completion_count DESC LIMIT $1`,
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
            data={topCountriesData}
            options={{
              indexAxis: 'y',
              scales: { x: { beginAtZero: true } },
            }}
          />
        </ChartCard>

        <ChartCard
          title="Top 10 Locations by Completions"
          subtitle="Challenge completions per location"
          nerdPanel={
            isNerdMode && (
              <NerdPanel
                inline
                info={{
                  title: 'Top 10 Locations by Completions',
                  endpoint: '/api/analytics/geographic/top-locations',
                  params: { limit: 15 },
                  description: 'Top locations ranked by unique user count.',
                  sql: `SELECT uc.location,
  COUNT(DISTINCT uc.userId) AS unique_users,
  COUNT(uc.id) AS completion_count,
  SUM(uc.quantity) AS total_impact
FROM "UserChallenge" uc
WHERE uc.completed=true
  AND uc.location IS NOT NULL AND uc.location != ''
GROUP BY uc.location
ORDER BY completion_count DESC LIMIT $1`,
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

      {/* Location Details Table */}
      <SectionCard title="Top Locations">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className={`border-b ${isDark ? 'border-slate-700' : 'border-gray-200'}`}>
                <th className={`text-left py-3 px-4 ${colors.textPrimary}`}>Rank</th>
                <th className={`text-left py-3 px-4 ${colors.textPrimary}`}>Location</th>
                <th className={`text-right py-3 px-4 ${colors.textPrimary}`}>Users</th>
                <th className={`text-right py-3 px-4 ${colors.textPrimary}`}>Completions</th>
                <th className={`text-right py-3 px-4 ${colors.textPrimary}`}>Challenges</th>
                <th className={`text-right py-3 px-4 ${colors.textPrimary}`}>% of Users</th>
              </tr>
            </thead>
            <tbody>
              {topLocations.slice(0, 15).map((item, idx) => (
                <tr
                  key={item.location || idx}
                  className={`border-b ${isDark ? 'border-slate-700/50' : 'border-gray-100'}`}
                >
                  <td className={`py-3 px-4 ${colors.textPrimary}`}>{idx + 1}</td>
                  <td className={`py-3 px-4 ${colors.textPrimary}`}>
                    {item.location || 'Unknown'}
                  </td>
                  <td className={`py-3 px-4 text-right ${colors.textPrimary}`}>
                    {parseInt(item.uniqueUsers) || 0}
                  </td>
                  <td className={`py-3 px-4 text-right ${colors.textSecondary}`}>
                    {parseInt(item.completionCount) || 0}
                  </td>
                  <td className={`py-3 px-4 text-right ${colors.textSecondary}`}>
                    {parseInt(item.uniqueChallenges) || 0}
                  </td>
                  <td className={`py-3 px-4 text-right ${colors.textSecondary}`}>
                    {totalUsers > 0
                      ? ((parseInt(item.uniqueUsers) / totalUsers) * 100).toFixed(1)
                      : 0}
                    %
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>
    </div>
  );
};

export default DistributionMap;
