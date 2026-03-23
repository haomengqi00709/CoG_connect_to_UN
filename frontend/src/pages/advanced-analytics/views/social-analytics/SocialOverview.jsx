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
import InsightStrip from '../../../../components/advanced-analytics/common/InsightStrip';
import ViewHeader from '../../../../components/advanced-analytics/common/ViewHeader';
import SectionCard from '../../../../components/advanced-analytics/common/SectionCard';
import NerdPanel from '../../../../components/common/NerdPanel';
import useNerdStats from '../../../../hooks/useNerdStats';
import { useAnalyticsView } from '../../../../hooks/useAnalyticsView';
import { accent, secondary, tertiary } from '../../../../utils/chartColors';

/**
 * Social Overview View
 * Post performance, activity summary, and top content creators.
 */
const SocialOverview = () => {
  const { colors, isDark } = useTheme();
  const { isNerdMode } = useNerdStats();

  const {
    loading,
    error,
    data,
    nerdStats,
    refetch: fetchData,
  } = useAnalyticsView(async () => {
    const t0 = Date.now();
    const [postPerfRes, activityRes, creatorsRes] = await Promise.all([
      analyticsAPI.getPostPerformance(),
      analyticsAPI.getSocialActivitySummary(),
      analyticsAPI.getTopContentCreators(),
    ]);
    const elapsed = Date.now() - t0;
    return {
      data: {
        postPerformance: Array.isArray(postPerfRes.data)
          ? postPerfRes.data
          : postPerfRes.data || {},
        activitySummary: activityRes.data || {},
        topCreators: Array.isArray(creatorsRes.data) ? creatorsRes.data : [],
      },
      nerdStats: {
        posts: {
          responseTime: elapsed,
          rowCount: Array.isArray(postPerfRes.data) ? postPerfRes.data.length : 1,
        },
        activity: { responseTime: elapsed, rowCount: 1 },
        creators: { responseTime: elapsed, rowCount: (creatorsRes.data || []).length },
      },
    };
  });

  if (loading) return <LoadingState message="Loading social overview..." />;
  if (error) return <ErrorState error={error} onRetry={fetchData} />;
  if (!data)
    return (
      <EmptyState
        title="No Social Data"
        message="Social analytics data is not available yet."
        icon="📱"
      />
    );

  const { postPerformance, activitySummary, topCreators } = data;

  // Flatten post performance — may be array or object
  const postRows = Array.isArray(postPerformance) ? postPerformance : [];
  const totalPosts = activitySummary.totalPosts ?? postRows.length ?? 0;
  const totalLikes =
    activitySummary.totalLikes ??
    postRows.reduce((s, p) => s + (parseInt(p.likes) || parseInt(p.likeCount) || 0), 0);
  const totalComments =
    activitySummary.totalComments ??
    postRows.reduce((s, p) => s + (parseInt(p.comments) || parseInt(p.commentCount) || 0), 0);
  const avgEngagement =
    totalPosts > 0 ? ((totalLikes + totalComments) / totalPosts).toFixed(1) : '0.0';

  // Post performance bar chart: top 10 posts by engagement
  const topPosts = [...postRows]
    .sort(
      (a, b) =>
        (parseInt(b.likes) || 0) +
        (parseInt(b.comments) || 0) -
        ((parseInt(a.likes) || 0) + (parseInt(a.comments) || 0)),
    )
    .slice(0, 10);

  const postBarData = {
    labels: topPosts.map((p, i) =>
      (p.content || p.title || `Post ${p.id || i + 1}`).substring(0, 20),
    ),
    datasets: [
      {
        label: 'Likes',
        data: topPosts.map((p) => parseInt(p.likes) || parseInt(p.likeCount) || 0),
        backgroundColor: accent(isDark),
        borderRadius: 4,
      },
      {
        label: 'Comments',
        data: topPosts.map((p) => parseInt(p.comments) || parseInt(p.commentCount) || 0),
        backgroundColor: secondary(isDark),
        borderRadius: 4,
      },
    ],
  };

  // Activity summary doughnut
  const activityDoughnutData = {
    labels: ['Posts', 'Likes', 'Comments'],
    datasets: [
      {
        data: [totalPosts, totalLikes, totalComments],
        backgroundColor: isDark
          ? ['#a78bfa', '#34d399', '#ec4899']
          : ['#3b82f6', '#10b981', '#f59e0b'],
        borderWidth: 2,
      },
    ],
  };

  // Top creators table
  const creatorColumns = [
    { key: 'rank', label: '#', width: '8%' },
    { key: 'username', label: 'Username', width: '22%' },
    { key: 'userType', label: 'Type', width: '14%' },
    { key: 'postCount', label: 'Posts', width: '14%' },
    { key: 'totalLikes', label: 'Total Likes', width: '14%' },
    { key: 'totalComments', label: 'Total Comments', width: '16%' },
    { key: 'engagementScore', label: 'Engagement', width: '12%' },
  ];

  const creatorRows = topCreators.map((c, i) => ({
    rank: i + 1,
    username: c.username || c.name || `User ${c.id}`,
    userType: c.userType || '—',
    postCount: parseInt(c.postCount) || parseInt(c.posts) || 0,
    totalLikes: (parseInt(c.totalLikes) || parseInt(c.likes) || 0).toLocaleString(),
    totalComments: (parseInt(c.totalComments) || parseInt(c.comments) || 0).toLocaleString(),
    engagementScore: c.engagementScore
      ? parseFloat(c.engagementScore).toFixed(1)
      : ((parseInt(c.totalLikes) || 0) + (parseInt(c.totalComments) || 0)).toLocaleString(),
  }));

  const viralPost = topPosts[0];
  const viralEngagement = viralPost
    ? (parseInt(viralPost.likes) || 0) + (parseInt(viralPost.comments) || 0)
    : 0;

  return (
    <div className="space-y-6">
      <ViewHeader
        title="Social Overview"
        subtitle="Post performance, activity summary, and top content creators"
      />

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          icon="📝"
          label="Total Posts"
          value={Number(totalPosts).toLocaleString()}
          description="All published posts"
          color="blue"
        />
        <StatCard
          icon="❤️"
          label="Total Likes"
          value={Number(totalLikes).toLocaleString()}
          description="Across all posts"
          color="red"
        />
        <StatCard
          icon="💬"
          label="Total Comments"
          value={Number(totalComments).toLocaleString()}
          description="Discussion activity"
          color="green"
        />
        <StatCard
          icon="📊"
          label="Avg Engagement"
          value={avgEngagement}
          description="Likes + comments per post"
          color="purple"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top posts bar chart */}
        <ChartCard
          title="Top Posts by Engagement"
          subtitle="Most liked and commented posts — identifies viral content patterns"
          nerdPanel={
            isNerdMode && (
              <NerdPanel
                inline
                info={{
                  title: 'Post Performance',
                  endpoint: '/api/analytics/social/post-performance',
                  params: {},
                  description: 'Per-post like and comment counts ordered by total engagement.',
                  sql: `SELECT p.id, p.content,
  COUNT(DISTINCT l.id) AS likes,
  COUNT(DISTINCT c.id) AS comments,
  COUNT(DISTINCT l.id) + COUNT(DISTINCT c.id) AS engagement_score
FROM "Post" p
LEFT JOIN "PostLike" l ON l."postId" = p.id
LEFT JOIN "Comment" c ON c."postId" = p.id
GROUP BY p.id, p.content
ORDER BY engagement_score DESC
LIMIT 20`,
                  sqlParams: [],
                }}
                responseTime={nerdStats.posts?.responseTime}
                rowCount={nerdStats.posts?.rowCount}
              />
            )
          }
          footer={
            <InsightStrip
              items={[
                ...(viralPost
                  ? [
                      {
                        icon: '🔥',
                        label: 'Most viral post:',
                        value: `${viralEngagement} interactions`,
                        signal: 'positive',
                      },
                    ]
                  : []),
                {
                  icon: '📊',
                  label: 'Avg engagement:',
                  value: `${avgEngagement} per post`,
                  signal: Number(avgEngagement) >= 5 ? 'positive' : 'neutral',
                },
                {
                  icon: '💡',
                  label: 'Tip:',
                  value: 'Pin high-engagement posts to inspire similar content from other users',
                  signal: 'info',
                },
              ]}
            />
          }
        >
          <ThemedBarChart
            data={postBarData}
            options={{
              indexAxis: 'y',
              scales: { x: { beginAtZero: true } },
            }}
          />
        </ChartCard>

        {/* Activity summary doughnut */}
        <ChartCard
          title="Activity Type Distribution"
          subtitle="Proportion of posts, likes, and comments — shows which social behaviours dominate"
          nerdPanel={
            isNerdMode && (
              <NerdPanel
                inline
                info={{
                  title: 'Social Activity Summary',
                  endpoint: '/api/analytics/social/activity-summary',
                  params: {},
                  description: 'Platform-wide totals for posts, likes, and comments.',
                  sql: `SELECT
  (SELECT COUNT(*) FROM "Post") AS total_posts,
  (SELECT COUNT(*) FROM "PostLike") AS total_likes,
  (SELECT COUNT(*) FROM "Comment") AS total_comments`,
                  sqlParams: [],
                }}
                responseTime={nerdStats.activity?.responseTime}
                rowCount={nerdStats.activity?.rowCount}
              />
            )
          }
          footer={
            <InsightStrip
              items={[
                {
                  icon: '❤️',
                  label: 'Likes:',
                  value: `${Number(totalLikes).toLocaleString()} reactions recorded`,
                  signal: 'positive',
                },
                {
                  icon: '💬',
                  label: 'Comments:',
                  value: `${Number(totalComments).toLocaleString()} discussions started`,
                  signal: 'positive',
                },
              ]}
            />
          }
        >
          <ThemedDoughnutChart data={activityDoughnutData} />
        </ChartCard>
      </div>

      {/* Top creators table */}
      <ChartCard
        title="Top Content Creators"
        subtitle="Most active and influential users driving social engagement on the platform"
        height="auto"
        nerdPanel={
          isNerdMode && (
            <NerdPanel
              inline
              info={{
                title: 'Top Content Creators',
                endpoint: '/api/analytics/social/top-creators',
                params: {},
                description: 'Users ranked by post count, total likes, and total comments.',
                sql: `SELECT u.id, u.username, u."userType",
  COUNT(DISTINCT p.id) AS post_count,
  COUNT(DISTINCT l.id) AS total_likes,
  COUNT(DISTINCT c.id) AS total_comments,
  COUNT(DISTINCT l.id) + COUNT(DISTINCT c.id) AS engagement_score
FROM "User" u
JOIN "Post" p ON p."authorId" = u.id
LEFT JOIN "PostLike" l ON l."postId" = p.id
LEFT JOIN "Comment" c ON c."postId" = p.id
GROUP BY u.id, u.username, u."userType"
ORDER BY engagement_score DESC
LIMIT 25`,
                sqlParams: [],
              }}
              responseTime={nerdStats.creators?.responseTime}
              rowCount={nerdStats.creators?.rowCount}
            />
          )
        }
      >
        <DataTable
          columns={creatorColumns}
          data={creatorRows}
          emptyMessage="No creator data available"
        />
      </ChartCard>

      {/* Engagement insights */}
      <SectionCard title="Platform Social Health">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {
              icon: '📈',
              title: 'Engagement Rate',
              body:
                totalPosts > 0
                  ? `${avgEngagement} avg interactions/post across ${Number(totalPosts).toLocaleString()} posts`
                  : 'No posts tracked yet',
            },
            {
              icon: '🏆',
              title: 'Top Creator',
              body:
                topCreators.length > 0
                  ? `${topCreators[0].username || topCreators[0].name} leads with ${parseInt(topCreators[0].postCount) || parseInt(topCreators[0].posts) || 0} posts`
                  : 'No creator data available',
            },
            {
              icon: '💬',
              title: 'Community Voice',
              body:
                totalComments > 0
                  ? `${Number(totalComments).toLocaleString()} comments show an active discussion culture`
                  : 'Encourage users to comment on posts',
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

export default SocialOverview;
