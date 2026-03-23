// @author Nishitha Thatha Anil
import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import ForceGraph2D from 'react-force-graph-2d';
import { useTheme } from '../../../../context/ThemeContext';
import { analyticsAPI } from '../../../../services/api';
import StatCard from '../../../../components/advanced-analytics/cards/StatCard';
import ChartCard from '../../../../components/advanced-analytics/cards/ChartCard';
import ThemedBarChart from '../../../../components/advanced-analytics/charts/ThemedBarChart';
import DataTable from '../../../../components/advanced-analytics/tables/DataTable';
import LoadingState from '../../../../components/advanced-analytics/common/LoadingState';
import ErrorState from '../../../../components/advanced-analytics/common/ErrorState';
import EmptyState from '../../../../components/advanced-analytics/common/EmptyState';
import ViewHeader from '../../../../components/advanced-analytics/common/ViewHeader';
import SectionCard from '../../../../components/advanced-analytics/common/SectionCard';
import NerdPanel from '../../../../components/common/NerdPanel';
import useNerdStats from '../../../../hooks/useNerdStats';
import { useAnalyticsView } from '../../../../hooks/useAnalyticsView';
import { accent, secondary } from '../../../../utils/chartColors';

/**
 * Network Graph View
 * Social network analysis and influencer metrics
 */

// ─── colour helpers ───────────────────────────────────────────────────────────

const USER_TYPE_COLORS = {
  individual: '#3b82f6',
  company: '#f59e0b',
  ngo: '#34d399',
  other: '#a78bfa',
};
const USER_TYPE_COLORS_DARK = {
  individual: '#60a5fa',
  company: '#fbbf24',
  ngo: '#6ee7b7',
  other: '#c4b5fd',
};

function sdgPointsColor(points, isDark) {
  const p = parseInt(points) || 0;
  if (p >= 500) return '#f59e0b';
  if (p >= 200) return '#f97316';
  if (p >= 100) return '#a78bfa';
  if (p >= 50) return isDark ? '#60a5fa' : '#3b82f6';
  return isDark ? '#475569' : '#94a3b8';
}

function followerTierColor(in_degree, isDark) {
  const deg = parseInt(in_degree) || 0;
  if (deg >= 20) return '#f59e0b';
  if (deg >= 10) return '#a78bfa';
  if (deg >= 4) return '#34d399';
  return isDark ? '#60a5fa' : '#3b82f6';
}

function userTypeKey(t) {
  if (!t) return 'other';
  const l = t.toLowerCase();
  if (l.includes('individual') || l.includes('person')) return 'individual';
  if (l.includes('company') || l.includes('organization') || l.includes('org')) return 'company';
  if (l.includes('ngo') || l.includes('non')) return 'ngo';
  return 'other';
}

// ─────────────────────────────────────────────────────────────────────────────

