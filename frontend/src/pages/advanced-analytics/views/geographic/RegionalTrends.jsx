// @author Nishitha Thatha Anil
import React from 'react';
import { useTheme } from '../../../../context/ThemeContext';
import { analyticsAPI } from '../../../../services/api';
import { SDG_NAMES } from '../../../../utils/constants';
import { accent, getSeriesColors } from '../../../../utils/chartColors';
import StatCard from '../../../../components/advanced-analytics/cards/StatCard';
import ChartCard from '../../../../components/advanced-analytics/cards/ChartCard';
import ThemedBarChart from '../../../../components/advanced-analytics/charts/ThemedBarChart';
import ThemedDoughnutChart from '../../../../components/advanced-analytics/charts/ThemedDoughnutChart';
import DataTable from '../../../../components/advanced-analytics/tables/DataTable';
import LoadingState from '../../../../components/advanced-analytics/common/LoadingState';
import ErrorState from '../../../../components/advanced-analytics/common/ErrorState';
import EmptyState from '../../../../components/advanced-analytics/common/EmptyState';
import ViewHeader from '../../../../components/advanced-analytics/common/ViewHeader';
import NerdPanel from '../../../../components/common/NerdPanel';
import useNerdStats from '../../../../hooks/useNerdStats';
import { useAnalyticsView } from '../../../../hooks/useAnalyticsView';

/**
 * Regional Trends View
 * Regional SDG distribution and comparative analytics
 *
 * API shape:
 *   getRegionalSDGDistribution → [{country, sdg_number, sdg_name, sdg_color,
 *                                   completion_count, cities_count, unique_users}]
 */
