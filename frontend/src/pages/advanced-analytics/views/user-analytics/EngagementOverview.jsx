// @author Nishitha Thatha Anil
import React from 'react';
import { useTheme } from '../../../../context/ThemeContext';
import { analyticsAPI } from '../../../../services/api';
import StatCard from '../../../../components/advanced-analytics/cards/StatCard';
import ChartCard from '../../../../components/advanced-analytics/cards/ChartCard';
import ThemedLineChart from '../../../../components/advanced-analytics/charts/ThemedLineChart';
import ThemedAreaChart from '../../../../components/advanced-analytics/charts/ThemedAreaChart';
import ThemedBarChart from '../../../../components/advanced-analytics/charts/ThemedBarChart';
import LoadingState from '../../../../components/advanced-analytics/common/LoadingState';
import ErrorState from '../../../../components/advanced-analytics/common/ErrorState';
import EmptyState from '../../../../components/advanced-analytics/common/EmptyState';
import InsightStrip from '../../../../components/advanced-analytics/common/InsightStrip';
import ViewHeader from '../../../../components/advanced-analytics/common/ViewHeader';
import NerdPanel from '../../../../components/common/NerdPanel';
import useNerdStats from '../../../../hooks/useNerdStats';
import { useAnalyticsView } from '../../../../hooks/useAnalyticsView';
import {
  accent,
  tertiary,
  teal,
  accentAlpha,
  tertiaryAlpha,
  tealAlpha,
} from '../../../../utils/chartColors';
import { NERD_SQL } from '../../../../utils/nerdSql';

/**
 * Engagement Overview View
 * User engagement metrics and social activity trends
 */