const NetworkGraph = () => {
  const { colors, isDark } = useTheme();
  const { isNerdMode } = useNerdStats();

  // ── primary metrics via hook ───────────────────────────────────────────────
  const {
    loading,
    error,
    data: networkData,
    nerdStats,
    refetch: fetchNetworkData,
  } = useAnalyticsView(async () => {
    const t0 = Date.now();
    const followNetwork = await analyticsAPI.getFollowNetworkMetrics();
    const elapsed = Date.now() - t0;
    return {
      data: { network: followNetwork.data },
      nerdStats: { network: { responseTime: elapsed, rowCount: 1 } },
    };
  });

  // ── graph-specific state (kept as useState — separate from primary fetch) ──
  const [graphData, setGraphData] = useState(null); // { nodes, links }
  const [rawLinks, setRawLinks] = useState([]); // original full edge list
  const [graphNerdStats, setGraphNerdStats] = useState({});
  const [graphLoading, setGraphLoading] = useState(true);

  // ── graph interaction ─────────────────────────────────────────────────────
  const graphRef = useRef();
  const highlightNodesRef = useRef(new Set());
  const highlightLinksRef = useRef(new Set());
  const pinnedNodesRef = useRef(new Set()); // D: pinned node ids
  const [hoverNode, setHoverNode] = useState(null);
  const [selectedNode, setSelectedNode] = useState(null);

  // ── search ────────────────────────────────────────────────────────────────
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);

  // ── A: filter by user type ────────────────────────────────────────────────
  const [activeTypes, setActiveTypes] = useState(
    new Set(['individual', 'company', 'ngo', 'other']),
  );

  // ── B: colour mode ────────────────────────────────────────────────────────
  // 'tier' | 'usertype' | 'sdgpoints'
  const [colorMode, setColorMode] = useState('tier');

  // ── C: freeze / re-run ───────────────────────────────────────────────────
  const [frozen, setFrozen] = useState(false);

  // ── E: mutual-only filter ────────────────────────────────────────────────
  const [mutualOnly, setMutualOnly] = useState(false);

  // ── F: side panel ────────────────────────────────────────────────────────
  const [panelNode, setPanelNode] = useState(null);

  // ─── fetch graph data ─────────────────────────────────────────────────────

  useEffect(() => {
    const fetchGraphData = async () => {
      try {
        setGraphLoading(true);
        const t0 = Date.now();
        const res = await analyticsAPI.getNetworkGraphData(80);
        const elapsed = Date.now() - t0;
        setGraphNerdStats({ graph: { responseTime: elapsed, rowCount: (res.data || []).length } });
        const { nodes, edges } = res.data || {};
        if (nodes && nodes.length) {
          const nodesCopy = nodes.map((n) => ({ ...n }));
          const linksCopy = (edges || []).map((e) => ({ source: e.source, target: e.target }));
          setRawLinks(linksCopy);
          setGraphData({ nodes: nodesCopy, links: linksCopy });
        }
      } catch (err) {
        console.error('Error fetching graph data:', err);
      } finally {
        setGraphLoading(false);
      }
    };
    fetchGraphData();
  }, []);

  // ─── A + E: filtered graph data ───────────────────────────────────────────

  const filteredGraphData = useMemo(() => {
    if (!graphData) return null;

    // A: filter nodes by active user types
    const visibleNodes = graphData.nodes.filter((n) => activeTypes.has(userTypeKey(n.userType)));
    const visibleIds = new Set(visibleNodes.map((n) => n.id));

    // E: mutual-only — keep only edges that have a reverse edge
    let links = rawLinks.filter((l) => {
      const src = typeof l.source === 'object' ? l.source.id : l.source;
      const tgt = typeof l.target === 'object' ? l.target.id : l.target;
      return visibleIds.has(src) && visibleIds.has(tgt);
    });

    if (mutualOnly) {
      const edgeSet = new Set(
        links.map((l) => {
          const s = typeof l.source === 'object' ? l.source.id : l.source;
          const t = typeof l.target === 'object' ? l.target.id : l.target;
          return `${s}-${t}`;
        }),
      );
      links = links.filter((l) => {
        const s = typeof l.source === 'object' ? l.source.id : l.source;
        const t = typeof l.target === 'object' ? l.target.id : l.target;
        return edgeSet.has(`${t}-${s}`);
      });
    }

    return { nodes: visibleNodes, links };
  }, [graphData, rawLinks, activeTypes, mutualOnly]);

  // ─── B: node colour ───────────────────────────────────────────────────────

  const nodeColor = useCallback(
    (node) => {
      const dimmed = highlightNodesRef.current.size && !highlightNodesRef.current.has(node);
      if (dimmed) return isDark ? '#1e293b' : '#e2e8f0';

      if (colorMode === 'usertype') {
        const palette = isDark ? USER_TYPE_COLORS_DARK : USER_TYPE_COLORS;
        return palette[userTypeKey(node.userType)] || palette.other;
      }
      if (colorMode === 'sdgpoints') return sdgPointsColor(node.sdgPoints, isDark);
      return followerTierColor(node.inDegree, isDark);
    },
    [isDark, colorMode],
  );

  const linkColor = useCallback(
    (link) => {
      if (highlightLinksRef.current.has(link)) return isDark ? '#f59e0b' : '#d97706';
      return isDark ? 'rgba(148,163,184,0.18)' : 'rgba(100,116,139,0.12)';
    },
    [isDark],
  );

  // ─── hover ────────────────────────────────────────────────────────────────

  const buildNeighbourHighlight = useCallback((node, data) => {
    highlightNodesRef.current = new Set();
    highlightLinksRef.current = new Set();
    if (!node || !data) return;
    highlightNodesRef.current.add(node);
    data.links.forEach((link) => {
      const src = link.source?.id ?? link.source;
      const tgt = link.target?.id ?? link.target;
      if (src === node.id || tgt === node.id) {
        highlightLinksRef.current.add(link);
        const otherId = src === node.id ? tgt : src;
        const other = data.nodes.find((n) => n.id === otherId);
        if (other) highlightNodesRef.current.add(other);
      }
    });
  }, []);

  const handleNodeHover = useCallback(
    (node) => {
      if (!node) {
        highlightNodesRef.current = new Set();
        highlightLinksRef.current = new Set();
      } else {
        buildNeighbourHighlight(node, filteredGraphData);
      }
      setHoverNode(node || null);
    },
    [filteredGraphData, buildNeighbourHighlight],
  );

  // ─── D: click = zoom; shift+click = pin/unpin ────────────────────────────

  const handleNodeClick = useCallback(
    (node, event) => {
      if (event?.shiftKey) {
        // Pin / unpin
        if (pinnedNodesRef.current.has(node.id)) {
          pinnedNodesRef.current.delete(node.id);
          node.fx = undefined;
          node.fy = undefined;
        } else {
          pinnedNodesRef.current.add(node.id);
          node.fx = node.x;
          node.fy = node.y;
        }
        return;
      }
      // Normal click: select + zoom + open side panel
      setSelectedNode((prev) => (prev?.id === node.id ? null : node));
      setPanelNode(node);
      buildNeighbourHighlight(node, filteredGraphData);
      if (graphRef.current) {
        graphRef.current.centerAt(node.x, node.y, 600);
        graphRef.current.zoom(4, 600);
      }
    },
    [filteredGraphData, buildNeighbourHighlight],
  );

  // ─── C: freeze / re-run ──────────────────────────────────────────────────

  const toggleFreeze = useCallback(() => {
    if (!graphRef.current) return;
    if (frozen) {
      graphRef.current.d3ReheatSimulation();
      setFrozen(false);
    } else {
      // cooldownTicks=0 pauses the engine on next tick
      graphRef.current.pauseAnimation();
      setFrozen(true);
    }
  }, [frozen]);

  const rerunLayout = useCallback(() => {
    if (!graphRef.current) return;
    graphRef.current.resumeAnimation();
    graphRef.current.d3ReheatSimulation();
    setFrozen(false);
  }, []);

  // ─── search ───────────────────────────────────────────────────────────────

  const handleSearch = useCallback(
    (q) => {
      setSearchQuery(q);
      if (!q.trim() || !filteredGraphData) {
        setSearchResults([]);
        return;
      }
      const lower = q.toLowerCase();
      setSearchResults(
        filteredGraphData.nodes
          .filter((n) => (n.username || '').toLowerCase().includes(lower))
          .slice(0, 8),
      );
    },
    [filteredGraphData],
  );

  const handleSearchSelect = useCallback(
    (node) => {
      setSearchQuery(node.username);
      setSearchResults([]);
      buildNeighbourHighlight(node, filteredGraphData);
      setSelectedNode(node);
      setPanelNode(node);
      if (graphRef.current) {
        graphRef.current.centerAt(node.x, node.y, 600);
        graphRef.current.zoom(4, 600);
      }
    },
    [filteredGraphData, buildNeighbourHighlight],
  );

  // ─── A: toggle user type filter ──────────────────────────────────────────

  const toggleType = useCallback((type) => {
    setActiveTypes((prev) => {
      const next = new Set(prev);
      if (next.has(type)) {
        if (next.size === 1) return prev; // keep at least one
        next.delete(type);
      } else {
        next.add(type);
      }
      return next;
    });
  }, []);

  // ─── legend for current colour mode ──────────────────────────────────────

  const legendItems = useMemo(() => {
    if (colorMode === 'usertype')
      return [
        {
          color: (isDark ? USER_TYPE_COLORS_DARK : USER_TYPE_COLORS).individual,
          label: 'Individual',
        },
        { color: (isDark ? USER_TYPE_COLORS_DARK : USER_TYPE_COLORS).company, label: 'Company' },
        { color: (isDark ? USER_TYPE_COLORS_DARK : USER_TYPE_COLORS).ngo, label: 'NGO' },
        { color: (isDark ? USER_TYPE_COLORS_DARK : USER_TYPE_COLORS).other, label: 'Other' },
      ];
    if (colorMode === 'sdgpoints')
      return [
        { color: '#f59e0b', label: '500+ pts' },
        { color: '#f97316', label: '200–499' },
        { color: '#a78bfa', label: '100–199' },
        { color: isDark ? '#60a5fa' : '#3b82f6', label: '50–99' },
        { color: isDark ? '#475569' : '#94a3b8', label: '<50' },
      ];
    return [
      { color: '#f59e0b', label: '20+ followers' },
      { color: '#a78bfa', label: '10–19' },
      { color: '#34d399', label: '4–9' },
      { color: isDark ? '#60a5fa' : '#3b82f6', label: '0–3' },
    ];
  }, [colorMode, isDark]);

  // ─── side panel — neighbour list for selected node ───────────────────────

  const panelNeighbours = useMemo(() => {
    if (!panelNode || !filteredGraphData) return [];
    const neighbours = [];
    filteredGraphData.links.forEach((link) => {
      const src = link.source?.id ?? link.source;
      const tgt = link.target?.id ?? link.target;
      if (src === panelNode.id) {
        const n = filteredGraphData.nodes.find((x) => x.id === tgt);
        if (n) neighbours.push({ node: n, dir: 'following' });
      } else if (tgt === panelNode.id) {
        const n = filteredGraphData.nodes.find((x) => x.id === src);
        if (n) neighbours.push({ node: n, dir: 'follower' });
      }
    });
    return neighbours;
  }, [panelNode, filteredGraphData]);

  // ─── guards ───────────────────────────────────────────────────────────────

  if (loading) return <LoadingState message="Loading network metrics..." />;
  if (error) return <ErrorState error={error} onRetry={fetchNetworkData} />;
  if (!networkData)
    return (
      <EmptyState
        title="No Network Data"
        message="Social network data is not available at this time."
      />
    );

  // ─── derived display data ─────────────────────────────────────────────────

  const { network } = networkData;
  const stats = network?.networkStats || {};
  const topInfluencers = Array.isArray(network?.topInfluencers) ? network.topInfluencers : [];
  const mostActive = Array.isArray(network?.mostActiveFollowers) ? network.mostActiveFollowers : [];

  const userMap = {};
  topInfluencers.forEach((u) => {
    userMap[u.id] = { ...u, followers: parseInt(u.followerCount) || 0, following: 0 };
  });
  mostActive.forEach((u) => {
    if (userMap[u.id]) userMap[u.id].following = parseInt(u.followingCount) || 0;
    else userMap[u.id] = { ...u, followers: 0, following: parseInt(u.followingCount) || 0 };
  });
  const mergedUsers = Object.values(userMap).map((u) => ({
    ...u,
    total_connections: u.followers + u.following,
  }));

  const influencersChartData = {
    labels: topInfluencers.slice(0, 10).map((u) => u.username || u.name || `User ${u.id}`),
    datasets: [
      {
        label: 'Followers',
        data: topInfluencers.slice(0, 10).map((u) => parseInt(u.followerCount) || 0),
        backgroundColor: accent(isDark),
        borderRadius: 6,
      },
    ],
  };
  const mostActiveChartData = {
    labels: mostActive.slice(0, 10).map((u) => u.username || u.name || `User ${u.id}`),
    datasets: [
      {
        label: 'Following',
        data: mostActive.slice(0, 10).map((u) => parseInt(u.followingCount) || 0),
        backgroundColor: secondary(isDark),
        borderRadius: 6,
      },
    ],
  };
  const densityLabels = ['0', '1–4', '5–9', '10–19', '20–49', '50+'];
  const densityCounts = [
    mergedUsers.filter((u) => u.totalConnections === 0).length,
    mergedUsers.filter((u) => u.totalConnections >= 1 && u.totalConnections < 5).length,
    mergedUsers.filter((u) => u.totalConnections >= 5 && u.totalConnections < 10).length,
    mergedUsers.filter((u) => u.totalConnections >= 10 && u.totalConnections < 20).length,
    mergedUsers.filter((u) => u.totalConnections >= 20 && u.totalConnections < 50).length,
    mergedUsers.filter((u) => u.totalConnections >= 50).length,
  ];
  const networkDensityData = {
    labels: densityLabels,
    datasets: [
      {
        label: 'Users',
        data: densityCounts,
        borderRadius: 6,
        backgroundColor: isDark
          ? ['#a78bfa', '#34d399', '#fbbf24', '#60a5fa', '#f87171', '#ec4899']
          : ['#3b82f6', '#10b981', '#f59e0b', '#2563eb', '#ef4444', '#db2777'],
      },
    ],
  };
  const totalConnections = parseInt(stats.totalFollows) || 0;
  const networkDensityPct =
    stats.networkDensity != null ? `${parseFloat(stats.networkDensity).toFixed(4)}%` : '—';
  const avgConnections =
    stats.totalUsers && stats.totalFollows
      ? ((parseInt(stats.totalFollows) / parseInt(stats.totalUsers)) * 2).toFixed(1)
      : '—';
  const topUser = topInfluencers[0];

  const influencerColumns = [
    { key: 'rank', label: 'Rank', width: '10%' },
    { key: 'username', label: 'User', width: '30%' },
    { key: 'followers', label: 'Followers', width: '20%' },
    { key: 'following', label: 'Following', width: '20%' },
    { key: 'ratio', label: 'F/F Ratio', width: '20%' },
  ];
  const influencerTableData = topInfluencers.map((user, idx) => {
    const followingCount = userMap[user.id]?.following || 0;
    const followerCount = parseInt(user.followerCount) || 0;
    return {
      rank: idx + 1,
      username: user.username || user.name || `User ${user.id}`,
      followers: followerCount,
      following: followingCount,
      ratio: followingCount > 0 ? (followerCount / followingCount).toFixed(2) : '—',
    };
  });

  // ─── shared button class ─────────────────────────────────────────────────
  const btnBase = `px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${isDark ? 'bg-slate-700 hover:bg-slate-600 text-slate-200' : 'bg-gray-200 hover:bg-gray-300 text-gray-700'}`;
  const btnActive = `px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${isDark ? 'bg-blue-600 hover:bg-blue-500 text-white' : 'bg-blue-500 hover:bg-blue-600 text-white'}`;

  // ─── render ───────────────────────────────────────────────────────────────

  return (
    <div className="space-y-6">
      <ViewHeader title="Network Graph" subtitle="Social network analysis and influencer metrics" />

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          label="Total Connections"
          value={totalConnections}
          icon="🔗"
          description="Follow relationships"
        />
        <StatCard
          label="Network Density"
          value={networkDensityPct}
          icon="📊"
          description="Connection ratio"
        />
        <StatCard label="Avg Connections" value={avgConnections} icon="👥" description="Per user" />
        <StatCard
          label="Top Influencer"
          value={topUser?.username || topUser?.name || 'N/A'}
          icon="🌟"
          description={`${parseInt(topUser?.followerCount) || 0} followers`}
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard
          title="Top 10 Influencers by Followers"
          subtitle="Users with the most followers"
          nerdPanel={
            isNerdMode && (
              <NerdPanel
                inline
                info={{
                  title: 'Top 10 Influencers by Followers',
                  endpoint: '/api/analytics/community/network-metrics',
                  params: {},
                  description:
                    'Aggregate follow network statistics — total connections, avg following per user.',
                  sql: `SELECT
  COUNT(DISTINCT follower_id) AS total_followers,
  COUNT(DISTINCT following_id) AS total_following,
  COUNT(*) AS total_connections,
  ROUND(COUNT(*)::numeric / NULLIF(COUNT(DISTINCT follower_id),0), 2) AS avg_following_per_user
FROM "Follow"`,
                  sqlParams: [],
                  cacheHeader: 'public, max-age=60, stale-while-revalidate=300',
                }}
                responseTime={nerdStats.network?.responseTime}
                rowCount={nerdStats.network?.rowCount}
              />
            )
          }
        >
          <ThemedBarChart
            data={influencersChartData}
            options={{
              indexAxis: 'y',
              plugins: { legend: { display: false } },
              scales: { x: { beginAtZero: true } },
            }}
          />
        </ChartCard>
        <ChartCard
          title="Most Active (Following)"
          subtitle="Users following the most others"
          nerdPanel={
            isNerdMode && (
              <NerdPanel
                inline
                info={{
                  title: 'Most Active (Following)',
                  endpoint: '/api/analytics/community/network-metrics',
                  params: {},
                  description:
                    'Aggregate follow network statistics — total connections, avg following per user.',
                  sql: `SELECT
  COUNT(DISTINCT follower_id) AS total_followers,
  COUNT(DISTINCT following_id) AS total_following,
  COUNT(*) AS total_connections,
  ROUND(COUNT(*)::numeric / NULLIF(COUNT(DISTINCT follower_id),0), 2) AS avg_following_per_user
FROM "Follow"`,
                  sqlParams: [],
                  cacheHeader: 'public, max-age=60, stale-while-revalidate=300',
                }}
                responseTime={nerdStats.network?.responseTime}
                rowCount={nerdStats.network?.rowCount}
              />
            )
          }
        >
          <ThemedBarChart
            data={mostActiveChartData}
            options={{
              indexAxis: 'y',
              plugins: { legend: { display: false } },
              scales: { x: { beginAtZero: true } },
            }}
          />
        </ChartCard>
      </div>

      <ChartCard
        title="Network Density Distribution"
        subtitle="Users bucketed by total connections"
        nerdPanel={
          isNerdMode && (
            <NerdPanel
              inline
              info={{
                title: 'Network Density Distribution',
                endpoint: '/api/analytics/community/network-graph',
                params: { limit: 80 },
                description:
                  'Follow edges (source→target) for the top 80 most-connected users — feeds force graph.',
                sql: `SELECT f.followerId AS source, f.followingId AS target,
  u_from.username AS source_username,
  u_to.username AS target_username,
  u_from.sdgPoints AS source_points
FROM "Follow" f
JOIN "User" u_from ON u_from.id=f.followerId
JOIN "User" u_to ON u_to.id=f.followingId
ORDER BY u_from.sdgPoints DESC LIMIT $1`,
                sqlParams: [80],
                cacheHeader: 'public, max-age=60, stale-while-revalidate=300',
              }}
              responseTime={graphNerdStats.graph?.responseTime}
              rowCount={graphNerdStats.graph?.rowCount}
            />
          )
        }
      >
        <ThemedBarChart
          data={networkDensityData}
          options={{
            plugins: { legend: { display: false } },
            scales: {
              y: { beginAtZero: true, title: { display: true, text: 'Users' } },
              x: { title: { display: true, text: 'Connections' } },
            },
          }}
        />
      </ChartCard>

      {/* ── Interactive Network Graph ── */}
      <div className={`${colors.card} rounded-2xl overflow-hidden`}>
        {/* ── Header row ── */}
        <div className="px-6 pt-5 pb-3 space-y-3">
          <div className="flex items-start justify-between flex-wrap gap-3">
            <div>
              <h3 className={`text-base font-semibold ${colors.textPrimary}`}>
                Interactive Network Graph
              </h3>
              <p className={`text-xs mt-0.5 ${colors.textSecondary}`}>
                Top 80 · Hover = highlight · Click = zoom+panel · Shift+Click = pin · Scroll = zoom
              </p>
            </div>

            {/* Search */}
            {filteredGraphData && (
              <div className="relative">
                <div
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-lg
                  ${isDark ? 'bg-slate-700 ring-1 ring-slate-600' : 'bg-white ring-1 ring-gray-200'}`}
                >
                  <svg
                    className={`w-3.5 h-3.5 flex-shrink-0 ${colors.textSecondary}`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                    />
                  </svg>
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => handleSearch(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Escape') {
                        setSearchQuery('');
                        setSearchResults([]);
                      }
                      if (e.key === 'Enter' && searchResults.length > 0)
                        handleSearchSelect(searchResults[0]);
                    }}
                    placeholder="Search user…"
                    className={`w-40 text-xs bg-transparent outline-none ${colors.textPrimary} placeholder-gray-400`}
                  />
                  {searchQuery && (
                    <button
                      onClick={() => {
                        setSearchQuery('');
                        setSearchResults([]);
                      }}
                      className={colors.textSecondary}
                    >
                      <svg
                        className="w-3 h-3"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M6 18L18 6M6 6l12 12"
                        />
                      </svg>
                    </button>
                  )}
                </div>
                {searchResults.length > 0 && (
                  <div
                    className={`absolute top-full mt-1 left-0 w-56 rounded-lg shadow-lg z-20 overflow-hidden
                    ${isDark ? 'bg-slate-800 ring-1 ring-slate-600' : 'bg-white ring-1 ring-gray-200'}`}
                  >
                    {searchResults.map((node) => (
                      <button
                        key={node.id}
                        onClick={() => handleSearchSelect(node)}
                        className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between gap-3
                          ${isDark ? 'hover:bg-slate-700' : 'hover:bg-gray-50'} transition-colors`}
                      >
                        <span className={`font-medium truncate ${colors.textPrimary}`}>
                          {node.username}
                        </span>
                        <span className={`flex-shrink-0 ${colors.textSecondary}`}>
                          {node.inDegree} followers
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* ── Control bar ── */}
          {filteredGraphData && (
            <div className="flex flex-wrap items-center gap-2">
              {/* A: User-type filter pills */}
              <span className={`text-xs font-medium ${colors.textSecondary} mr-1`}>Filter:</span>
              {[
                {
                  type: 'individual',
                  label: 'Individual',
                  color: isDark ? USER_TYPE_COLORS_DARK.individual : USER_TYPE_COLORS.individual,
                },
                {
                  type: 'company',
                  label: 'Company',
                  color: isDark ? USER_TYPE_COLORS_DARK.company : USER_TYPE_COLORS.company,
                },
                {
                  type: 'ngo',
                  label: 'NGO',
                  color: isDark ? USER_TYPE_COLORS_DARK.ngo : USER_TYPE_COLORS.ngo,
                },
                {
                  type: 'other',
                  label: 'Other',
                  color: isDark ? USER_TYPE_COLORS_DARK.other : USER_TYPE_COLORS.other,
                },
              ].map(({ type, label, color }) => (
                <button
                  key={type}
                  onClick={() => toggleType(type)}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border transition-all
                    ${
                      activeTypes.has(type)
                        ? 'border-transparent text-white'
                        : `${isDark ? 'border-slate-600 text-slate-400' : 'border-gray-300 text-gray-400'} opacity-50`
                    }`}
                  style={activeTypes.has(type) ? { backgroundColor: color } : {}}
                >
                  {label}
                </button>
              ))}

              <div className={`w-px h-4 mx-1 ${isDark ? 'bg-slate-600' : 'bg-gray-300'}`} />

              {/* B: Colour mode */}
              <span className={`text-xs font-medium ${colors.textSecondary} mr-1`}>Colour:</span>
              {[
                { mode: 'tier', label: 'Followers' },
                { mode: 'usertype', label: 'User Type' },
                { mode: 'sdgpoints', label: 'SDG Points' },
              ].map(({ mode, label }) => (
                <button
                  key={mode}
                  onClick={() => setColorMode(mode)}
                  className={colorMode === mode ? btnActive : btnBase}
                >
                  {label}
                </button>
              ))}

              <div className={`w-px h-4 mx-1 ${isDark ? 'bg-slate-600' : 'bg-gray-300'}`} />

              {/* E: Mutual only */}
              <button
                onClick={() => setMutualOnly((v) => !v)}
                className={mutualOnly ? btnActive : btnBase}
              >
                {mutualOnly ? 'Mutual Only' : 'All Edges'}
              </button>

              <div className={`w-px h-4 mx-1 ${isDark ? 'bg-slate-600' : 'bg-gray-300'}`} />

              {/* C: Freeze / Re-run */}
              <button onClick={toggleFreeze} className={frozen ? btnActive : btnBase}>
                {frozen ? 'Frozen' : 'Freeze'}
              </button>
              {frozen && (
                <button onClick={rerunLayout} className={btnBase}>
                  Re-run
                </button>
              )}
            </div>
          )}

          {/* Legend — updates per colour mode */}
          <div className="flex flex-wrap gap-x-4 gap-y-1 pt-1">
            {legendItems.map(({ color, label }) => (
              <div key={label} className="flex items-center gap-1.5">
                <span
                  className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                  style={{ backgroundColor: color }}
                />
                <span className={`text-xs ${colors.textSecondary}`}>{label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Hover tooltip */}
        {hoverNode && (
          <div
            className={`mx-6 mb-2 px-4 py-2 rounded-lg text-xs flex flex-wrap gap-x-5 gap-y-1
            ${colors.inlineCard}`}
          >
            <span className={`font-semibold ${colors.textPrimary}`}>{hoverNode.username}</span>
            <span className={colors.textSecondary}>
              Followers: <strong>{hoverNode.inDegree}</strong>
            </span>
            <span className={colors.textSecondary}>
              Following: <strong>{hoverNode.outDegree}</strong>
            </span>
            <span className={colors.textSecondary}>
              SDG Points: <strong>{hoverNode.sdgPoints}</strong>
            </span>
            <span className={colors.textSecondary}>
              Type: <strong>{hoverNode.userType || '—'}</strong>
            </span>
          </div>
        )}

        {/* Graph + side panel wrapper */}
        <div className="flex">
          {/* Graph canvas */}
          <div
            className={`relative flex-1 ${isDark ? 'bg-slate-800/50' : 'bg-gray-50/80'}`}
            style={{ height: 540 }}
          >
            {graphLoading && (
              <div className="absolute inset-0 flex items-center justify-center z-10">
                <div className={`text-sm ${colors.textSecondary}`}>Loading graph…</div>
              </div>
            )}
            {!graphLoading && !filteredGraphData && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className={`text-sm ${colors.textSecondary}`}>No graph data available</div>
              </div>
            )}
            {!graphLoading && filteredGraphData && (
              <ForceGraph2D
                ref={graphRef}
                graphData={filteredGraphData}
                width={undefined}
                height={540}
                backgroundColor="transparent"
                nodeLabel={(node) => `${node.username} · ${node.inDegree} followers`}
                nodeColor={nodeColor}
                nodeRelSize={4}
                nodeVal={(node) => Math.max(1, Math.sqrt(parseInt(node.inDegree) || 1))}
                linkColor={linkColor}
                linkWidth={(link) => (highlightLinksRef.current.has(link) ? 2 : 0.5)}
                linkDirectionalArrowLength={3}
                linkDirectionalArrowRelPos={1}
                linkDirectionalParticles={(link) => (highlightLinksRef.current.has(link) ? 3 : 0)}
                linkDirectionalParticleSpeed={0.005}
                onNodeHover={handleNodeHover}
                onNodeClick={handleNodeClick}
                cooldownTicks={120}
                onEngineStop={() => {
                  graphRef.current?.zoomToFit(400, 40);
                  setFrozen(true);
                }}
                nodeCanvasObjectMode={() => 'after'}
                nodeCanvasObject={(node, ctx, globalScale) => {
                  // D: pin indicator ring
                  if (pinnedNodesRef.current.has(node.id)) {
                    ctx.beginPath();
                    ctx.arc(
                      node.x,
                      node.y,
                      (Math.max(1, Math.sqrt(parseInt(node.inDegree) || 1)) * 4 + 2) / globalScale,
                      0,
                      2 * Math.PI,
                    );
                    ctx.strokeStyle = '#f87171';
                    ctx.lineWidth = 1.5 / globalScale;
                    ctx.stroke();
                  }
                  // label when zoomed in
                  if (globalScale < 2.5) return;
                  const fontSize = 10 / globalScale;
                  ctx.font = `${fontSize}px Sans-Serif`;
                  ctx.fillStyle = isDark ? 'rgba(226,232,240,0.9)' : 'rgba(30,41,59,0.9)';
                  ctx.textAlign = 'center';
                  ctx.fillText(node.username, node.x, node.y + 6 / globalScale + fontSize);
                }}
              />
            )}
          </div>

          {/* F: Side panel */}
          {panelNode && (
            <div
              className={`w-64 flex-shrink-0 border-l flex flex-col overflow-hidden
              ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-200'}`}
              style={{ height: 540 }}
            >
              {/* Panel header */}
              <div
                className={`px-4 py-3 flex items-center justify-between border-b
                ${isDark ? 'border-slate-700' : 'border-gray-200'}`}
              >
                <span className={`text-sm font-semibold truncate ${colors.textPrimary}`}>
                  {panelNode.username}
                </span>
                <button
                  onClick={() => {
                    setPanelNode(null);
                    setSelectedNode(null);
                    highlightNodesRef.current = new Set();
                    highlightLinksRef.current = new Set();
                  }}
                  className={`ml-2 flex-shrink-0 ${colors.textSecondary} hover:${colors.textPrimary}`}
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>

              {/* Stats */}
              <div
                className={`px-4 py-3 border-b space-y-2 ${isDark ? 'border-slate-700' : 'border-gray-200'}`}
              >
                {[
                  { label: 'User Type', value: panelNode.userType || '—' },
                  { label: 'Followers', value: panelNode.inDegree ?? '—' },
                  { label: 'Following', value: panelNode.outDegree ?? '—' },
                  { label: 'SDG Points', value: panelNode.sdgPoints ?? '—' },
                  { label: 'Connections', value: panelNeighbours.length },
                ].map(({ label, value }) => (
                  <div key={label} className="flex justify-between items-center">
                    <span className={`text-xs ${colors.textSecondary}`}>{label}</span>
                    <span className={`text-xs font-semibold ${colors.textPrimary}`}>{value}</span>
                  </div>
                ))}
                {/* D: pin status */}
                <div className="flex justify-between items-center">
                  <span className={`text-xs ${colors.textSecondary}`}>Pinned</span>
                  <span
                    className={`text-xs font-semibold ${pinnedNodesRef.current.has(panelNode.id) ? 'text-red-400' : colors.textPrimary}`}
                  >
                    {pinnedNodesRef.current.has(panelNode.id) ? 'Yes' : 'No'}
                  </span>
                </div>
              </div>

              {/* Neighbour list */}
              <div className="flex-1 overflow-y-auto">
                <div
                  className={`px-4 py-2 text-xs font-semibold sticky top-0 ${isDark ? 'bg-slate-800 text-slate-400' : 'bg-white text-gray-500'}`}
                >
                  Connections ({panelNeighbours.length})
                </div>
                {panelNeighbours.length === 0 && (
                  <div className={`px-4 py-3 text-xs ${colors.textSecondary}`}>
                    No connections in current view
                  </div>
                )}
                {panelNeighbours.map(({ node, dir }) => (
                  <button
                    key={`${node.id}-${dir}`}
                    onClick={() => handleSearchSelect(node)}
                    className={`w-full text-left px-4 py-2 flex items-center justify-between gap-2
                      ${isDark ? 'hover:bg-slate-700' : 'hover:bg-gray-50'} transition-colors`}
                  >
                    <span className={`text-xs font-medium truncate ${colors.textPrimary}`}>
                      {node.username}
                    </span>
                    <span
                      className={`text-xs flex-shrink-0 px-1.5 py-0.5 rounded-full font-medium
                      ${
                        dir === 'follower'
                          ? isDark
                            ? 'bg-blue-900/60 text-blue-300'
                            : 'bg-blue-100 text-blue-700'
                          : isDark
                            ? 'bg-green-900/60 text-green-300'
                            : 'bg-green-100 text-green-700'
                      }`}
                    >
                      {dir === 'follower' ? 'follower' : 'following'}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Bottom toolbar */}
        {filteredGraphData && (
          <div className="px-6 pb-4 pt-2 flex gap-2 flex-wrap items-center">
            <button onClick={() => graphRef.current?.zoomToFit(400, 40)} className={btnBase}>
              Reset Zoom
            </button>
            {selectedNode && (
              <button
                onClick={() => {
                  setSelectedNode(null);
                  setPanelNode(null);
                  highlightNodesRef.current = new Set();
                  highlightLinksRef.current = new Set();
                }}
                className={btnBase}
              >
                Clear Selection
              </button>
            )}
            {pinnedNodesRef.current.size > 0 && (
              <button
                onClick={() => {
                  filteredGraphData.nodes.forEach((n) => {
                    n.fx = undefined;
                    n.fy = undefined;
                  });
                  pinnedNodesRef.current = new Set();
                  graphRef.current?.d3ReheatSimulation();
                  setFrozen(false);
                }}
                className={btnBase}
              >
                Unpin All
              </button>
            )}
            <span className={`ml-auto self-center text-xs ${colors.textSecondary}`}>
              {filteredGraphData.nodes.length} nodes · {filteredGraphData.links.length} edges
              {mutualOnly && ' · mutual only'}
              {frozen && ' · frozen'}
            </span>
          </div>
        )}
      </div>

      {/* Influencer Rankings Table */}
      <ChartCard
        title="Influencer Rankings"
        height="auto"
        nerdPanel={
          isNerdMode && (
            <NerdPanel
              inline
              info={{
                title: 'Influencer Rankings',
                endpoint: '/api/analytics/community/network-metrics',
                params: {},
                description:
                  'Aggregate follow network statistics — total connections, avg following per user.',
                sql: `SELECT
  COUNT(DISTINCT follower_id) AS total_followers,
  COUNT(DISTINCT following_id) AS total_following,
  COUNT(*) AS total_connections,
  ROUND(COUNT(*)::numeric / NULLIF(COUNT(DISTINCT follower_id),0), 2) AS avg_following_per_user
FROM "Follow"`,
                sqlParams: [],
                cacheHeader: 'public, max-age=60, stale-while-revalidate=300',
              }}
              responseTime={nerdStats.network?.responseTime}
              rowCount={nerdStats.network?.rowCount}
            />
          )
        }
      >
        <DataTable
          columns={influencerColumns}
          data={influencerTableData}
          emptyMessage="No influencer data available"
        />
      </ChartCard>

      {/* Network Insights */}
      <SectionCard title="Network Insights">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {
              icon: '🎯',
              title: 'Users Being Followed',
              body: `${parseInt(stats.usersBeingFollowed) || 0} users have at least one follower`,
            },
            {
              icon: '⭐',
              title: 'Active Followers',
              body: `${parseInt(stats.activeFollowers) || 0} users are following others`,
            },
            {
              icon: '🔄',
              title: 'Platform Scale',
              body: `${parseInt(stats.totalUsers) || 0} total users · ${totalConnections} connections`,
            },
          ].map(({ icon, title, body }) => (
            <div key={title} className={`p-4 rounded-lg ${colors.inlineCard}`}>
              <div className="text-2xl mb-2">{icon}</div>
              <div className={`font-semibold ${colors.textPrimary} mb-1`}>{title}</div>
              <div className={`text-sm ${colors.textSecondary}`}>{body}</div>
            </div>
          ))}
        </div>
      </SectionCard>
    </div>
  );
};

export default NetworkGraph;
