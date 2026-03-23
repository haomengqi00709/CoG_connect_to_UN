// @author Nishitha Thatha Anil
import React from 'react';
import { useTheme } from '../../../../context/ThemeContext';
import { analyticsAPI } from '../../../../services/api';
import StatCard from '../../../../components/advanced-analytics/cards/StatCard';
import ChartCard from '../../../../components/advanced-analytics/cards/ChartCard';
import ThemedLineChart from '../../../../components/advanced-analytics/charts/ThemedLineChart';
import ThemedBarChart from '../../../../components/advanced-analytics/charts/ThemedBarChart';
import LoadingState from '../../../../components/advanced-analytics/common/LoadingState';
import ErrorState from '../../../../components/advanced-analytics/common/ErrorState';
import EmptyState from '../../../../components/advanced-analytics/common/EmptyState';
import ViewHeader from '../../../../components/advanced-analytics/common/ViewHeader';
import NerdPanel from '../../../../components/common/NerdPanel';
import useNerdStats from '../../../../hooks/useNerdStats';
import { useAnalyticsView } from '../../../../hooks/useAnalyticsView';
import { accent, accentAlpha, secondary } from '../../../../utils/chartColors';
import { NERD_SQL } from '../../../../utils/nerdSql';

/**
 * Comment Activity View
 * Comment metrics and engagement analysis
 *
 * API shape:
 *   getSocialEngagementTrends → [{period, metric, count}]
 *   metric values: 'posts', 'likes', 'comments'
 */
const CommentActivity = () => {
  const { isDark } = useTheme();
  const { isNerdMode } = useNerdStats();

  const {
    loading,
    error,
    data: commentData,
    nerdStats,
    refetch: fetchCommentData,
  } = useAnalyticsView(async () => {
    const t0 = Date.now();
    const res = await analyticsAPI.getSocialEngagementTrends({ days: 365 });
    const elapsed = Date.now() - t0;
    const rows = Array.isArray(res.data) ? res.data : [];

    // Pivot long-format rows into {date, posts, comments, likes}
    const byDate = {};
    rows.forEach((row) => {
      const d = row.period
        ? new Date(row.period).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
        : '';
      if (!byDate[d]) byDate[d] = { date: d, posts: 0, comments: 0, likes: 0 };
      byDate[d][row.metric] = (byDate[d][row.metric] || 0) + (parseInt(row.count) || 0);
    });
    const timeline = Object.values(byDate).sort((a, b) => (a.date < b.date ? -1 : 1));

    return {
      data: { timeline },
      nerdStats: {
        engagement: { responseTime: elapsed, rowCount: (res.data || []).length },
      },
    };
  });

  if (loading) return <LoadingState message="Loading comment activity..." />;
  if (error) return <ErrorState error={error} onRetry={fetchCommentData} />;
  if (!commentData || !commentData.timeline.length)
    return (
      <EmptyState
        title="No Comment Data"
        message="Comment activity data is not available at this time."
      />
    );

  const { timeline } = commentData;

  const totalComments = timeline.reduce((s, r) => s + r.comments, 0);
  const totalPosts = timeline.reduce((s, r) => s + r.posts, 0);
  const totalLikes = timeline.reduce((s, r) => s + r.likes, 0);
  const avgCommentsPerPost = totalPosts > 0 ? (totalComments / totalPosts).toFixed(1) : '0';

  // Comments over time
  const commentsOverTimeData = {
    labels: timeline.map((r) => r.date),
    datasets: [
      {
        label: 'Comments',
        data: timeline.map((r) => r.comments),
        borderColor: accent(isDark),
        backgroundColor: accentAlpha(isDark),
        tension: 0.4,
        fill: true,
      },
    ],
  };

  // Comments vs Posts over time
  const commentsPostsData = {
    labels: timeline.map((r) => r.date),
    datasets: [
      {
        label: 'Comments',
        data: timeline.map((r) => r.comments),
        borderColor: accent(isDark),
        backgroundColor: 'transparent',
        tension: 0.4,
      },
      {
        label: 'Posts',
        data: timeline.map((r) => r.posts),
        borderColor: secondary(isDark),
        backgroundColor: 'transparent',
        tension: 0.4,
      },
    ],
  };

  // Daily totals bar
  const dailyTotalsData = {
    labels: timeline.map((r) => r.date),
    datasets: [
      {
        label: 'Comments',
        data: timeline.map((r) => r.comments),
        backgroundColor: accent(isDark),
        borderRadius: 4,
      },
      {
        label: 'Likes',
        data: timeline.map((r) => r.likes),
        backgroundColor: secondary(isDark),
        borderRadius: 4,
      },
    ],
  };

  // Peak comment day
  const peakDay = [...timeline].sort((a, b) => b.comments - a.comments)[0];

  return (
    <div className="space-y-6">
      <ViewHeader
        title="Comment Activity"
        subtitle="Comment engagement metrics and user participation analysis"
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          label="Total Comments"
          value={totalComments}
          icon="💬"
          description="Over tracked period"
          color="blue"
        />
        <StatCard
          label="Comments per Post"
          value={avgCommentsPerPost}
          icon="📊"
          description="Average engagement"
          color="green"
        />
        <StatCard
          label="Total Posts"
          value={totalPosts}
          icon="📝"
          description="Over tracked period"
          color="purple"
        />
        <StatCard
          label="Total Likes"
          value={totalLikes}
          icon="❤️"
          description="Over tracked period"
          color="orange"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard
          title="Comments Over Time"
          subtitle="Daily comment volume"
          nerdPanel={
            isNerdMode && (
              <NerdPanel
                inline
                info={{
                  title: 'Comments Over Time',
                  description:
                    'Daily comment and interaction counts from social_trends long-format data.',
                  ...NERD_SQL.socialTrends,
                }}
                responseTime={nerdStats.engagement?.responseTime}
                rowCount={nerdStats.engagement?.rowCount}
              />
            )
          }
        >
          <ThemedLineChart data={commentsOverTimeData} />
        </ChartCard>

        <ChartCard
          title="Comments vs Posts"
          subtitle="Comparing publishing and discussion activity"
          nerdPanel={
            isNerdMode && (
              <NerdPanel
                inline
                info={{
                  title: 'Comments vs Posts',
                  description:
                    'Daily comment and interaction counts from social_trends long-format data.',
                  ...NERD_SQL.socialTrends,
                }}
                responseTime={nerdStats.engagement?.responseTime}
                rowCount={nerdStats.engagement?.rowCount}
              />
            )
          }
        >
          <ThemedLineChart data={commentsPostsData} />
        </ChartCard>
      </div>

      <ChartCard
        title="Daily Comments & Likes"
        subtitle={
          peakDay ? `Peak day: ${peakDay.date} — ${peakDay.comments} comments` : 'Daily breakdown'
        }
        nerdPanel={
          isNerdMode && (
            <NerdPanel
              inline
              info={{
                title: 'Daily Comments & Likes',
                description:
                  'Daily comment and interaction counts from social_trends long-format data.',
                ...NERD_SQL.socialTrends,
              }}
              responseTime={nerdStats.engagement?.responseTime}
              rowCount={nerdStats.engagement?.rowCount}
            />
          )
        }
      >
        <ThemedBarChart
          data={dailyTotalsData}
          options={{ scales: { x: { stacked: false }, y: { beginAtZero: true } } }}
        />
      </ChartCard>
    </div>
  );
};

export default CommentActivity;
