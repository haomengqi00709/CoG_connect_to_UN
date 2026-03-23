// @author Nishitha Thatha Anil
import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import SDGCard from '../components/sdg/SDGCard';
import Card from '../components/common/Card';
import SkeletonCard, { SkeletonStatCard } from '../components/common/SkeletonCard';
import LineChart from '../components/charts/LineChart';
import BarChart from '../components/charts/BarChart';
import LiveActivity from '../components/dashboard/LiveActivity';
import NerdPanel from '../components/common/NerdPanel';
import useNerdStats from '../hooks/useNerdStats';
import { useAuth } from '../context/AuthContext';
import { useSDGs } from '../context/SDGContext';
import {
  dashboardAPI,
  userAPI,
  badgeAPI,
  researchAPI,
  subscriptionAPI,
  analyticsAPI,
} from '../services/api';
import { formatNumber, formatDate } from '../utils/formatters';

// ── Skeleton ──────────────────────────────────────────────────────────────────

const DashboardSkeleton = () => (
  <div className="container mx-auto px-4 py-8">
    <div className="mb-8">
      <div className="h-8 w-64 bg-gray-200 rounded animate-skeleton mb-3" />
      <div className="h-4 w-96 bg-gray-200 rounded animate-skeleton" />
    </div>
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <SkeletonStatCard key={i} />
      ))}
    </div>
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
      {[0, 1, 2].map((i) => (
        <SkeletonCard key={i} height="h-40" lines={2} />
      ))}
    </div>
    <div className="h-6 w-48 bg-gray-200 rounded animate-skeleton mb-6" />
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {Array.from({ length: 8 }).map((_, i) => (
        <SkeletonCard key={i} height="h-20" lines={3} />
      ))}
    </div>
  </div>
);

// ── Sub-components ────────────────────────────────────────────────────────────

const BADGE_COLORS = {
  ACHIEVEMENT: 'bg-amber-100 text-amber-700 border-amber-200',
  CHALLENGE: 'bg-blue-100 text-blue-700 border-blue-200',
  SOCIAL: 'bg-green-100 text-green-700 border-green-200',
  SDG: 'bg-purple-100 text-purple-700 border-purple-200',
};
const BADGE_ICON = { ACHIEVEMENT: '⭐', CHALLENGE: '🏆', SOCIAL: '🤝', SDG: '🌍' };

