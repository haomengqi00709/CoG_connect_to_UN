import React, { useState, useEffect, useRef, useMemo } from 'react';
import { analyticsAPI, dashboardAPI } from '../../services/api';
import SkeletonCard from '../../components/common/SkeletonCard';
import LineChart from '../../components/charts/LineChart';
import BarChart from '../../components/charts/BarChart';
import DoughnutChart from '../../components/charts/DoughnutChart';
import NerdPanel from '../../components/common/NerdPanel';
import useNerdStats from '../../hooks/useNerdStats';

/**
 * Engagement Analytics Tab
 * Group A: Engagement & Activity Metrics + G1: Points Distribution
 * A1: User Growth Timeline ⭐ | A3: Social Engagement Trends ⭐
 * Author: Nishitha Thatha Anil
 */
const EngagementTab = () => {
  const { isNerdMode } = useNerdStats();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [userGrowth, setUserGrowth] = useState([]);
  const [socialTrends, setSocialTrends] = useState([]);
  const [difficultyDist, setDifficultyDist] = useState([]);
  const [pointsDist, setPointsDist] = useState([]);

  // Nerd stats: timing per chart
  const [nerdStats, setNerdStats] = useState({});

  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    fetchEngagementData();
    return () => {
      mountedRef.current = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchEngagementData = async () => {
    try {
      setLoading(true);
      setError(null);

      const t0 = Date.now();
      const [growthRes, socialRes, diffRes, pointsRes] = await Promise.all([
        dashboardAPI.getUserGrowth({ interval: 'day', limit: 90 }),
        dashboardAPI.getSocialEngagement({ days: 30 }),
        analyticsAPI.getChallengeDifficultyDistribution(),
        dashboardAPI.getPointsDistribution(),
      ]);
      const elapsed = Date.now() - t0;

      if (!mountedRef.current) return;
      if (growthRes.success) setUserGrowth(growthRes.data || []);
      if (socialRes.success) setSocialTrends(socialRes.data || []);
      if (diffRes.success) setDifficultyDist(diffRes.data || []);
      if (pointsRes.success) setPointsDist(pointsRes.data || []);

      setNerdStats({
        userGrowth: { responseTime: elapsed, rowCount: (growthRes.data || []).length },
        socialTrends: { responseTime: elapsed, rowCount: (socialRes.data || []).length },
        difficultyDist: { responseTime: elapsed, rowCount: (diffRes.data || []).length },
        pointsDist: { responseTime: elapsed, rowCount: (pointsRes.data || []).length },
      });
    } catch (err) {
      if (!mountedRef.current) return;
      console.error('Error fetching engagement data:', err);
      setError(err.message);
    } finally {
      if (mountedRef.current) setLoading(false);
    }
  };

  const userGrowthChartData = useMemo(() => {
    if (!userGrowth.length) return null;

    const labels = userGrowth.map((d) =>
      new Date(d.period).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    );

    return {
      labels,
      datasets: [
        {
          label: 'New Users',
          data: userGrowth.map((d) => parseInt(d.newUsers)),
          borderColor: 'rgb(59, 130, 246)',
          backgroundColor: 'rgba(59, 130, 246, 0.1)',
          tension: 0.4,
          fill: true,
        },
        {
          label: 'New Experts',
          data: userGrowth.map((d) => parseInt(d.newExperts)),
          borderColor: 'rgb(168, 85, 247)',
          backgroundColor: 'rgba(168, 85, 247, 0.1)',
          tension: 0.4,
          fill: true,
        },
        {
          label: 'Total New',
          data: userGrowth.map((d) => parseInt(d.totalNew)),
          borderColor: 'rgb(34, 197, 94)',
          backgroundColor: 'rgba(34, 197, 94, 0.1)',
          tension: 0.4,
          fill: false,
        },
      ],
    };
  }, [userGrowth]);

  const socialTrendsChartData = useMemo(() => {
    if (!socialTrends.length) return null;

    const periods = [...new Set(socialTrends.map((d) => d.period))].sort();
    const labels = periods.map((p) =>
      new Date(p).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    );

    const getMetricData = (metric) => {
      return periods.map((period) => {
        const item = socialTrends.find((d) => d.period === period && d.metric === metric);
        return item ? parseInt(item.count) : 0;
      });
    };

    return {
      labels,
      datasets: [
        {
          label: 'Posts',
          data: getMetricData('posts'),
          borderColor: 'rgb(59, 130, 246)',
          backgroundColor: 'rgba(59, 130, 246, 0.1)',
          tension: 0.4,
        },
        {
          label: 'Likes',
          data: getMetricData('likes'),
          borderColor: 'rgb(239, 68, 68)',
          backgroundColor: 'rgba(239, 68, 68, 0.1)',
          tension: 0.4,
        },
        {
          label: 'Comments',
          data: getMetricData('comments'),
          borderColor: 'rgb(34, 197, 94)',
          backgroundColor: 'rgba(34, 197, 94, 0.1)',
          tension: 0.4,
        },
      ],
    };
  }, [socialTrends]);

  const difficultyChartData = useMemo(() => {
    if (!difficultyDist.length) return null;

    const difficultyColors = {
      VERY_EASY: '#10B981',
      EASY: '#3B82F6',
      MEDIUM: '#F59E0B',
      HARD: '#F97316',
      VERY_HARD: '#EF4444',
    };

    const difficultyLabels = {
      VERY_EASY: 'Very Easy',
      EASY: 'Easy',
      MEDIUM: 'Medium',
      HARD: 'Hard',
      VERY_HARD: 'Very Hard',
    };

    return {
      labels: difficultyDist.map((d) => difficultyLabels[d.difficulty]),
      datasets: [
        {
          data: difficultyDist.map((d) => parseInt(d.count)),
          backgroundColor: difficultyDist.map((d) => difficultyColors[d.difficulty]),
          borderColor: '#fff',
          borderWidth: 2,
        },
      ],
    };
  }, [difficultyDist]);

  const pointsDistChartData = useMemo(() => {
    if (!pointsDist.length) return null;

    return {
      labels: pointsDist.map((d) => d.pointsBin),
      datasets: [
        {
          label: 'Number of Users',
          data: pointsDist.map((d) => parseInt(d.userCount)),
          backgroundColor: 'rgba(59, 130, 246, 0.8)',
          borderColor: 'rgb(59, 130, 246)',
          borderWidth: 1,
        },
      ],
    };
  }, [pointsDist]);

  if (loading) {
    return (
      <div className="space-y-6">
        <SkeletonCard lines={4} height="h-48" />
        <SkeletonCard lines={4} height="h-40" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <SkeletonCard lines={3} height="h-40" />
          <SkeletonCard lines={3} height="h-40" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6">
        <p className="text-red-600">Error: {error}</p>
        <button
          onClick={fetchEngagementData}
          className="mt-4 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* User Growth Timeline - A1 */}
      {userGrowthChartData && (
        <div className="bg-white rounded-lg shadow-md p-6 relative">
          <h2 className="text-xl font-bold text-gray-900 mb-2">User Growth Timeline (90 Days)</h2>
          <p className="text-sm text-gray-600 mb-4">
            Track new user registrations over time, separated by user type (Users vs Experts)
          </p>
          {isNerdMode && (
            <NerdPanel
              info={{
                title: 'User Growth Timeline',
                endpoint: '/api/dashboard/user-growth',
                params: { interval: 'day', limit: 90 },
                description:
                  'Counts new user registrations per day, split by user_type, with running cumulative total.',
                sql: `SELECT
  DATE_TRUNC($1, created_at) AS period,
  COUNT(*) FILTER (WHERE user_type = 'USER')   AS new_users,
  COUNT(*) FILTER (WHERE user_type = 'EXPERT') AS new_experts,
  COUNT(*)                                      AS total_new,
  SUM(COUNT(*)) OVER (
    ORDER BY DATE_TRUNC($1, created_at)
  )                                             AS cumulative_total
FROM "User"
WHERE created_at >= CURRENT_DATE - make_interval(days => $2)
GROUP BY period
ORDER BY period ASC`,
                sqlParams: ['day', 90],
              }}
              responseTime={nerdStats.userGrowth?.responseTime}
              rowCount={nerdStats.userGrowth?.rowCount}
              cacheHeader="public, max-age=300, stale-while-revalidate=3600"
            />
          )}
          <LineChart
            data={userGrowthChartData}
            title=""
            options={{
              responsive: true,
              maintainAspectRatio: false,
              interaction: {
                mode: 'index',
                intersect: false,
              },
              plugins: {
                legend: {
                  position: 'top',
                  labels: {
                    boxWidth: 12,
                    padding: 15,
                  },
                },
              },
              scales: {
                y: {
                  beginAtZero: true,
                  title: {
                    display: true,
                    text: 'Number of Users',
                  },
                },
                x: {
                  title: {
                    display: true,
                    text: 'Date',
                  },
                },
              },
            }}
          />
        </div>
      )}

      {/* Social Engagement Trends - A3 */}
      {socialTrendsChartData && (
        <div className="bg-white rounded-lg shadow-md p-6 relative">
          <h2 className="text-xl font-bold text-gray-900 mb-2">
            Social Engagement Trends (30 Days)
          </h2>
          <p className="text-sm text-gray-600 mb-4">
            Daily activity: posts created, likes given, and comments posted
          </p>
          {isNerdMode && (
            <NerdPanel
              info={{
                title: 'Social Engagement Trends',
                endpoint: '/api/dashboard/social-engagement',
                params: { days: 30 },
                description: 'Unions posts, likes, and comments into daily buckets using a CTE.',
                sql: `WITH daily_stats AS (
  SELECT DATE_TRUNC('day', created_at) AS period,
         'posts' AS metric, COUNT(*) AS count
  FROM "Post"
  WHERE created_at >= CURRENT_DATE - make_interval(days => $1)
  GROUP BY period
  UNION ALL
  SELECT DATE_TRUNC('day', created_at),
         'likes', COUNT(*)
  FROM "Like"
  WHERE created_at >= CURRENT_DATE - make_interval(days => $1)
  GROUP BY 1
  UNION ALL
  SELECT DATE_TRUNC('day', created_at),
         'comments', COUNT(*)
  FROM "Comment"
  WHERE created_at >= CURRENT_DATE - make_interval(days => $1)
    AND deleted_at IS NULL
  GROUP BY 1
)
SELECT period, metric, count
FROM daily_stats
ORDER BY period ASC, metric`,
                sqlParams: [30],
              }}
              responseTime={nerdStats.socialTrends?.responseTime}
              rowCount={nerdStats.socialTrends?.rowCount}
              cacheHeader="public, max-age=300, stale-while-revalidate=3600"
            />
          )}
          <LineChart
            data={socialTrendsChartData}
            title=""
            options={{
              responsive: true,
              maintainAspectRatio: false,
              interaction: {
                mode: 'index',
                intersect: false,
              },
              plugins: {
                legend: {
                  position: 'top',
                  labels: {
                    boxWidth: 12,
                    padding: 15,
                  },
                },
              },
              scales: {
                y: {
                  beginAtZero: true,
                  title: {
                    display: true,
                    text: 'Activity Count',
                  },
                },
                x: {
                  title: {
                    display: true,
                    text: 'Date',
                  },
                },
              },
            }}
          />
        </div>
      )}

      {/* Grid: Difficulty Distribution + Points Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Challenge Difficulty Distribution */}
        {difficultyChartData && (
          <div className="bg-white rounded-lg shadow-md p-6 relative">
            <h2 className="text-xl font-bold text-gray-900 mb-4">
              Challenge Difficulty Distribution
            </h2>
            <p className="text-sm text-gray-600 mb-4">
              Breakdown of active challenges by difficulty level
            </p>
            {isNerdMode && (
              <NerdPanel
                info={{
                  title: 'Challenge Difficulty Distribution',
                  endpoint: '/api/analytics/challenge-difficulty-distribution',
                  params: {},
                  description:
                    'Groups active challenges by difficulty and calculates percentage share.',
                  sql: `SELECT
  difficulty,
  COUNT(*) AS count,
  ROUND(COUNT(*) * 100.0 / SUM(COUNT(*)) OVER (), 1) AS percentage
FROM "Challenge"
WHERE is_active = true
GROUP BY difficulty
ORDER BY CASE difficulty
  WHEN 'VERY_EASY' THEN 1 WHEN 'EASY' THEN 2
  WHEN 'MEDIUM'    THEN 3 WHEN 'HARD' THEN 4
  WHEN 'VERY_HARD' THEN 5 END`,
                  sqlParams: [],
                }}
                responseTime={nerdStats.difficultyDist?.responseTime}
                rowCount={nerdStats.difficultyDist?.rowCount}
                cacheHeader="public, max-age=300, stale-while-revalidate=3600"
              />
            )}
            <div style={{ height: '350px' }}>
              <DoughnutChart
                data={difficultyChartData}
                title=""
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: {
                      position: 'right',
                      labels: {
                        boxWidth: 12,
                        padding: 10,
                      },
                    },
                  },
                }}
              />
            </div>
            <div className="mt-4 space-y-2">
              {difficultyDist.map((item) => (
                <div key={item.difficulty} className="flex justify-between text-sm">
                  <span className="text-gray-700">{item.difficulty.replace('_', ' ')}</span>
                  <span className="font-semibold">
                    {item.count} ({item.percentage}%)
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Points Distribution Histogram - G1 */}
        {pointsDistChartData && (
          <div className="bg-white rounded-lg shadow-md p-6 relative">
            <h2 className="text-xl font-bold text-gray-900 mb-2">Points Distribution Histogram</h2>
            <p className="text-sm text-gray-600 mb-4">
              Distribution of SDG points across all users, showing engagement levels
            </p>
            {isNerdMode && (
              <NerdPanel
                info={{
                  title: 'Points Distribution Histogram',
                  endpoint: '/api/dashboard/points-distribution',
                  params: {},
                  description:
                    'Buckets users into sdg_points ranges using WIDTH_BUCKET and shows count per bin.',
                  sql: `SELECT
  CONCAT(
    (bucket - 1) * 500, '-', bucket * 500
  ) AS points_bin,
  COUNT(*) AS user_count,
  ROUND(COUNT(*) * 100.0 / SUM(COUNT(*)) OVER (), 1) AS percentage
FROM (
  SELECT WIDTH_BUCKET(sdg_points, 0, 20000, 40) AS bucket
  FROM "User"
) t
GROUP BY bucket
ORDER BY bucket`,
                  sqlParams: [],
                }}
                responseTime={nerdStats.pointsDist?.responseTime}
                rowCount={nerdStats.pointsDist?.rowCount}
                cacheHeader="public, max-age=300, stale-while-revalidate=3600"
              />
            )}
            <div style={{ height: '350px' }}>
              <BarChart
                data={pointsDistChartData}
                title=""
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  indexAxis: 'y',
                  scales: {
                    x: {
                      beginAtZero: true,
                      title: {
                        display: true,
                        text: 'Number of Users',
                      },
                    },
                    y: {
                      title: {
                        display: true,
                        text: 'Points Range',
                      },
                    },
                  },
                  plugins: {
                    legend: {
                      display: false,
                    },
                  },
                }}
              />
            </div>
            <div className="mt-4 space-y-2">
              {pointsDist.map((item) => (
                <div key={item.pointsBin} className="flex justify-between text-sm">
                  <span className="text-gray-700">{item.pointsBin} points</span>
                  <span className="font-semibold">
                    {item.userCount} users ({item.percentage}%)
                  </span>
                </div>
              ))}
            </div>
            <div className="mt-4 pt-4 border-t border-gray-200">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-600">Total Users:</span>
                  <span className="ml-2 font-semibold">
                    {pointsDist.reduce((sum, d) => sum + parseInt(d.userCount), 0)}
                  </span>
                </div>
                <div>
                  <span className="text-gray-600">Most Common:</span>
                  <span className="ml-2 font-semibold">
                    {
                      pointsDist.reduce(
                        (max, d) => (parseInt(d.userCount) > parseInt(max.userCount) ? d : max),
                        pointsDist[0],
                      )?.pointsBin
                    }
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default EngagementTab;
