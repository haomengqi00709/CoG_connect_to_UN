import React, { useState, useEffect, useRef, useMemo } from 'react';
import { analyticsAPI, dashboardAPI } from '../../services/api';
import SkeletonCard from '../../components/common/SkeletonCard';
import RadarChart from '../../components/charts/RadarChart';
import BarChart from '../../components/charts/BarChart';
import NerdPanel from '../../components/common/NerdPanel';
import useNerdStats from '../../hooks/useNerdStats';

/**
 * Community Analytics Tab
 * Group D: User & Community Insights + G2: Streak Analysis
 * D1: Top Contributors by SDG (Radar Chart) ⭐
 * Author: Nishitha Thatha Anil
 */
const CommunityTab = () => {
  const { isNerdMode } = useNerdStats();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [topContributors, setTopContributors] = useState([]);
  const [networkMetrics, setNetworkMetrics] = useState(null);
  const [userTypeComparison, setUserTypeComparison] = useState([]);
  const [streaks, setStreaks] = useState([]);
  const [nerdStats, setNerdStats] = useState({});

  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    fetchCommunityData();
    return () => {
      mountedRef.current = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchCommunityData = async () => {
    try {
      setLoading(true);
      setError(null);

      const t0 = Date.now();
      const [contributorsRes, networkRes, comparisonRes, streaksRes] = await Promise.all([
        dashboardAPI.getTopContributorsSDG({ limit: 5 }),
        analyticsAPI.getFollowNetworkMetrics(),
        analyticsAPI.getUserTypeComparison(),
        analyticsAPI.getStreakAnalysis(),
      ]);
      const elapsed = Date.now() - t0;

      if (!mountedRef.current) return;
      if (contributorsRes.success) setTopContributors(contributorsRes.data || []);
      if (networkRes.success) setNetworkMetrics(networkRes.data || null);
      if (comparisonRes.success) setUserTypeComparison(comparisonRes.data || []);
      if (streaksRes.success) setStreaks(streaksRes.data || []);

      setNerdStats({
        topContributors: { responseTime: elapsed, rowCount: (contributorsRes.data || []).length },
        networkMetrics: { responseTime: elapsed, rowCount: 1 },
        userTypeComp: { responseTime: elapsed, rowCount: (comparisonRes.data || []).length },
        streaks: { responseTime: elapsed, rowCount: (streaksRes.data || []).length },
      });
    } catch (err) {
      if (!mountedRef.current) return;
      console.error('Error fetching community data:', err);
      setError(err.message);
    } finally {
      if (mountedRef.current) setLoading(false);
    }
  };

  const radarChartData = useMemo(() => {
    if (!topContributors.length) return null;

    // Group by user
    const userMap = {};
    topContributors.forEach((item) => {
      if (!userMap[item.name]) {
        userMap[item.name] = {
          name: item.name,
          contributions: Array(17).fill(0),
        };
      }
      if (item.sdgNumber) {
        userMap[item.name].contributions[item.sdgNumber - 1] = parseInt(item.contributions);
      }
    });

    const users = Object.values(userMap);
    const sdgLabels = Array.from({ length: 17 }, (_, i) => `SDG ${i + 1}`);

    const colors = [
      { border: 'rgb(59, 130, 246)', bg: 'rgba(59, 130, 246, 0.2)' },
      { border: 'rgb(239, 68, 68)', bg: 'rgba(239, 68, 68, 0.2)' },
      { border: 'rgb(34, 197, 94)', bg: 'rgba(34, 197, 94, 0.2)' },
      { border: 'rgb(168, 85, 247)', bg: 'rgba(168, 85, 247, 0.2)' },
      { border: 'rgb(251, 191, 36)', bg: 'rgba(251, 191, 36, 0.2)' },
    ];

    return {
      labels: sdgLabels,
      datasets: users.map((user, idx) => ({
        label: user.name,
        data: user.contributions,
        borderColor: colors[idx % colors.length].border,
        backgroundColor: colors[idx % colors.length].bg,
        borderWidth: 2,
      })),
    };
  }, [topContributors]);

  const userTypeChartData = useMemo(() => {
    if (!userTypeComparison.length) return null;

    return {
      labels: ['Total Users', 'Avg Points', 'Avg Completions', 'Avg Posts'],
      datasets: userTypeComparison.map((type, idx) => ({
        label: type.userType,
        data: [
          parseInt(type.totalUsers),
          parseFloat(type.avgPoints),
          parseFloat(type.avgCompletions),
          parseFloat(type.avgPosts),
        ],
        backgroundColor: idx === 0 ? 'rgba(59, 130, 246, 0.8)' : 'rgba(168, 85, 247, 0.8)',
      })),
    };
  }, [userTypeComparison]);

  const streaksChartData = useMemo(() => {
    if (!streaks.length) return null;

    const top10 = streaks.slice(0, 10);

    return {
      labels: top10.map((s) => s.username),
      datasets: [
        {
          label: 'Longest Streak (days)',
          data: top10.map((s) => parseInt(s.longestStreak)),
          backgroundColor: 'rgba(251, 191, 36, 0.8)',
          borderColor: 'rgb(251, 191, 36)',
          borderWidth: 1,
        },
      ],
    };
  }, [streaks]);

  if (loading) {
    return (
      <div className="space-y-6">
        <SkeletonCard lines={5} height="h-48" />
        <SkeletonCard lines={4} />
        <SkeletonCard lines={4} height="h-40" />
        <SkeletonCard lines={3} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6">
        <p className="text-red-600">Error: {error}</p>
        <button
          onClick={fetchCommunityData}
          className="mt-4 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Contributors Radar Chart - D1 */}
      {radarChartData && (
        <div className="bg-white rounded-lg shadow-md p-6 relative">
          <h2 className="text-xl font-bold text-gray-900 mb-2">
            Top Contributors by SDG (Radar Chart)
          </h2>
          <p className="text-sm text-gray-600 mb-4">
            Compare top 5 contributors across all 17 SDGs - shows specialization vs broad engagement
          </p>
          {isNerdMode && (
            <NerdPanel
              info={{
                title: 'Top Contributors by SDG',
                endpoint: '/api/dashboard/top-contributors-sdg',
                params: { limit: 5 },
                description:
                  'Ranks users by total completions per SDG. Returns one row per user+SDG pair.',
                sql: `SELECT
  u.id, u.name, u.username,
  s.sdgNumber,
  s.name   AS sdg_name,
  s.color  AS sdg_color,
  COUNT(uc.id) AS contributions
FROM "User" u
JOIN "UserChallenge" uc ON uc.userId = u.id AND uc.completed = true
JOIN "Challenge" c       ON c.id = uc.challengeId
JOIN "ChallengeSdgMapping" m ON m.challengeId = c.id AND m.is_primary = true
JOIN "SDG" s            ON s.id = m.sdgId
WHERE u.id IN (
  SELECT user_id
  FROM "UserChallenge"
  WHERE completed = true
  GROUP BY user_id
  ORDER BY COUNT(*) DESC
  LIMIT $1
)
GROUP BY u.id, u.name, u.username, s.sdgNumber, s.name, s.color
ORDER BY u.name, s.sdgNumber`,
                sqlParams: [5],
              }}
              responseTime={nerdStats.topContributors?.responseTime}
              rowCount={nerdStats.topContributors?.rowCount}
              cacheHeader="public, max-age=300, stale-while-revalidate=3600"
            />
          )}
          <div style={{ height: '500px' }}>
            <RadarChart data={radarChartData} title="" />
          </div>
          <div className="mt-4">
            <p className="text-xs text-gray-500">
              Each color represents a different user. Larger area = more contributions to that SDG.
            </p>
          </div>
        </div>
      )}

      {/* Network Metrics */}
      {networkMetrics && networkMetrics.networkStats && (
        <div className="bg-white rounded-lg shadow-md p-6 relative">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Follow Network Metrics</h2>
          {isNerdMode && (
            <NerdPanel
              info={{
                title: 'Follow Network Metrics',
                endpoint: '/api/analytics/follow-network',
                params: {},
                description: 'Computes network density and top influencers from the follows table.',
                sql: `-- Network stats
SELECT
  COUNT(*)                               AS total_follows,
  COUNT(DISTINCT follower_id)            AS active_followers,
  COUNT(DISTINCT following_id)           AS users_being_followed,
  ROUND(
    COUNT(*)::numeric /
    NULLIF((SELECT COUNT(*) FROM "User") *
           ((SELECT COUNT(*) FROM "User") - 1), 0),
    6
  )                                      AS network_density
FROM "Follow";

-- Top influencers
SELECT
  u.id, u.name, u.username,
  COUNT(f.followerId) AS follower_count
FROM "User" u
JOIN "Follow" f ON f.followingId = u.id
GROUP BY u.id, u.name, u.username
ORDER BY follower_count DESC
LIMIT 10`,
                sqlParams: [],
              }}
              responseTime={nerdStats.networkMetrics?.responseTime}
              rowCount={nerdStats.networkMetrics?.rowCount}
              cacheHeader="public, max-age=300, stale-while-revalidate=3600"
            />
          )}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="p-4 bg-blue-50 rounded-lg text-center">
              <div className="text-2xl font-bold text-blue-700">
                {networkMetrics.networkStats.totalFollows}
              </div>
              <div className="text-sm text-blue-600">Total Follows</div>
            </div>
            <div className="p-4 bg-green-50 rounded-lg text-center">
              <div className="text-2xl font-bold text-green-700">
                {networkMetrics.networkStats.activeFollowers}
              </div>
              <div className="text-sm text-green-600">Active Followers</div>
            </div>
            <div className="p-4 bg-purple-50 rounded-lg text-center">
              <div className="text-2xl font-bold text-purple-700">
                {networkMetrics.networkStats.usersBeingFollowed}
              </div>
              <div className="text-sm text-purple-600">Users Being Followed</div>
            </div>
            <div className="p-4 bg-orange-50 rounded-lg text-center">
              <div className="text-2xl font-bold text-orange-700">
                {(parseFloat(networkMetrics.networkStats.networkDensity) * 100).toFixed(2)}%
              </div>
              <div className="text-sm text-orange-600">Network Density</div>
            </div>
          </div>

          {/* Top Influencers */}
          {networkMetrics.topInfluencers && networkMetrics.topInfluencers.length > 0 && (
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Top Influencers</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {networkMetrics.topInfluencers.slice(0, 10).map((influencer) => (
                  <div
                    key={influencer.username}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold">
                        {influencer.name.charAt(0)}
                      </div>
                      <div>
                        <div className="font-semibold text-gray-900">{influencer.name}</div>
                        <div className="text-xs text-gray-500">@{influencer.username}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-blue-600">
                        {influencer.followerCount}
                      </div>
                      <div className="text-xs text-gray-500">followers</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* User Type Comparison */}
      {userTypeChartData && (
        <div className="bg-white rounded-lg shadow-md p-6 relative">
          <h2 className="text-xl font-bold text-gray-900 mb-4">User Type Comparison</h2>
          <p className="text-sm text-gray-600 mb-4">
            Compare activity levels between regular users and experts
          </p>
          {isNerdMode && (
            <NerdPanel
              info={{
                title: 'User Type Comparison',
                endpoint: '/api/analytics/user-type-comparison',
                params: {},
                description:
                  'AVG aggregates across completions, posts, and points grouped by user_type.',
                sql: `SELECT
  u.userType,
  COUNT(DISTINCT u.id)                                    AS total_users,
  ROUND(AVG(u.sdgPoints), 1)                             AS avg_points,
  ROUND(AVG(uc.completionCount), 1)                      AS avg_completions,
  ROUND(AVG(p.post_count), 1)                             AS avg_posts
FROM "User" u
LEFT JOIN (
  SELECT user_id, COUNT(*) AS completion_count
  FROM "UserChallenge" WHERE completed = true
  GROUP BY user_id
) uc ON uc.userId = u.id
LEFT JOIN (
  SELECT user_id, COUNT(*) AS post_count
  FROM "Post" GROUP BY user_id
) p ON p.userId = u.id
GROUP BY u.userType
ORDER BY u.userType`,
                sqlParams: [],
              }}
              responseTime={nerdStats.userTypeComp?.responseTime}
              rowCount={nerdStats.userTypeComp?.rowCount}
              cacheHeader="public, max-age=300, stale-while-revalidate=3600"
            />
          )}
          <div style={{ height: '350px' }}>
            <BarChart
              data={userTypeChartData}
              title=""
              options={{
                plugins: {
                  legend: {
                    position: 'top',
                  },
                },
              }}
            />
          </div>
        </div>
      )}

      {/* Streak Analysis */}
      {streaksChartData && (
        <div className="bg-white rounded-lg shadow-md p-6 relative">
          <h2 className="text-xl font-bold text-gray-900 mb-4">
            Top Streaks (Longest Completion Streaks)
          </h2>
          <p className="text-sm text-gray-600 mb-4">
            Users with the longest consecutive days of challenge completions
          </p>
          {isNerdMode && (
            <NerdPanel
              info={{
                title: 'Streak Analysis',
                endpoint: '/api/analytics/streak-analysis',
                params: {},
                description:
                  'Uses window functions to detect consecutive completion days and count streak lengths.',
                sql: `WITH daily_completions AS (
  SELECT
    user_id,
    DATE(completed_at) AS completion_date
  FROM "UserChallenge"
  WHERE completed = true
  GROUP BY user_id, DATE(completed_at)
),
streaks AS (
  SELECT
    user_id,
    completion_date,
    completion_date
      - (ROW_NUMBER() OVER (
          PARTITION BY user_id
          ORDER BY completion_date
        ) * INTERVAL '1 day')  AS streak_group
  FROM daily_completions
),
streak_lengths AS (
  SELECT
    user_id,
    COUNT(*) AS streak_length
  FROM streaks
  GROUP BY user_id, streak_group
)
SELECT
  u.id, u.name, u.username,
  MAX(sl.streak_length)                    AS longest_streak,
  ROUND(AVG(sl.streak_length), 1)          AS avg_streak,
  COUNT(sl.streak_length)                  AS total_streaks
FROM streak_lengths sl
JOIN "User" u ON u.id = sl.userId
GROUP BY u.id, u.name, u.username
ORDER BY longest_streak DESC
LIMIT 10`,
                sqlParams: [],
              }}
              responseTime={nerdStats.streaks?.responseTime}
              rowCount={nerdStats.streaks?.rowCount}
              cacheHeader="public, max-age=300, stale-while-revalidate=3600"
            />
          )}
          <div style={{ height: '350px' }}>
            <BarChart data={streaksChartData} title="" />
          </div>
          <div className="mt-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {streaks.slice(0, 3).map((streak, idx) => (
                <div
                  key={streak.username}
                  className="p-4 bg-gradient-to-br from-yellow-50 to-orange-50 rounded-lg border border-yellow-200"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-2xl">{idx === 0 ? '🥇' : idx === 1 ? '🥈' : '🥉'}</span>
                    <span className="text-2xl font-bold text-orange-600">
                      {streak.longestStreak} days
                    </span>
                  </div>
                  <div className="font-semibold text-gray-900">{streak.name}</div>
                  <div className="text-sm text-gray-600">@{streak.username}</div>
                  <div className="text-xs text-gray-500 mt-2">
                    Avg: {parseFloat(streak.avgStreak).toFixed(1)} days | Total streaks:{' '}
                    {streak.totalStreaks}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CommunityTab;