function BadgePill({ badge }) {
  const cls = BADGE_COLORS[badge.category] || BADGE_COLORS.ACHIEVEMENT;
  const icon = BADGE_ICON[badge.category] || '🏅';
  return (
    <span
      title={badge.description}
      className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium border ${cls}`}
    >
      {icon} {badge.name}
    </span>
  );
}

function ResearchCard({ paper }) {
  return (
    <div className="p-4 border border-gray-100 rounded-lg hover:bg-gray-50 hover:border-blue-200 transition-colors">
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm font-semibold text-gray-900 line-clamp-2 flex-1">{paper.title}</p>
        {paper.sdgPrimary && (
          <span
            className="flex-shrink-0 w-5 h-5 rounded-full mt-0.5"
            style={{ backgroundColor: paper.sdgPrimary.color }}
            title={`SDG ${paper.sdgPrimary.sdgNumber}: ${paper.sdgPrimary.name}`}
          />
        )}
      </div>
      {paper.microSummaryGeneral && (
        <p className="text-xs text-gray-500 mt-1 line-clamp-2">{paper.microSummaryGeneral}</p>
      )}
      <div className="flex items-center gap-1.5 mt-2 flex-wrap">
        {paper.topicTags?.slice(0, 3).map((tag) => (
          <span key={tag} className="text-xs px-1.5 py-0.5 bg-blue-50 text-blue-600 rounded">
            {tag}
          </span>
        ))}
        {paper.publishedAt && (
          <span className="text-xs text-gray-400 ml-auto">
            {new Date(paper.publishedAt).toLocaleDateString('en-US', {
              month: 'short',
              year: 'numeric',
            })}
          </span>
        )}
      </div>
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────

const Dashboard = () => {
  const navigate = useNavigate();
  const { isNerdMode } = useNerdStats();
  const { sdgs, loadingSDGs } = useSDGs();
  const { user, isAuthenticated } = useAuth();

  const [summary, setSummary] = useState(null);
  const [trends, setTrends] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [leaderboard, setLeaderboard] = useState([]);
  const [researchFeed, setResearchFeed] = useState([]);
  const [streak, setStreak] = useState(null);
  const [badges, setBadges] = useState([]);
  const [subscriptions, setSubscriptions] = useState([]);
  const [sdgStats, setSdgStats] = useState({}); // sdgNumber → stats from vw_sdg_summary
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [nerdStats, setNerdStats] = useState({});

  useEffect(() => {
    fetchDashboardData();
  }, [isAuthenticated]); // eslint-disable-line

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);
      const t0 = Date.now();

      const [
        summaryRes,
        trendsRes,
        analyticsRes,
        leaderboardRes,
        researchRes,
        streakRes,
        badgesRes,
        subsRes,
        sdgSummaryRes,
      ] = await Promise.all([
        dashboardAPI.getSummary(),
        dashboardAPI.getTrends({ period: 'week' }),
        dashboardAPI.getAnalytics(),
        dashboardAPI.getLeaderboard('challenges', 5),
        researchAPI.getFeed({ limit: 4 }),
        isAuthenticated && user ? userAPI.getStreak(user.id) : Promise.resolve({ success: false }),
        isAuthenticated && user ? badgeAPI.getOwn() : Promise.resolve({ success: false }),
        isAuthenticated && user ? subscriptionAPI.getOwn() : Promise.resolve({ success: false }),
        analyticsAPI.getTopSDGs(17), // all 17 SDGs with per-SDG stats from vw_sdg_summary
      ]);

      const elapsed = Date.now() - t0;

      if (summaryRes?.success) setSummary(summaryRes.data || {});
      if (trendsRes?.success) setTrends(trendsRes.data || []);
      if (analyticsRes?.success) setAnalytics(analyticsRes.data || {});
      if (leaderboardRes?.success) setLeaderboard(leaderboardRes.data || []);
      if (researchRes?.success) setResearchFeed(researchRes.data || []);
      if (streakRes?.success) setStreak(streakRes.data);
      if (badgesRes?.success)
        setBadges((badgesRes.data || []).map((b) => b.badge || b).filter(Boolean));
      if (subsRes?.success) setSubscriptions(subsRes.data || []);
      if (sdgSummaryRes?.success) {
        // Build sdgNumber → stats lookup for merging into SDGCards
        // getTopSDGs(17) returns an array: [{sdgNumber, name, totalContributions, totalChallenges, color}]
        const statsMap = {};
        for (const row of Array.isArray(sdgSummaryRes.data) ? sdgSummaryRes.data : []) {
          const num = row.sdgNumber ?? row.sdg_number;
          if (num) statsMap[num] = row;
        }
        setSdgStats(statsMap);
      }

      setNerdStats({
        trends: { responseTime: elapsed, rowCount: (trendsRes?.data || []).length },
        sdgDist: {
          responseTime: elapsed,
          rowCount: (analyticsRes?.data?.sdgDistribution || []).length,
        },
      });
    } catch (err) {
      console.error('Dashboard fetch error:', err);
      setError(err.message || 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const trendData = useMemo(() => {
    if (!trends?.length) return null;
    return {
      labels: trends.slice(0, 7).map((t) => formatDate(t.timePeriod || t.period || t.date)),
      datasets: [
        {
          label: 'Daily Completions',
          data: trends.slice(0, 7).map((t) => parseInt(t.completionCount) || 0),
          borderColor: 'rgb(59, 130, 246)',
          backgroundColor: 'rgba(59, 130, 246, 0.1)',
          tension: 0.3,
          fill: true,
        },
      ],
    };
  }, [trends]);

  const sdgDistributionData = useMemo(() => {
    if (!analytics?.sdgDistribution?.length) return null;
    const top = [...analytics.sdgDistribution]
      .sort(
        (a, b) =>
          (parseInt(b.completionCount || b.actionCount) || 0) -
          (parseInt(a.completionCount || a.actionCount) || 0),
      )
      .slice(0, 10);
    return {
      labels: top.map((s) => s.name || `SDG ${s.sdgNumber}`),
      datasets: [
        {
          label: 'Completions',
          data: top.map((s) => parseInt(s.completionCount || s.actionCount) || 0),
          backgroundColor: top.map((s) => s.color || '#666'),
        },
      ],
    };
  }, [analytics]);

  const subscribedIds = useMemo(
    () => new Set(subscriptions.map((s) => s.id || s.sdgId || s)),
    [subscriptions],
  );

  // ── Loading / error states ────────────────────────────────────────────────

  if (loading || loadingSDGs) return <DashboardSkeleton />;

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Card className="bg-red-50 border border-red-200">
          <h2 className="text-xl font-bold text-red-800 mb-2">Error Loading Dashboard</h2>
          <p className="text-red-600">{error}</p>
          <button
            onClick={fetchDashboardData}
            className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
          >
            Retry
          </button>
        </Card>
      </div>
    );
  }

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">SDG Impact Dashboard</h1>
        <p className="text-gray-600">
          Track community actions towards achieving the Sustainable Development Goals
        </p>
      </div>

      {/* ─────────────────────────────────────────────────────────────────── */}
      {/* Personal welcome strip — auth only                                  */}
      {/* ─────────────────────────────────────────────────────────────────── */}
      {isAuthenticated && user && (
        <div className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-100 rounded-xl p-5 mb-8">
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
            <div className="flex-1">
              <h2 className="text-lg font-semibold text-gray-900">
                Welcome back, {user.name || user.username}! 👋
              </h2>
              <div className="flex flex-wrap items-center gap-3 mt-2">
                <span className="text-sm text-gray-600">
                  <span className="text-blue-600 font-bold">
                    {formatNumber(user.sdgPoints || 0)}
                  </span>{' '}
                  SDG Points
                </span>
                {streak?.currentStreak > 0 && (
                  <span className="flex items-center gap-1 px-2.5 py-1 bg-orange-100 text-orange-700 rounded-full text-sm font-medium">
                    🔥 {streak.currentStreak}-day streak
                    {streak.longestStreak > streak.currentStreak && (
                      <span className="text-orange-500 text-xs ml-1">
                        (best: {streak.longestStreak})
                      </span>
                    )}
                  </span>
                )}
              </div>

              {/* Badges */}
              {badges.length > 0 ? (
                <div className="flex flex-wrap gap-1.5 mt-3">
                  {badges.slice(0, 5).map((b) => (
                    <BadgePill key={b.id} badge={b} />
                  ))}
                  {badges.length > 5 && (
                    <button
                      onClick={() => navigate(`/profile/${user.id}`)}
                      className="text-xs text-blue-600 hover:underline self-center"
                    >
                      +{badges.length - 5} more
                    </button>
                  )}
                </div>
              ) : (
                <p className="text-xs text-gray-400 mt-2">
                  Complete challenges to earn your first badge! 🏅
                </p>
              )}
            </div>

            <div className="flex gap-2 flex-shrink-0 self-start">
              <button
                onClick={() => navigate('/challenges')}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
              >
                🎯 Challenges
              </button>
              <button
                onClick={() => navigate(`/profile/${user.id}`)}
                className="px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
              >
                My Profile
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────────── */}
      {/* Platform stat cards (6-up)                                          */}
      {/* ─────────────────────────────────────────────────────────────────── */}
      {summary && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
          {[
            {
              label: 'SDGs',
              value: summary.totalSdgs || 17,
              sub: 'Goals',
              color: 'from-blue-500   to-blue-600',
            },
            {
              label: 'Challenges',
              value: summary.totalChallenges || 0,
              sub: 'Available',
              color: 'from-green-500  to-green-600',
            },
            {
              label: 'Completions',
              value: summary.totalCompletions || summary.totalActions || 0,
              sub: 'By community',
              color: 'from-purple-500 to-purple-600',
            },
            {
              label: 'Impact',
              value: summary.totalImpact || 0,
              sub: 'Points',
              color: 'from-orange-500 to-orange-600',
            },
            {
              label: 'Users',
              value: summary.totalUsers || 0,
              sub: 'Registered',
              color: 'from-teal-500   to-teal-600',
            },
            {
              label: 'Active',
              value: summary.totalActiveUsers || 0,
              sub: 'This month',
              color: 'from-pink-500   to-pink-600',
            },
          ].map(({ label, value, sub, color }) => (
            <Card key={label} className={`bg-gradient-to-br ${color} text-white`}>
              <div className="text-xs font-medium opacity-90">{label}</div>
              <div className="text-2xl font-bold mt-1">{formatNumber(value)}</div>
              <div className="text-xs mt-1 opacity-80">{sub}</div>
            </Card>
          ))}
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────────── */}
      {/* Charts + Live activity                                               */}
      {/* ─────────────────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {trendData && (
          <Card className="relative">
            <h3 className="text-lg font-bold text-gray-900 mb-4">7-Day Activity Trend</h3>
            {isNerdMode && (
              <NerdPanel
                info={{
                  title: '7-Day Trend',
                  endpoint: '/api/dashboard/trends',
                  params: { period: 'week' },
                  description: 'Daily completion counts for the last 7 days.',
                  sql: `SELECT DATE_TRUNC('day',"completedAt") AS time_period, COUNT(*) AS completion_count FROM "UserChallenge" WHERE "completed"=true GROUP BY time_period ORDER BY time_period DESC LIMIT 7`,
                  sqlParams: [],
                }}
                responseTime={nerdStats.trends?.responseTime}
                rowCount={nerdStats.trends?.rowCount}
                cacheHeader="public, max-age=60, stale-while-revalidate=300"
              />
            )}
            <LineChart data={trendData} />
            <p className="text-sm text-gray-500 mt-3">Daily completions over the last 7 days</p>
          </Card>
        )}
        {sdgDistributionData && (
          <Card className="relative">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Top SDGs by Completions</h3>
            {isNerdMode && (
              <NerdPanel
                info={{
                  title: 'SDG Distribution',
                  endpoint: '/api/dashboard/analytics',
                  params: {},
                  description: 'Completion count per SDG, top 10.',
                  sql: `SELECT s."sdgNumber", s."name", s."color", COUNT(uc.id) AS completion_count FROM "SDG" s LEFT JOIN "ChallengeSdgMapping" m ON m."sdgId"=s.id LEFT JOIN "UserChallenge" uc ON uc."challengeId"=m."challengeId" AND uc."completed"=true GROUP BY s.id ORDER BY completion_count DESC LIMIT 10`,
                  sqlParams: [],
                }}
                responseTime={nerdStats.sdgDist?.responseTime}
                rowCount={nerdStats.sdgDist?.rowCount}
                cacheHeader="public, max-age=300, stale-while-revalidate=3600"
              />
            )}
            <BarChart data={sdgDistributionData} />
            <p className="text-sm text-gray-500 mt-3">Most active SDGs</p>
          </Card>
        )}
        <Card>
          <LiveActivity limit={8} />
        </Card>
      </div>

      {/* ─────────────────────────────────────────────────────────────────── */}
      {/* Leaderboard + Research feed                                          */}
      {/* ─────────────────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Leaderboard */}
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-gray-900">🏆 Top Contributors</h3>
            <button
              onClick={() => navigate('/leaderboard')}
              className="text-sm text-blue-600 hover:text-blue-700"
            >
              View all →
            </button>
          </div>
          {leaderboard.length > 0 ? (
            <div className="space-y-2">
              {leaderboard.slice(0, 5).map((u, i) => (
                <div
                  key={u.id || u.username}
                  onClick={() => u.id && navigate(`/profile/${u.id}`)}
                  className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
                >
                  <span className="w-8 text-center text-xl flex-shrink-0">
                    {i === 0 ? (
                      '🥇'
                    ) : i === 1 ? (
                      '🥈'
                    ) : i === 2 ? (
                      '🥉'
                    ) : (
                      <span className="text-sm font-bold text-gray-500">#{i + 1}</span>
                    )}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-900 truncate">
                      {u.name || u.username}
                    </p>
                    <p className="text-xs text-gray-500">@{u.username}</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-sm font-bold text-blue-600">
                      {formatNumber(u.totalPoints || u.sdgPoints || 0)}
                    </p>
                    <p className="text-xs text-gray-400">pts</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-500 text-center py-6">No leaderboard data yet</p>
          )}
        </Card>

        {/* Research feed */}
        <Card>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-bold text-gray-900">🔬 Latest Research</h3>
              <p className="text-xs text-gray-500 mt-0.5">
                SDG science from the Guardian Research Engine
              </p>
            </div>
            <button
              onClick={() => navigate('/learn')}
              className="text-sm text-blue-600 hover:text-blue-700 flex-shrink-0"
            >
              View all →
            </button>
          </div>
          {researchFeed.length > 0 ? (
            <div className="space-y-2">
              {researchFeed.map((paper) => (
                <ResearchCard key={paper.id} paper={paper} />
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-4xl mb-2">📄</p>
              <p className="text-sm text-gray-500">No published research papers yet.</p>
              <p className="text-xs text-gray-400 mt-1">
                Experts can submit papers via the GRE portal
              </p>
            </div>
          )}
        </Card>
      </div>

      {/* ─────────────────────────────────────────────────────────────────── */}
      {/* SDG Grid with subscription indicators                               */}
      {/* ─────────────────────────────────────────────────────────────────── */}
      <div className="mb-6 flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-1">Sustainable Development Goals</h2>
          <p className="text-gray-600 text-sm">
            Click any goal to explore challenges and community actions
            {isAuthenticated && subscriptions.length > 0 && (
              <span className="ml-2 px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">
                🔔 {subscriptions.length} subscribed
              </span>
            )}
          </p>
        </div>
        {isAuthenticated && (
          <button
            onClick={() => navigate('/sdg-explorer')}
            className="text-sm text-blue-600 hover:text-blue-700 font-medium"
          >
            Manage subscriptions →
          </button>
        )}
      </div>

      {sdgs.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {sdgs.map((sdg) => (
            <div key={sdg.id} className="relative">
              {isAuthenticated && subscribedIds.has(sdg.id) && (
                <span
                  className="absolute -top-1.5 -right-1.5 z-10 w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center text-white text-xs shadow"
                  title="Subscribed to this SDG"
                >
                  🔔
                </span>
              )}
              {/* Merge SDG stats (challenges, completions, impact) from vw_sdg_summary */}
              <SDGCard sdg={{ ...sdg, ...(sdgStats[sdg.sdgNumber] ?? {}) }} />
            </div>
          ))}
        </div>
      ) : (
        <Card className="text-center py-12">
          <img
            src="/favicon_io/android-chrome-192x192.png"
            alt="SDG"
            className="w-16 h-16 mb-4 mx-auto"
          />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No SDGs Found</h3>
          <p className="text-gray-500">Could not load SDGs. Check your connection and try again.</p>
        </Card>
      )}
    </div>
  );
};

export default Dashboard;
