import React, { useState, useEffect } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Chart } from 'react-chartjs-2';
import { dashboardAPI, analyticsAPI } from '../../services/api';
import LoadingSpinner from '../common/LoadingSpinner';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
);

/**
 * Activity & Engagement Dashboard Component
 * Similar to Google Analytics "Visits and Engagements" view
 * Shows user activity (bars) + engagement rate (line) over time
 * Author: Nishitha Thatha Anil
 */
const ActivityEngagementChart = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activityData, setActivityData] = useState([]);
  const [summaryMetrics, setSummaryMetrics] = useState({});

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);

      const [userGrowthRes, socialEngagementRes, dashboardSummaryRes, completionsRes] =
        await Promise.all([
          dashboardAPI.getUserGrowth({ interval: 'day', limit: 30 }),
          dashboardAPI.getSocialEngagement({ days: 30 }),
          analyticsAPI.getDashboardSummary(),
          analyticsAPI.getCompletionsTimeline({ interval: 'day', limit: 30 }),
        ]);

      // Process data for combo chart
      const userGrowth = userGrowthRes.data || [];
      const socialEngagement = socialEngagementRes.data || [];
      const completions = completionsRes.data || [];

      // Combine all activity data by date
      const activityMap = {};

      // Add user registrations
      userGrowth.forEach((item) => {
        const date = new Date(item.period).toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
        });
        if (!activityMap[date]) {
          activityMap[date] = { users: 0, posts: 0, likes: 0, comments: 0, completions: 0 };
        }
        activityMap[date].users = parseInt(item.totalNew) || 0;
      });

      // Add social engagement
      socialEngagement.forEach((item) => {
        const date = new Date(item.period).toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
        });
        if (!activityMap[date]) {
          activityMap[date] = { users: 0, posts: 0, likes: 0, comments: 0, completions: 0 };
        }
        if (item.metric === 'posts') activityMap[date].posts = parseInt(item.count) || 0;
        if (item.metric === 'likes') activityMap[date].likes = parseInt(item.count) || 0;
        if (item.metric === 'comments') activityMap[date].comments = parseInt(item.count) || 0;
      });

      // Add completions
      completions.forEach((item) => {
        const date = new Date(item.timePeriod).toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
        });
        if (!activityMap[date]) {
          activityMap[date] = { users: 0, posts: 0, likes: 0, comments: 0, completions: 0 };
        }
        activityMap[date].completions = parseInt(item.completionCount) || 0;
      });

      // Convert to array and sort by date
      const activityArray = Object.keys(activityMap)
        .map((date) => ({
          date,
          ...activityMap[date],
          totalActivity:
            activityMap[date].users + activityMap[date].posts + activityMap[date].completions,
          engagementRate:
            activityMap[date].posts > 0
              ? (
                  ((activityMap[date].likes + activityMap[date].comments) /
                    activityMap[date].posts) *
                  100
                ).toFixed(1)
              : 0,
        }))
        .slice(-30); // Keep last 30 days

      setActivityData(activityArray);

      // Calculate summary metrics
      const summary = dashboardSummaryRes.data || {};
      const totalPosts = activityArray.reduce((sum, day) => sum + day.posts, 0);
      const totalEngagements = activityArray.reduce(
        (sum, day) => sum + day.likes + day.comments,
        0,
      );
      const avgEngagementRate =
        totalPosts > 0 ? ((totalEngagements / totalPosts) * 100).toFixed(1) : 0;

      setSummaryMetrics({
        totalUsers: summary.totalUsers || 0,
        newUsers: activityArray.reduce((sum, day) => sum + day.users, 0),
        engagedSessions: activityArray.reduce((sum, day) => sum + (day.posts + day.completions), 0),
        totalSessions: summary.totalCompletions || 0,
        avgEngagementRate: avgEngagementRate,
        totalEngagements: totalEngagements,
      });
    } catch (err) {
      console.error('Error fetching activity data:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getChartData = () => {
    if (!activityData.length) return null;

    return {
      labels: activityData.map((d) => d.date),
      datasets: [
        {
          type: 'bar',
          label: 'Daily Activity',
          data: activityData.map((d) => d.totalActivity),
          backgroundColor: 'rgba(59, 130, 246, 0.8)',
          borderColor: 'rgb(59, 130, 246)',
          borderWidth: 1,
          yAxisID: 'y',
        },
        {
          type: 'line',
          label: 'Engagement Rate (%)',
          data: activityData.map((d) => parseFloat(d.engagementRate)),
          borderColor: 'rgb(251, 191, 36)',
          backgroundColor: 'rgba(251, 191, 36, 0.1)',
          borderWidth: 3,
          tension: 0.4,
          pointRadius: 4,
          pointBackgroundColor: 'rgb(251, 191, 36)',
          yAxisID: 'y1',
        },
      ],
    };
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: 'index',
      intersect: false,
    },
    plugins: {
      legend: {
        position: 'top',
        align: 'end',
        labels: {
          usePointStyle: true,
          padding: 15,
          font: { size: 12 },
        },
      },
      title: {
        display: false,
      },
      tooltip: {
        callbacks: {
          label: function (context) {
            let label = context.dataset.label || '';
            if (label) {
              label += ': ';
            }
            if (context.parsed.y !== null) {
              if (context.datasetIndex === 1) {
                label += context.parsed.y + '%';
              } else {
                label += context.parsed.y;
              }
            }
            return label;
          },
        },
      },
    },
    scales: {
      y: {
        type: 'linear',
        display: true,
        position: 'left',
        beginAtZero: true,
        title: {
          display: true,
          text: 'Activity Count',
          font: { size: 11 },
        },
        grid: {
          color: 'rgba(0, 0, 0, 0.05)',
        },
      },
      y1: {
        type: 'linear',
        display: true,
        position: 'right',
        beginAtZero: true,
        max: 100,
        title: {
          display: true,
          text: 'Engagement Rate (%)',
          font: { size: 11 },
        },
        grid: {
          drawOnChartArea: false,
        },
        ticks: {
          callback: function (value) {
            return value + '%';
          },
        },
      },
      x: {
        grid: {
          display: false,
        },
        ticks: {
          maxRotation: 45,
          minRotation: 45,
          font: { size: 10 },
        },
      },
    },
  };

  const formatNumber = (num) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'm';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'k';
    return num.toString();
  };

  if (loading) {
    return <LoadingSpinner message="Loading activity analytics..." />;
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <p className="text-red-600 text-sm">Error: {error}</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Activity & Engagement</h2>
          <p className="text-sm text-gray-600 mt-1">
            Last 30 days platform activity with engagement trends
          </p>
        </div>
        <div className="text-4xl">📊</div>
      </div>

      {/* Chart */}
      <div style={{ height: '300px' }} className="mb-6">
        {getChartData() && <Chart type="bar" data={getChartData()} options={chartOptions} />}
      </div>

      {/* Summary Metrics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {/* Blue Cards - User Metrics */}
        <div className="bg-blue-600 rounded-lg p-4 text-white">
          <div className="text-xs font-medium opacity-90 mb-1">Total Users</div>
          <div className="text-3xl font-bold">{formatNumber(summaryMetrics.totalUsers)}</div>
        </div>

        <div className="bg-blue-600 rounded-lg p-4 text-white">
          <div className="text-xs font-medium opacity-90 mb-1">New Users (30d)</div>
          <div className="text-3xl font-bold">{formatNumber(summaryMetrics.newUsers)}</div>
        </div>

        <div className="bg-blue-600 rounded-lg p-4 text-white">
          <div className="text-xs font-medium opacity-90 mb-1">Active Sessions</div>
          <div className="text-3xl font-bold">{formatNumber(summaryMetrics.engagedSessions)}</div>
        </div>

        {/* Yellow Cards - Engagement Metrics */}
        <div className="bg-yellow-500 rounded-lg p-4 text-white">
          <div className="text-xs font-medium opacity-90 mb-1">Total Completions</div>
          <div className="text-3xl font-bold">{formatNumber(summaryMetrics.totalSessions)}</div>
        </div>

        <div className="bg-yellow-500 rounded-lg p-4 text-white">
          <div className="text-xs font-medium opacity-90 mb-1">Avg Engagement Rate</div>
          <div className="text-3xl font-bold">{summaryMetrics.avgEngagementRate}%</div>
        </div>

        <div className="bg-yellow-500 rounded-lg p-4 text-white">
          <div className="text-xs font-medium opacity-90 mb-1">Total Engagements</div>
          <div className="text-3xl font-bold">{formatNumber(summaryMetrics.totalEngagements)}</div>
        </div>
      </div>

      {/* Trend Analysis */}
      <div className="mt-6 p-4 bg-gradient-to-r from-blue-50 to-yellow-50 rounded-lg border border-blue-200">
        <h3 className="text-sm font-bold text-gray-900 mb-2 flex items-center">
          <span className="text-lg mr-2">📈</span>
          Trend Analysis
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
          <div className="flex items-start">
            <span className="text-green-600 font-bold mr-2">✓</span>
            <div>
              <span className="font-semibold text-gray-900">Activity Pattern:</span>
              <span className="text-gray-700 ml-1">
                {activityData.length > 0 &&
                activityData[activityData.length - 1].totalActivity > activityData[0].totalActivity
                  ? 'Trending upward - increased user participation'
                  : 'Stabilizing - consistent engagement levels'}
              </span>
            </div>
          </div>
          <div className="flex items-start">
            <span className="text-blue-600 font-bold mr-2">⚡</span>
            <div>
              <span className="font-semibold text-gray-900">Engagement Quality:</span>
              <span className="text-gray-700 ml-1">
                {summaryMetrics.avgEngagementRate > 200
                  ? 'Excellent - high interaction per post'
                  : summaryMetrics.avgEngagementRate > 100
                    ? 'Good - active community engagement'
                    : 'Growing - building engagement momentum'}
              </span>
            </div>
          </div>
          <div className="flex items-start">
            <span className="text-purple-600 font-bold mr-2">👥</span>
            <div>
              <span className="font-semibold text-gray-900">User Growth:</span>
              <span className="text-gray-700 ml-1">
                {summaryMetrics.newUsers > 50
                  ? 'Strong growth - attracting new users daily'
                  : 'Steady growth - consistent new member acquisition'}
              </span>
            </div>
          </div>
          <div className="flex items-start">
            <span className="text-orange-600 font-bold mr-2">🎯</span>
            <div>
              <span className="font-semibold text-gray-900">Completion Rate:</span>
              <span className="text-gray-700 ml-1">
                {summaryMetrics.totalSessions > 1000
                  ? 'High impact - strong challenge completion'
                  : 'Building momentum - increasing SDG contributions'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ActivityEngagementChart;