const EngagementOverview = () => {
  const { isDark } = useTheme();
  const { isNerdMode } = useNerdStats();

  const {
    loading,
    error,
    data: engagementData,
    nerdStats,
    refetch: fetchEngagementData,
  } = useAnalyticsView(async () => {
    const t0 = Date.now();
    const [userGrowth, socialEngagement, dashboardSummary] = await Promise.all([
      analyticsAPI.getUserGrowthTimeline(),
      analyticsAPI.getSocialEngagementTrends({ days: 365 }),
      analyticsAPI.getDashboardSummary(),
    ]);

    const elapsed = Date.now() - t0;
    return {
      data: {
        userGrowth: userGrowth.data || [],
        socialEngagement: socialEngagement.data || [],
        summary: dashboardSummary.data,
      },
      nerdStats: {
        growth: { responseTime: elapsed, rowCount: (userGrowth.data || []).length },
        social: { responseTime: elapsed, rowCount: (socialEngagement.data || []).length },
        dashboard: { responseTime: elapsed, rowCount: 1 },
      },
    };
  });

  if (loading) return <LoadingState message="Loading engagement metrics..." />;
  if (error) return <ErrorState error={error} onRetry={fetchEngagementData} />;
  if (!engagementData)
    return (
      <EmptyState
        title="No Engagement Data"
        message="Engagement metrics are not available at this time."
      />
    );

  const { userGrowth, socialEngagement, summary } = engagementData;

  // API returns flat array of rows: { period, new_users, cumulative_total, ... }
  const growthTimeline = Array.isArray(userGrowth) ? userGrowth : [];
  // API returns flat array of rows: { period, metric, count } (long format) → pivot to wide
  const socialRows = Array.isArray(socialEngagement) ? socialEngagement : [];
  const socialByDate = {};
  socialRows.forEach((row) => {
    const d = row.period
      ? new Date(row.period).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
      : '';
    if (!socialByDate[d]) socialByDate[d] = { date: d, posts: 0, comments: 0, likes: 0 };
    socialByDate[d][row.metric] = parseInt(row.count) || 0;
  });
  const socialTimeline = Object.values(socialByDate);

  const totalPosts = socialTimeline.reduce((s, r) => s + r.posts, 0);
  const totalComments = socialTimeline.reduce((s, r) => s + r.comments, 0);
  const totalLikes = socialTimeline.reduce((s, r) => s + r.likes, 0);

  // Prepare user growth chart data
  const userGrowthChartData = {
    labels: growthTimeline.map((item) =>
      item.period
        ? new Date(item.period).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
        : '',
    ),
    datasets: [
      {
        label: 'Cumulative Users',
        data: growthTimeline.map((item) => parseInt(item.cumulativeTotal) || 0),
        borderColor: accent(isDark),
        backgroundColor: accentAlpha(isDark),
        tension: 0.4,
        fill: true,
      },
      {
        label: 'New Users',
        data: growthTimeline.map((item) => parseInt(item.totalNew) || 0),
        borderColor: tertiary(isDark),
        backgroundColor: tertiaryAlpha(isDark),
        tension: 0.4,
        fill: true,
      },
    ],
  };

  // Prepare social engagement stacked area chart
  const socialEngagementChartData = {
    labels: socialTimeline.map((item) => item.date),
    datasets: [
      {
        label: 'Posts',
        data: socialTimeline.map((item) => item.posts),
        backgroundColor: accentAlpha(isDark, 0.6),
        borderColor: accent(isDark),
      },
      {
        label: 'Comments',
        data: socialTimeline.map((item) => item.comments),
        backgroundColor: tertiaryAlpha(isDark, 0.6),
        borderColor: tertiary(isDark),
      },
      {
        label: 'Likes',
        data: socialTimeline.map((item) => item.likes),
        backgroundColor: tealAlpha(isDark, 0.6),
        borderColor: teal(isDark),
      },
    ],
  };

  // Engagement rate by day
  const engagementRateData = {
    labels: socialTimeline.map((item) => item.date),
    datasets: [
      {
        label: 'Total Interactions',
        data: socialTimeline.map((item) => item.posts + item.comments + item.likes),
        backgroundColor: accent(isDark),
      },
    ],
  };

  // ── Summary helpers ──────────────────────────────────────────
  const activeUsersPct =
    summary?.totalUsers > 0
      ? (((summary.totalActiveUsers || 0) / summary.totalUsers) * 100).toFixed(1)
      : 0;

  // ── Insight helpers ──────────────────────────────────────────
  // User Growth insights
  const firstCumulative = parseInt(growthTimeline[0]?.cumulativeTotal) || 0;
  const lastCumulative = parseInt(growthTimeline[growthTimeline.length - 1]?.cumulativeTotal) || 0;
  const growthPct =
    firstCumulative > 0
      ? (((lastCumulative - firstCumulative) / firstCumulative) * 100).toFixed(1)
      : null;
  const peakNewUsersRow = growthTimeline.reduce(
    (max, r) => ((parseInt(r.totalNew) || 0) > (parseInt(max?.totalNew) || 0) ? r : max),
    growthTimeline[0],
  );
  const peakNewUsersDate = peakNewUsersRow?.period
    ? new Date(peakNewUsersRow.period).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      })
    : null;
  const peakNewUsersCount = parseInt(peakNewUsersRow?.totalNew) || 0;
  const growthTrend =
    growthPct === null
      ? null
      : parseFloat(growthPct) > 5
        ? 'up'
        : parseFloat(growthPct) < -5
          ? 'down'
          : 'flat';

  // Social Engagement insights
  const peakSocialDay = [...socialTimeline].sort(
    (a, b) => b.posts + b.comments + b.likes - (a.posts + a.comments + a.likes),
  )[0];
  const dominantType = ['posts', 'comments', 'likes'].reduce(
    (best, type) =>
      ({ posts: totalPosts, comments: totalComments, likes: totalLikes })[type] >
      { posts: totalPosts, comments: totalComments, likes: totalLikes }[best]
        ? type
        : best,
    'posts',
  );
  const engagementPerPost =
    totalPosts > 0 ? ((totalComments + totalLikes) / totalPosts).toFixed(1) : 0;

  // Daily Engagement Rate insights
  const dailyTotals = socialTimeline.map((r) => ({
    date: r.date,
    total: r.posts + r.comments + r.likes,
  }));
  const avgDaily = dailyTotals.length
    ? Math.round(dailyTotals.reduce((s, r) => s + r.total, 0) / dailyTotals.length)
    : 0;
  const bestDay = [...dailyTotals].sort((a, b) => b.total - a.total)[0];
  const aboveAvgDays = dailyTotals.filter((r) => r.total > avgDaily).length;

  return (
    <div className="space-y-6">
      <ViewHeader
        title="Engagement Overview"
        subtitle="User engagement metrics and social activity trends"
      />

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard label="Total Users" value={summary?.totalUsers || 0} icon="👥" />
        <StatCard
          label="Active Users"
          value={summary?.totalActiveUsers || 0}
          icon="⚡"
          description={`${activeUsersPct}% of total`}
        />
        <StatCard
          label="Total Posts"
          value={parseInt(summary?.totalPosts) || totalPosts}
          icon="📝"
        />
        <StatCard
          label="Total Interactions"
          value={totalComments + totalLikes}
          icon="💬"
          description={`${totalComments} comments, ${totalLikes} likes`}
        />
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard
          title="User Growth Trend"
          subtitle="Is your user base growing or plateauing? Compares new signups vs total registered users over time."
          nerdPanel={
            isNerdMode && (
              <NerdPanel
                inline
                info={{
                  title: 'User Growth Trend',
                  description:
                    'Weekly user signups with cumulative total — compare new vs retained growth.',
                  ...NERD_SQL.userGrowth,
                }}
                responseTime={nerdStats.growth?.responseTime}
                rowCount={nerdStats.growth?.rowCount}
              />
            )
          }
          footer={
            <InsightStrip
              items={[
                ...(growthTrend
                  ? [
                      {
                        icon: growthTrend === 'up' ? '📈' : growthTrend === 'down' ? '📉' : '➡️',
                        label:
                          growthTrend === 'up'
                            ? 'Growing'
                            : growthTrend === 'down'
                              ? 'Declining'
                              : 'Flat',
                        value: `${growthPct > 0 ? '+' : ''}${growthPct}% over period`,
                        signal:
                          growthTrend === 'up'
                            ? 'positive'
                            : growthTrend === 'down'
                              ? 'negative'
                              : 'neutral',
                      },
                    ]
                  : []),
                ...(peakNewUsersDate && peakNewUsersCount > 0
                  ? [
                      {
                        icon: '🏆',
                        label: 'Peak day',
                        value: `${peakNewUsersDate} — ${peakNewUsersCount} new users`,
                        signal: 'info',
                      },
                    ]
                  : []),
                {
                  icon: '💡',
                  label: 'Tip',
                  value: 'Consistent growth above 5%/period signals healthy acquisition.',
                  signal: 'info',
                },
              ]}
            />
          }
        >
          <ThemedLineChart data={userGrowthChartData} />
        </ChartCard>

        <ChartCard
          title="Social Engagement Over Time"
          subtitle="How active is your community day to day? Tracks posts, comments and likes as signals of platform health."
          nerdPanel={
            isNerdMode && (
              <NerdPanel
                inline
                info={{
                  title: 'Social Engagement Over Time',
                  description:
                    'Daily posts, comments, and likes in long format — pivot by metric for stacked area chart.',
                  ...NERD_SQL.socialTrends,
                }}
                responseTime={nerdStats.social?.responseTime}
                rowCount={nerdStats.social?.rowCount}
              />
            )
          }
          footer={
            <InsightStrip
              items={[
                ...(peakSocialDay
                  ? [
                      {
                        icon: '🔥',
                        label: 'Most active day',
                        value: `${peakSocialDay.date} — ${peakSocialDay.posts + peakSocialDay.comments + peakSocialDay.likes} interactions`,
                        signal: 'positive',
                      },
                    ]
                  : []),
                {
                  icon: '👑',
                  label: 'Top activity',
                  value: `${dominantType.charAt(0).toUpperCase() + dominantType.slice(1)} lead (${
                    dominantType === 'posts'
                      ? totalPosts
                      : dominantType === 'comments'
                        ? totalComments
                        : totalLikes
                  } total)`,
                  signal: 'info',
                },
                {
                  icon: '💬',
                  label: 'Engagement rate',
                  value: `${engagementPerPost} reactions per post`,
                  signal: parseFloat(engagementPerPost) >= 2 ? 'positive' : 'neutral',
                },
              ]}
            />
          }
        >
          <ThemedAreaChart data={socialEngagementChartData} />
        </ChartCard>
      </div>

      {/* Charts Row 2 */}
      <ChartCard
        title="Daily Engagement Rate"
        subtitle="Which days drive the most community interaction? Spot spikes, dead zones, and your platform's natural rhythm."
        nerdPanel={
          isNerdMode && (
            <NerdPanel
              inline
              info={{
                title: 'Daily Engagement Rate',
                description:
                  'Total interactions (posts+comments+likes) per day — reveals daily engagement rhythm.',
                ...NERD_SQL.socialTrends,
              }}
              responseTime={nerdStats.social?.responseTime}
              rowCount={nerdStats.social?.rowCount}
            />
          )
        }
        footer={
          <InsightStrip
            items={[
              ...(bestDay
                ? [
                    {
                      icon: '⭐',
                      label: 'Best day',
                      value: `${bestDay.date} — ${bestDay.total} interactions`,
                      signal: 'positive',
                    },
                  ]
                : []),
              {
                icon: '📊',
                label: 'Daily average',
                value: `${avgDaily} interactions/day`,
                signal: 'info',
              },
              ...(dailyTotals.length > 0
                ? [
                    {
                      icon: '📅',
                      label: 'Above average',
                      value: `${aboveAvgDays} of ${dailyTotals.length} days`,
                      signal: aboveAvgDays / dailyTotals.length >= 0.5 ? 'positive' : 'neutral',
                    },
                  ]
                : []),
            ]}
          />
        }
      >
        <ThemedBarChart data={engagementRateData} />
      </ChartCard>
    </div>
  );
};

export default EngagementOverview;
