// @author Nishitha Thatha Anil
import React from 'react';
import { useTheme } from '../../../../context/ThemeContext';
import { analyticsAPI } from '../../../../services/api';
import StatCard from '../../../../components/advanced-analytics/cards/StatCard';
import ChartCard from '../../../../components/advanced-analytics/cards/ChartCard';
import ThemedLineChart from '../../../../components/advanced-analytics/charts/ThemedLineChart';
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
import { accent, tertiary, teal } from '../../../../utils/chartColors';
import { NERD_SQL } from '../../../../utils/nerdSql';

/**
 * Post Engagement View
 * Social post engagement metrics and trends
 */
const PostEngagement = () => {
  const { colors, isDark } = useTheme();
  const { isNerdMode } = useNerdStats();

  const {
    loading,
    error,
    data: engagementData,
    nerdStats,
    refetch: fetchEngagementData,
  } = useAnalyticsView(async () => {
    const t0 = Date.now();
    const socialEngagement = await analyticsAPI.getSocialEngagementTrends({ days: 365 });
    const elapsed = Date.now() - t0;

    return {
      data: {
        social: socialEngagement.data,
      },
      nerdStats: {
        engagement: { responseTime: elapsed, rowCount: (socialEngagement.data || []).length },
      },
    };
  });

  if (loading) return <LoadingState message="Loading post engagement..." />;
  if (error) return <ErrorState error={error} onRetry={fetchEngagementData} />;
  if (!engagementData)
    return (
      <EmptyState
        title="No Engagement Data"
        message="Post engagement data is not available at this time."
      />
    );

  const { social } = engagementData;

  // API returns long-format rows: {period, metric, count} — pivot to wide per date
  const socialRows = Array.isArray(social) ? social : [];
  const byDate = {};
  socialRows.forEach((row) => {
    const d = row.period
      ? new Date(row.period).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
      : '';
    if (!byDate[d]) byDate[d] = { date: d, posts: 0, comments: 0, likes: 0 };
    byDate[d][row.metric] = parseInt(row.count) || 0;
  });
  const timeline = Object.values(byDate);

  const totalPosts = timeline.reduce((s, r) => s + r.posts, 0);
  const totalLikes = timeline.reduce((s, r) => s + r.likes, 0);
  const totalComments = timeline.reduce((s, r) => s + r.comments, 0);
  const totalEngagement = totalLikes + totalComments;
  const avgEngagementPerPost = totalPosts > 0 ? (totalEngagement / totalPosts).toFixed(1) : '0.0';

  // Engagement trend over time
  const engagementTrendData = {
    labels: timeline.map((item) => item.date),
    datasets: [
      {
        label: 'Posts',
        data: timeline.map((item) => item.posts),
        borderColor: accent(isDark),
        backgroundColor: 'transparent',
        tension: 0.4,
        yAxisID: 'y',
      },
      {
        label: 'Comments',
        data: timeline.map((item) => item.comments),
        borderColor: tertiary(isDark),
        backgroundColor: 'transparent',
        tension: 0.4,
        yAxisID: 'y',
      },
      {
        label: 'Likes',
        data: timeline.map((item) => item.likes),
        borderColor: teal(isDark),
        backgroundColor: 'transparent',
        tension: 0.4,
        yAxisID: 'y',
      },
    ],
  };

  // Engagement breakdown bar — derived from real totals
  const postTypeEngagementData = {
    labels: ['Posts', 'Likes', 'Comments'],
    datasets: [
      {
        label: 'Total Count',
        data: [totalPosts, totalLikes, totalComments],
        backgroundColor: isDark
          ? ['#a78bfa', '#ec4899', '#14b8a6']
          : ['#3b82f6', '#10b981', '#f59e0b'],
      },
    ],
  };

  // Top posts table — show top days by total engagement
  const topPostsColumns = [
    { key: 'date', label: 'Date', width: '25%' },
    { key: 'posts', label: 'Posts', width: '20%' },
    { key: 'likes', label: 'Likes', width: '20%' },
    { key: 'comments', label: 'Comments', width: '20%' },
    { key: 'engagement', label: 'Total', width: '15%' },
  ];

  const topPostsData = [...timeline]
    .sort((a, b) => b.likes + b.comments - (a.likes + a.comments))
    .slice(0, 10)
    .map((item) => ({
      date: item.date,
      posts: item.posts,
      likes: item.likes,
      comments: item.comments,
      engagement: item.likes + item.comments,
    }));

  return (
    <div className="space-y-6">
      <ViewHeader
        title="Post Engagement"
        subtitle="Social post engagement metrics and interaction trends"
      />

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard label="Total Posts" value={totalPosts} icon="📝" />
        <StatCard label="Total Likes" value={totalLikes} icon="❤️" description="All time" />
        <StatCard label="Total Comments" value={totalComments} icon="💬" description="All time" />
        <StatCard
          label="Avg Engagement"
          value={avgEngagementPerPost}
          icon="📊"
          description="Per post"
        />
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard
          title="Engagement Trend Over Time"
          nerdPanel={
            isNerdMode && (
              <NerdPanel
                inline
                info={{
                  title: 'Engagement Trend Over Time',
                  description:
                    'Daily posts, comments, and likes in long format — pivot by metric for charting.',
                  ...NERD_SQL.socialTrends,
                }}
                responseTime={nerdStats.engagement?.responseTime}
                rowCount={nerdStats.engagement?.rowCount}
              />
            )
          }
        >
          <ThemedLineChart
            data={engagementTrendData}
            options={{
              scales: {
                y: {
                  beginAtZero: true,
                },
              },
            }}
          />
        </ChartCard>

        <ChartCard
          title="Total Activity Breakdown"
          nerdPanel={
            isNerdMode && (
              <NerdPanel
                inline
                info={{
                  title: 'Total Activity Breakdown',
                  description:
                    'Daily posts, comments, and likes in long format — pivot by metric for charting.',
                  ...NERD_SQL.socialTrends,
                }}
                responseTime={nerdStats.engagement?.responseTime}
                rowCount={nerdStats.engagement?.rowCount}
              />
            )
          }
        >
          <ThemedBarChart
            data={postTypeEngagementData}
            options={{
              scales: {
                y: {
                  beginAtZero: true,
                },
              },
            }}
          />
        </ChartCard>
      </div>

      {/* Top Posts Table */}
      <ChartCard
        title="Most Active Days"
        height="auto"
        nerdPanel={
          isNerdMode && (
            <NerdPanel
              inline
              info={{
                title: 'Most Active Days',
                description:
                  'Daily posts, comments, and likes in long format — pivot by metric for charting.',
                ...NERD_SQL.socialTrends,
              }}
              responseTime={nerdStats.engagement?.responseTime}
              rowCount={nerdStats.engagement?.rowCount}
            />
          )
        }
      >
        <DataTable
          columns={topPostsColumns}
          data={topPostsData}
          emptyMessage="No post data available"
        />
      </ChartCard>

      {/* Engagement Insights */}
      <SectionCard title="Engagement Insights">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className={`p-4 rounded-lg ${colors.inlineCard}`}>
            <div className="text-2xl mb-2">📈</div>
            <div className={`font-semibold ${colors.textPrimary} mb-1`}>Peak Day</div>
            <div className={`text-sm ${colors.textSecondary}`}>
              {topPostsData[0]?.date
                ? `Most activity on ${topPostsData[0].date} with ${topPostsData[0].engagement} interactions`
                : 'No activity data available'}
            </div>
          </div>
          <div className={`p-4 rounded-lg ${colors.inlineCard}`}>
            <div className="text-2xl mb-2">🎯</div>
            <div className={`font-semibold ${colors.textPrimary} mb-1`}>Engagement Rate</div>
            <div className={`text-sm ${colors.textSecondary}`}>
              {totalPosts > 0
                ? `${avgEngagementPerPost} interactions per post across ${totalPosts} posts`
                : 'No posts tracked in this period'}
            </div>
          </div>
        </div>
      </SectionCard>
    </div>
  );
};

export default PostEngagement;
