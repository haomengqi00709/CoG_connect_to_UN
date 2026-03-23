import React, { useState, useEffect } from 'react';
import { analyticsAPI } from '../../services/api';
import AnimatedNumber from '../../components/common/AnimatedNumber';
import BarChart from '../../components/charts/BarChart';
import LineChart from '../../components/charts/LineChart';
import ActivityEngagementChart from '../../components/analytics/ActivityEngagementChart';
import AnimatedTimeline from '../../components/charts/AnimatedTimeline';
import NerdPanel from '../../components/common/NerdPanel';
import useNerdStats from '../../hooks/useNerdStats';

/**
 * Overview Tab
 * Summary stat cards, activity timeline chart, and recent completions feed
 * @author Nishitha Thatha Anil
 */
const OverviewTab = ({ dashboardSummary, recentCompletions }) => {
  const { isNerdMode } = useNerdStats();
  const [completionsTimeline, setCompletionsTimeline] = useState([]);
  const [activityPeriod, setActivityPeriod] = useState(30);
  const [activityChartType, setActivityChartType] = useState('line');
  const [activityMetric, setActivityMetric] = useState('completions');
  const [activityInterval, setActivityInterval] = useState('day');
  const [nerdStats, setNerdStats] = useState({});

  useEffect(() => {
    fetchTimelineData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activityPeriod, activityInterval]);

  const fetchTimelineData = async () => {
    try {
      const t0 = Date.now();
      const res = await analyticsAPI.getCompletionsTimeline({
        interval: activityInterval,
        limit: activityPeriod,
      });
      const elapsed = Date.now() - t0;
      setCompletionsTimeline(res.data || []);
      setNerdStats((prev) => ({
        ...prev,
        timeline: { responseTime: elapsed, rowCount: (res.data || []).length },
      }));
    } catch (err) {
      console.error('Error fetching timeline data:', err);
    }
  };

  const getTimelineChartData = () => {
    if (!completionsTimeline.length) return null;

    const dateFormat = { month: 'short', day: 'numeric' };
    const labels = completionsTimeline.map((d) =>
      new Date(d.timePeriod).toLocaleDateString('en-US', dateFormat),
    );

    const datasets = [];

    if (activityMetric === 'completions' || activityMetric === 'both') {
      datasets.push({
        label: 'Completions',
        data: completionsTimeline.map((d) => d.completionCount),
        borderColor: 'rgb(59, 130, 246)',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        tension: 0.4,
        fill: activityChartType === 'area',
        yAxisID: activityMetric === 'both' ? 'y-completions' : 'y',
      });
    }

    if (activityMetric === 'impact' || activityMetric === 'both') {
      datasets.push({
        label: 'Total Impact',
        data: completionsTimeline.map((d) => d.totalImpact || 0),
        borderColor: 'rgb(16, 185, 129)',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        tension: 0.4,
        fill: activityChartType === 'area',
        yAxisID: activityMetric === 'both' ? 'y-impact' : 'y',
      });
    }

    return { labels, datasets };
  };

  const dualAxisScales = {
    'y-completions': {
      type: 'linear',
      position: 'left',
      beginAtZero: true,
      title: {
        display: true,
        text: 'Completions',
        color: 'rgb(59, 130, 246)',
        font: { weight: 'bold' },
      },
      ticks: { color: 'rgb(59, 130, 246)' },
    },
    'y-impact': {
      type: 'linear',
      position: 'right',
      beginAtZero: true,
      title: {
        display: true,
        text: 'Total Impact',
        color: 'rgb(16, 185, 129)',
        font: { weight: 'bold' },
      },
      ticks: { color: 'rgb(16, 185, 129)' },
      grid: { drawOnChartArea: false },
    },
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { position: 'top' } },
    scales: activityMetric === 'both' ? dualAxisScales : { y: { beginAtZero: true } },
  };

  const timelineData = getTimelineChartData();

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow transform hover:scale-105 duration-300">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-gray-600">Total Users</h3>
            <span className="text-3xl">👥</span>
          </div>
          <p className="text-3xl font-bold text-gray-900">
            <AnimatedNumber value={dashboardSummary?.totalUsers || 0} duration={2000} />
          </p>
          <p className="text-sm text-gray-500 mt-1">Registered users</p>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow transform hover:scale-105 duration-300">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-gray-600">Completions</h3>
            <span className="text-3xl">✅</span>
          </div>
          <p className="text-3xl font-bold text-gray-900">
            <AnimatedNumber value={dashboardSummary?.totalCompletions || 0} duration={2000} />
          </p>
          <p className="text-sm text-gray-500 mt-1">Challenges completed</p>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow transform hover:scale-105 duration-300">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-gray-600">SDGs Impacted</h3>
            <span className="text-3xl">🌍</span>
          </div>
          <p className="text-3xl font-bold text-gray-900">
            <AnimatedNumber value={dashboardSummary?.totalSdgsImpacted || 0} duration={2000} />
          </p>
          <p className="text-sm text-gray-500 mt-1">Goals with activity</p>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow transform hover:scale-105 duration-300">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-gray-600">Active Challenges</h3>
            <span className="text-3xl">🎯</span>
          </div>
          <p className="text-3xl font-bold text-gray-900">
            <AnimatedNumber value={dashboardSummary?.activeChallenges || 0} duration={2000} />
          </p>
          <p className="text-sm text-gray-500 mt-1">Available to join</p>
        </div>
      </div>

      {/* Activity & Engagement Chart */}
      <ActivityEngagementChart />

      {/* Animated Timeline */}
      {completionsTimeline.length > 0 && (
        <AnimatedTimeline
          timelineData={completionsTimeline}
          title="🎬 Animated Activity Timeline"
        />
      )}

      {/* Activity Timeline with customisation controls */}
      {timelineData && (
        <div className="bg-white rounded-lg shadow-md p-6 relative">
          <div className="flex items-center justify-between mb-4 flex-wrap gap-4">
            <h2 className="text-xl font-bold text-gray-900">Activity Timeline</h2>

            <div className="flex items-center gap-3 flex-wrap">
              {/* Period */}
              <div className="flex items-center gap-2">
                <label htmlFor="activity-period" className="text-sm font-medium text-gray-700">
                  Period:
                </label>
                <select
                  id="activity-period"
                  value={activityPeriod}
                  onChange={(e) => setActivityPeriod(parseInt(e.target.value))}
                  className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value={7}>7 Days</option>
                  <option value={14}>14 Days</option>
                  <option value={30}>30 Days</option>
                  <option value={60}>60 Days</option>
                  <option value={90}>90 Days</option>
                  <option value="custom" disabled>
                    Custom Range (Coming Soon)
                  </option>
                </select>
              </div>

              {/* Interval */}
              <div className="flex items-center gap-2">
                <label htmlFor="activity-interval" className="text-sm font-medium text-gray-700">
                  Group By:
                </label>
                <select
                  id="activity-interval"
                  value={activityInterval}
                  onChange={(e) => setActivityInterval(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="day">Day</option>
                  <option value="week">Week</option>
                </select>
              </div>

              {/* Metric */}
              <div className="flex items-center gap-2">
                <label htmlFor="activity-metric" className="text-sm font-medium text-gray-700">
                  Show:
                </label>
                <select
                  id="activity-metric"
                  value={activityMetric}
                  onChange={(e) => setActivityMetric(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="completions">Completions</option>
                  <option value="impact">Impact</option>
                  <option value="both">Both</option>
                </select>
              </div>

              {/* Chart type */}
              <div className="flex items-center gap-2 bg-gray-100 p-1 rounded-lg">
                {[
                  { value: 'line', label: '📉 Line' },
                  { value: 'bar', label: '📊 Bar' },
                  { value: 'area', label: '📈 Area' },
                ].map(({ value, label }) => (
                  <button
                    key={value}
                    onClick={() => setActivityChartType(value)}
                    className={`px-3 py-2 rounded-md text-sm font-medium transition-all ${
                      activityChartType === value
                        ? 'bg-white text-blue-600 shadow-sm'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>
          {isNerdMode && (
            <NerdPanel
              info={{
                title: 'Activity Timeline',
                endpoint: '/api/analytics/timeline/completions',
                params: { interval: activityInterval, limit: activityPeriod },
                description:
                  'Counts completed user_challenges bucketed by the chosen time interval. Updates when Period or Group By controls change.',
                sql: `SELECT
  DATE_TRUNC($1, completed_at) AS time_period,
  COUNT(*)                     AS completion_count,
  SUM(quantity)                AS total_impact
FROM "UserChallenge"
WHERE completed = true
  AND completed_at >= CURRENT_DATE - make_interval(days => $2)
GROUP BY time_period
ORDER BY time_period ASC`,
                sqlParams: [activityInterval, activityPeriod],
              }}
              responseTime={nerdStats.timeline?.responseTime}
              rowCount={nerdStats.timeline?.rowCount}
              cacheHeader="public, max-age=60, stale-while-revalidate=300"
            />
          )}

          <div style={{ height: '400px' }}>
            {(activityChartType === 'line' || activityChartType === 'area') && (
              <LineChart data={timelineData} title="" options={chartOptions} />
            )}
            {activityChartType === 'bar' && (
              <BarChart data={timelineData} title="" options={chartOptions} />
            )}
          </div>
        </div>
      )}

      {/* Recent Completions */}
      <div className="bg-white rounded-lg shadow-md p-6 relative">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Recent Completions</h2>
        {isNerdMode && (
          <NerdPanel
            info={{
              title: 'Recent Completions',
              endpoint: '/api/analytics/recent/completions',
              params: { limit: 10 },
              description:
                'Returns the 10 most recently completed challenges across all users. Data fetched by parent Analytics.jsx on mount.',
              sql: `SELECT
  uc.id,
  u.username,
  u.name,
  c.title       AS challenge_title,
  uc.points     AS points_earned,
  uc.completedAt
FROM "UserChallenge" uc
JOIN "User"      u ON u.id = uc.userId
JOIN "Challenge" c ON c.id = uc.challengeId
WHERE uc.completed = true
ORDER BY uc.completedAt DESC
LIMIT $1`,
              sqlParams: [10],
            }}
            cacheHeader="public, max-age=60, stale-while-revalidate=300"
          />
        )}
        <div className="space-y-3">
          {recentCompletions.length > 0 ? (
            recentCompletions.map((completion, index) => (
              <div
                key={`${completion.username}-${completion.completedAt}-${index}`}
                className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <div className="flex-1">
                  <p className="font-semibold text-gray-900">
                    <span className="text-blue-600">{completion.username || 'User'}</span> completed{' '}
                    <span className="text-gray-700">{completion.challengeTitle}</span>
                  </p>
                  <p className="text-sm text-gray-600 mt-1">
                    {new Date(completion.completedAt).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                    {' • '}
                    <span className="font-medium text-green-600">
                      +{completion.pointsEarned} points
                    </span>
                  </p>
                </div>
              </div>
            ))
          ) : (
            <p className="text-gray-500 text-center py-8">No recent completions</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default OverviewTab;