const RegionalTrends = () => {
  const { isDark } = useTheme();
  const { isNerdMode } = useNerdStats();

  const {
    loading,
    error,
    data: regionalData,
    nerdStats,
    refetch,
  } = useAnalyticsView(async () => {
    const t0 = Date.now();
    const regionalSDGRes = await analyticsAPI.getRegionalSDGDistribution();
    const elapsed = Date.now() - t0;
    const rows = Array.isArray(regionalSDGRes.data) ? regionalSDGRes.data : [];

    // Reshape flat rows into per-country aggregates
    const countryMap = {};
    rows.forEach((row) => {
      const country = row.country || 'Unknown';
      if (!countryMap[country]) {
        countryMap[country] = {
          country,
          total_completions: 0,
          total_users: 0,
          sdgs: {},
        };
      }
      const count = parseInt(row.completionCount) || 0;
      const users = parseInt(row.uniqueUsers) || 0;
      countryMap[country].totalCompletions += count;
      countryMap[country].totalUsers = Math.max(countryMap[country].totalUsers, users);
      const sdgNum = row.sdgNumber;
      if (sdgNum) {
        countryMap[country].sdgs[sdgNum] = (countryMap[country].sdgs[sdgNum] || 0) + count;
      }
    });

    // Per-SDG totals across all countries
    const sdgTotals = {};
    rows.forEach((row) => {
      const sdgNum = row.sdgNumber;
      if (sdgNum)
        sdgTotals[sdgNum] = (sdgTotals[sdgNum] || 0) + (parseInt(row.completionCount) || 0);
    });

    const countries = Object.values(countryMap).sort(
      (a, b) => b.totalCompletions - a.totalCompletions,
    );

    return {
      data: { countries, sdgTotals, rawRows: rows },
      nerdStats: {
        regional: { responseTime: elapsed, rowCount: (regionalSDGRes.data || []).length },
      },
    };
  });

  if (loading) return <LoadingState message="Loading regional trends..." />;
  if (error) return <ErrorState error={error} onRetry={refetch} />;
  if (!regionalData || !regionalData.countries.length)
    return (
      <EmptyState
        title="No Regional Data"
        message="Regional trends data is not available at this time."
      />
    );

  const { countries, sdgTotals } = regionalData;

  const totalCompletions = countries.reduce((s, c) => s + c.totalCompletions, 0);
  const topCountry = countries[0] || {};

  // Top countries by completions bar chart
  const top10Countries = countries.slice(0, 10);
  const countryBarData = {
    labels: top10Countries.map((c) => c.country),
    datasets: [
      {
        label: 'Total Completions',
        data: top10Countries.map((c) => c.totalCompletions),
        backgroundColor: accent(isDark),
        borderRadius: 6,
      },
    ],
  };

  // Top SDGs doughnut (across all countries)
  const top8SDGs = Object.entries(sdgTotals)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8);

  const sdgDoughnutData = {
    labels: top8SDGs.map(([num]) => `SDG ${num}: ${SDG_NAMES[num] || ''}`),
    datasets: [
      {
        data: top8SDGs.map(([, v]) => v),
        backgroundColor: getSeriesColors(isDark),
        borderWidth: 2,
      },
    ],
  };

  // Country table
  const countryColumns = [
    { key: 'rank', label: 'Rank', width: '8%' },
    { key: 'country', label: 'Country', width: '30%' },
    { key: 'completions', label: 'Completions', width: '20%' },
    { key: 'users', label: 'Users', width: '20%' },
    { key: 'share', label: '% of Total', width: '22%' },
  ];

  const countryTableData = countries.map((c, idx) => ({
    rank: idx + 1,
    country: c.country,
    completions: c.totalCompletions,
    users: c.totalUsers,
    share:
      totalCompletions > 0
        ? `${((c.totalCompletions / totalCompletions) * 100).toFixed(1)}%`
        : '0%',
  }));

  return (
    <div className="space-y-6">
      <ViewHeader
        title="Regional Trends"
        subtitle="Country-level SDG distribution and comparative analytics"
      />

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          label="Total Countries"
          value={countries.length}
          icon="🌍"
          description="With SDG activity"
        />
        <StatCard
          label="Leading Country"
          value={topCountry.country || 'N/A'}
          icon="🏆"
          description={`${topCountry.totalCompletions || 0} completions`}
        />
        <StatCard
          label="Total Completions"
          value={totalCompletions}
          icon="✨"
          description="Across all regions"
        />
        <StatCard
          label="Active SDGs"
          value={Object.keys(sdgTotals).length}
          icon="🎯"
          description="Goals represented"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard
          title="Top 10 Countries by Completions"
          subtitle="Challenge completions by country"
          nerdPanel={
            isNerdMode && (
              <NerdPanel
                inline
                info={{
                  title: 'Top 10 Countries by Completions',
                  endpoint: '/api/analytics/geographic/regional-sdg',
                  params: {},
                  description:
                    'SDG completion counts per region/location, joined with SDG metadata.',
                  sql: `SELECT uc.location AS region,
  s.sdgNumber, s.name, s.color,
  COUNT(uc.id) AS completion_count,
  SUM(uc.quantity) AS total_impact
FROM "UserChallenge" uc
JOIN "ChallengeSdgMapping" m ON m.challengeId=uc.challengeId AND m.is_primary=true
JOIN "SDG" s ON s.id=m.sdgId
WHERE uc.completed=true AND uc.location IS NOT NULL
GROUP BY uc.location, s.sdgNumber, s.name, s.color
ORDER BY completion_count DESC LIMIT $1`,
                  sqlParams: [50],
                }}
                responseTime={nerdStats.regional?.responseTime}
                rowCount={nerdStats.regional?.rowCount}
                cacheHeader="public, max-age=300, stale-while-revalidate=3600"
              />
            )
          }
        >
          <ThemedBarChart
            data={countryBarData}
            options={{
              indexAxis: 'y',
              scales: { x: { beginAtZero: true } },
              plugins: { legend: { display: false } },
            }}
          />
        </ChartCard>

        <ChartCard
          title="SDG Distribution"
          subtitle="Top 8 goals by completions"
          nerdPanel={
            isNerdMode && (
              <NerdPanel
                inline
                info={{
                  title: 'SDG Distribution',
                  endpoint: '/api/analytics/geographic/regional-sdg',
                  params: {},
                  description:
                    'SDG completion counts per region/location, joined with SDG metadata.',
                  sql: `SELECT uc.location AS region,
  s.sdgNumber, s.name, s.color,
  COUNT(uc.id) AS completion_count,
  SUM(uc.quantity) AS total_impact
FROM "UserChallenge" uc
JOIN "ChallengeSdgMapping" m ON m.challengeId=uc.challengeId AND m.is_primary=true
JOIN "SDG" s ON s.id=m.sdgId
WHERE uc.completed=true AND uc.location IS NOT NULL
GROUP BY uc.location, s.sdgNumber, s.name, s.color
ORDER BY completion_count DESC LIMIT $1`,
                  sqlParams: [50],
                }}
                responseTime={nerdStats.regional?.responseTime}
                rowCount={nerdStats.regional?.rowCount}
                cacheHeader="public, max-age=300, stale-while-revalidate=3600"
              />
            )
          }
        >
          <ThemedDoughnutChart data={sdgDoughnutData} />
        </ChartCard>
      </div>

      {/* Country Rankings Table */}
      <ChartCard
        title="Country Rankings"
        subtitle="All countries with SDG activity"
        height="auto"
        nerdPanel={
          isNerdMode && (
            <NerdPanel
              inline
              info={{
                title: 'Country Rankings',
                endpoint: '/api/analytics/geographic/regional-sdg',
                params: {},
                description: 'SDG completion counts per region/location, joined with SDG metadata.',
                sql: `SELECT uc.location AS region,
  s.sdgNumber, s.name, s.color,
  COUNT(uc.id) AS completion_count,
  SUM(uc.quantity) AS total_impact
FROM "UserChallenge" uc
JOIN "ChallengeSdgMapping" m ON m.challengeId=uc.challengeId AND m.is_primary=true
JOIN "SDG" s ON s.id=m.sdgId
WHERE uc.completed=true AND uc.location IS NOT NULL
GROUP BY uc.location, s.sdgNumber, s.name, s.color
ORDER BY completion_count DESC LIMIT $1`,
                sqlParams: [50],
              }}
              responseTime={nerdStats.regional?.responseTime}
              rowCount={nerdStats.regional?.rowCount}
              cacheHeader="public, max-age=300, stale-while-revalidate=3600"
            />
          )
        }
      >
        <DataTable
          columns={countryColumns}
          data={countryTableData}
          emptyMessage="No regional data available"
        />
      </ChartCard>
    </div>
  );
};

export default RegionalTrends;
