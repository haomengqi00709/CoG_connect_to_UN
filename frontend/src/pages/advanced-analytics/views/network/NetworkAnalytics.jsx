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
import NerdPanel from '../../../../components/common/NerdPanel';
import useNerdStats from '../../../../hooks/useNerdStats';
import ViewHeader from '../../../../components/advanced-analytics/common/ViewHeader';
import { accent, secondary } from '../../../../utils/chartColors';
import { useAnalyticsView } from '../../../../hooks/useAnalyticsView';
import { NERD_SQL } from '../../../../utils/nerdSql';

/**
 * Network Analytics View
 * Follow network overview and centrality scores
 *
 * API shapes:
 *   getNetworkOverview → single object {total_users, total_connections, mutual_connections,
 *     connected_users, isolated_users, network_density_pct, connectivity_rate_pct,
 *     reciprocity_rate_pct, avg_connections_per_user, network_health, network_type}
 *
 *   getNetworkCentrality → [{id, username, name, user_type, sdg_points,
 *     in_degree, out_degree, total_degree, posts_created, likes_received,
 *     comments_received, mutual_connections, centrality_score}]
 */
const NetworkAnalytics = () => {
  const { isDark } = useTheme();
  const { isNerdMode } = useNerdStats();

  const { loading, error, data, nerdStats, refetch } = useAnalyticsView(async () => {
    const t0 = Date.now();
    const [overviewRes, centralityRes] = await Promise.all([
      analyticsAPI.getNetworkOverview(),
      analyticsAPI.getNetworkCentrality(),
    ]);
    const elapsed = Date.now() - t0;
    const overview = overviewRes.data || {};
    // getNetworkOverview returns a single row object
    const overviewStats = Array.isArray(overview) ? overview[0] || {} : overview;
    return {
      data: {
        overview: overviewStats,
        centrality: Array.isArray(centralityRes.data) ? centralityRes.data : [],
      },
      nerdStats: {
        overview: { responseTime: elapsed, rowCount: 1 },
        centrality: { responseTime: elapsed, rowCount: (centralityRes.data || []).length },
      },
    };
  });

  if (loading) return <LoadingState message="Loading network analytics..." />;
  if (error) return <ErrorState error={error} onRetry={refetch} />;
  if (!data)
    return (
      <EmptyState
        title="No Network Data"
        message="Network analytics data is not available yet."
        icon="🔗"
      />
    );

  const { overview, centrality } = data;

  // Derive tier from centrality_score
  const withTier = centrality.map((u) => {
    const score = parseFloat(u.centralityScore || 0);
    let tier;
    if (score >= 100) tier = 'High Influence';
    else if (score >= 40) tier = 'Medium Influence';
    else if (score >= 10) tier = 'Low Influence';
    else tier = 'Peripheral';
    return { ...u, tier };
  });

  // Tier distribution doughnut
  const tierMap = {};
  withTier.forEach((u) => {
    tierMap[u.tier] = (tierMap[u.tier] || 0) + 1;
  });

  const tierChartData = Object.keys(tierMap).length
    ? {
        labels: Object.keys(tierMap),
        datasets: [
          {
            data: Object.values(tierMap),
            backgroundColor: isDark
              ? ['#a78bfa', '#34d399', '#fb923c', '#60a5fa']
              : ['#7c3aed', '#059669', '#d97706', '#2563eb'],
            borderWidth: 2,
          },
        ],
      }
    : null;

  // Top 10 by followers (in_degree)
  const top10ByFollowers = [...withTier]
    .sort((a, b) => parseInt(b.inDegree || 0) - parseInt(a.inDegree || 0))
    .slice(0, 10);

  const followersBarData = top10ByFollowers.length
    ? {
        labels: top10ByFollowers.map((u) => u.username || u.name || '—'),
        datasets: [
          {
            label: 'Followers',
            data: top10ByFollowers.map((u) => parseInt(u.inDegree || 0)),
            backgroundColor: secondary(isDark),
            borderRadius: 6,
          },
        ],
      }
    : null;

  // Network density distribution — bucket users by connection count (total_degree)
  const densityLabels = ['0', '1–4', '5–9', '10–19', '20–49', '50–99', '100+'];
  const densityCounts = [
    withTier.filter((u) => parseInt(u.totalDegree || 0) === 0).length,
    withTier.filter((u) => parseInt(u.totalDegree || 0) >= 1 && parseInt(u.totalDegree || 0) < 5)
      .length,
    withTier.filter((u) => parseInt(u.totalDegree || 0) >= 5 && parseInt(u.totalDegree || 0) < 10)
      .length,
    withTier.filter((u) => parseInt(u.totalDegree || 0) >= 10 && parseInt(u.totalDegree || 0) < 20)
      .length,
    withTier.filter((u) => parseInt(u.totalDegree || 0) >= 20 && parseInt(u.totalDegree || 0) < 50)
      .length,
    withTier.filter((u) => parseInt(u.totalDegree || 0) >= 50 && parseInt(u.totalDegree || 0) < 100)
      .length,
    withTier.filter((u) => parseInt(u.totalDegree || 0) >= 100).length,
  ];

  const densityDistData = {
    labels: densityLabels,
    datasets: [
      {
        label: 'Users',
        data: densityCounts,
        backgroundColor: accent(isDark),
        borderRadius: 6,
      },
    ],
  };

  // Top 10 by centrality_score
  const top10Central = [...withTier]
    .sort((a, b) => parseFloat(b.centralityScore || 0) - parseFloat(a.centralityScore || 0))
    .slice(0, 10);

  const centralityBarData = top10Central.length
    ? {
        labels: top10Central.map((u) => u.username || u.name || '—'),
        datasets: [
          {
            label: 'Centrality Score',
            data: top10Central.map((u) => parseFloat(u.centralityScore || 0).toFixed(1)),
            backgroundColor: accent(isDark),
            borderRadius: 6,
          },
        ],
      }
    : null;

  // Network stats — actual field names from backend
  const totalUsers = parseInt(overview.totalUsers) || centrality.length;
  const totalConnections = parseInt(overview.totalConnections) || 0;
  const density = overview.networkDensityPct
    ? `${parseFloat(overview.networkDensityPct).toFixed(4)}%`
    : '—';
  const networkHealth = overview.networkHealth || '—';

  // Centrality table
  const centralityColumns = [
    { key: 'username', label: 'User', width: '22%' },
    { key: 'tier', label: 'Influence Tier', width: '20%' },
    { key: 'score', label: 'Centrality Score', width: '18%' },
    { key: 'followers', label: 'Followers', width: '15%' },
    { key: 'following', label: 'Following', width: '15%' },
    { key: 'mutual', label: 'Mutual', width: '10%' },
  ];

  const centralityTableData = top10Central.map((u) => ({
    username: u.username || u.name || '—',
    tier: u.tier,
    score: parseFloat(u.centralityScore || 0).toFixed(1),
    followers: parseInt(u.inDegree) || 0,
    following: parseInt(u.outDegree) || 0,
    mutual: parseInt(u.mutualConnections) || 0,
  }));

  return (
    <div className="space-y-6">
      <ViewHeader
        title="Network Analytics"
        subtitle="Follow network structure, density, and user centrality scores"
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          icon="👥"
          label="Network Users"
          value={totalUsers}
          description="Total users"
          color="blue"
        />
        <StatCard
          icon="🔗"
          label="Connections"
          value={totalConnections}
          description="Follow relationships"
          color="green"
        />
        <StatCard
          icon="📊"
          label="Network Density"
          value={density}
          description="Connection density %"
          color="purple"
        />
        <StatCard
          icon="💚"
          label="Network Health"
          value={networkHealth}
          description={overview.networkType || 'Overall status'}
          color="orange"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {tierChartData && (
          <ChartCard
            title="Influence Tier Distribution"
            subtitle="Users by centrality score range"
            nerdPanel={
              isNerdMode && (
                <NerdPanel
                  inline
                  info={{
                    title: 'Influence Tier Distribution',
                    description:
                      'Per-user in-degree and out-degree centrality — identifies network hubs.',
                    ...NERD_SQL.networkCentrality,
                  }}
                  responseTime={nerdStats.centrality?.responseTime}
                  rowCount={nerdStats.centrality?.rowCount}
                />
              )
            }
          >
            <ThemedDoughnutChart data={tierChartData} />
          </ChartCard>
        )}

        {followersBarData && (
          <ChartCard
            title="Top 10 Influencers by Followers"
            subtitle="Users with the most followers (in-degree)"
            nerdPanel={
              isNerdMode && (
                <NerdPanel
                  inline
                  info={{
                    title: 'Top 10 Influencers by Followers',
                    description:
                      'Per-user in-degree and out-degree centrality — identifies network hubs.',
                    ...NERD_SQL.networkCentrality,
                  }}
                  responseTime={nerdStats.centrality?.responseTime}
                  rowCount={nerdStats.centrality?.rowCount}
                />
              )
            }
          >
            <ThemedBarChart
              data={followersBarData}
              options={{ plugins: { legend: { display: false } } }}
            />
          </ChartCard>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard
          title="Network Density Distribution"
          subtitle="How many connections each user has"
          nerdPanel={
            isNerdMode && (
              <NerdPanel
                inline
                info={{
                  title: 'Network Density Distribution',
                  description:
                    'Per-user in-degree and out-degree centrality — identifies network hubs.',
                  ...NERD_SQL.networkCentrality,
                }}
                responseTime={nerdStats.centrality?.responseTime}
                rowCount={nerdStats.centrality?.rowCount}
              />
            )
          }
        >
          <ThemedBarChart
            data={densityDistData}
            options={{
              plugins: { legend: { display: false } },
              scales: {
                x: { title: { display: true, text: 'Connections' } },
                y: { title: { display: true, text: 'Users' }, beginAtZero: true },
              },
            }}
          />
        </ChartCard>

        {centralityBarData && (
          <ChartCard
            title="Top Users by Centrality Score"
            subtitle="Weighted: followers × 3 + posts × 2 + engagement × 0.5"
            nerdPanel={
              isNerdMode && (
                <NerdPanel
                  inline
                  info={{
                    title: 'Top Users by Centrality Score',
                    description:
                      'Per-user in-degree and out-degree centrality — identifies network hubs.',
                    ...NERD_SQL.networkCentrality,
                  }}
                  responseTime={nerdStats.centrality?.responseTime}
                  rowCount={nerdStats.centrality?.rowCount}
                />
              )
            }
          >
            <ThemedBarChart
              data={centralityBarData}
              options={{ plugins: { legend: { display: false } } }}
            />
          </ChartCard>
        )}
      </div>

      {centralityTableData.length > 0 && (
        <ChartCard
          title="Top Central Users"
          subtitle="Top 10 by centrality score"
          height="auto"
          nerdPanel={
            isNerdMode && (
              <NerdPanel
                inline
                info={{
                  title: 'Top Central Users',
                  description:
                    'Per-user in-degree and out-degree centrality — identifies network hubs.',
                  ...NERD_SQL.networkCentrality,
                }}
                responseTime={nerdStats.centrality?.responseTime}
                rowCount={nerdStats.centrality?.rowCount}
              />
            )
          }
        >
          <DataTable
            columns={centralityColumns}
            data={centralityTableData}
            emptyMessage="No centrality data"
          />
        </ChartCard>
      )}
    </div>
  );
};

export default NetworkAnalytics;
