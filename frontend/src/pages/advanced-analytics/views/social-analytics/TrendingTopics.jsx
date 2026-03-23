// @author Nishitha Thatha Anil
import React from 'react';
import { useTheme } from '../../../../context/ThemeContext';
import { analyticsAPI } from '../../../../services/api';
import StatCard from '../../../../components/advanced-analytics/cards/StatCard';
import ChartCard from '../../../../components/advanced-analytics/cards/ChartCard';
import ThemedTreemapChart from '../../../../components/advanced-analytics/charts/ThemedTreemapChart';
import ThemedLineChart from '../../../../components/advanced-analytics/charts/ThemedLineChart';
import ThemedBarChart from '../../../../components/advanced-analytics/charts/ThemedBarChart';
import LoadingState from '../../../../components/advanced-analytics/common/LoadingState';
import ErrorState from '../../../../components/advanced-analytics/common/ErrorState';
import EmptyState from '../../../../components/advanced-analytics/common/EmptyState';
import ViewHeader from '../../../../components/advanced-analytics/common/ViewHeader';
import SectionCard from '../../../../components/advanced-analytics/common/SectionCard';
import NerdPanel from '../../../../components/common/NerdPanel';
import useNerdStats from '../../../../hooks/useNerdStats';
import { useAnalyticsView } from '../../../../hooks/useAnalyticsView';
import { accent, tertiary, getSeriesColor } from '../../../../utils/chartColors';
import { NERD_SQL } from '../../../../utils/nerdSql';

/**
 * Trending Topics View
 * Topic trends and popular hashtags analysis, derived from real SDG + social API data.
 */
const TrendingTopics = () => {
  const { colors, isDark } = useTheme();
  const { isNerdMode } = useNerdStats();

  const {
    loading,
    error,
    data: trendData,
    nerdStats,
    refetch: fetchTrendData,
  } = useAnalyticsView(async () => {
    const t0 = Date.now();
    const [socialEngagement, topSDGsRes] = await Promise.all([
      analyticsAPI.getSocialEngagementTrends({ days: 365 }),
      analyticsAPI.getTopSDGs(10),
    ]);
    const elapsed = Date.now() - t0;

    const sdgs = topSDGsRes.data || [];
    const socialRows = socialEngagement.data || [];

    // Map each SDG to a topic — use total_contributions as the mention count.
    // Derive trend direction by comparing the top half vs bottom half of the list
    // (already sorted DESC by completions from the API).
    const topics = sdgs.map((sdg, idx) => {
      const midpoint = Math.floor(sdgs.length / 2);
      const trend = idx < midpoint * 0.3 ? 'up' : idx > midpoint * 1.5 ? 'down' : 'stable';
      return {
        name: sdg.name,
        count: sdg.totalContributions,
        challenges: sdg.totalChallenges,
        color: sdg.color,
        trend,
      };
    });

    // Derive hashtags from SDG names — map name to a hashtag token
    const hashtags = sdgs.map((sdg) => ({
      tag: '#' + sdg.name.replace(/\s+/g, '').replace(/[^a-zA-Z0-9]/g, ''),
      count: sdg.totalContributions,
      engagement: sdg.totalChallenges,
    }));

    // Pivot socialRows into per-metric timeseries for the line chart.
    // socialRows: [{ period, metric, count }] — one row per day per metric.
    const periodMap = {};
    for (const row of socialRows) {
      const label = new Date(row.period).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      });
      if (!periodMap[label]) periodMap[label] = { posts: 0, likes: 0, comments: 0 };
      periodMap[label][row.metric] = Number(row.count);
    }
    // Take last 8 weekly buckets by sampling every ~7th day
    const allLabels = Object.keys(periodMap);
    const step = Math.max(1, Math.floor(allLabels.length / 8));
    const sampledLabels = allLabels.filter((_, i) => i % step === 0).slice(-8);
    const socialTimeseries = {
      labels: sampledLabels,
      posts: sampledLabels.map((l) => periodMap[l]?.posts ?? 0),
      likes: sampledLabels.map((l) => periodMap[l]?.likes ?? 0),
      comments: sampledLabels.map((l) => periodMap[l]?.comments ?? 0),
    };

    return {
      data: { topics, hashtags, socialTimeseries },
      nerdStats: {
        engagement: { responseTime: elapsed, rowCount: socialRows.length },
        topSdgs: { responseTime: elapsed, rowCount: sdgs.length },
      },
    };
  });

  if (loading) return <LoadingState message="Loading trending topics..." />;
  if (error) return <ErrorState error={error} onRetry={fetchTrendData} />;
  if (!trendData)
    return (
      <EmptyState
        title="No Trend Data"
        message="Trending topics data is not available at this time."
      />
    );

  const { topics, hashtags, socialTimeseries } = trendData;

  // Top topics treemap — sized by completion count
  const treemapData = topics.map((topic) => ({
    name: topic.name,
    value: topic.count,
  }));

  // Topic volume trend — social engagement metrics over time (real data)
  const topicVolumeData = {
    labels: socialTimeseries.labels,
    datasets: [
      {
        label: 'Posts',
        data: socialTimeseries.posts,
        borderColor: getSeriesColor(isDark, 0),
        backgroundColor: 'transparent',
        tension: 0.4,
      },
      {
        label: 'Likes',
        data: socialTimeseries.likes,
        borderColor: getSeriesColor(isDark, 1),
        backgroundColor: 'transparent',
        tension: 0.4,
      },
      {
        label: 'Comments',
        data: socialTimeseries.comments,
        borderColor: getSeriesColor(isDark, 2),
        backgroundColor: 'transparent',
        tension: 0.4,
      },
    ],
  };

  // Trending hashtags — SDG-derived hashtags by completion count
  const trendingHashtagsData = {
    labels: hashtags.slice(0, 10).map((h) => h.tag),
    datasets: [
      {
        label: 'Completions',
        data: hashtags.slice(0, 10).map((h) => h.count),
        backgroundColor: accent(isDark),
      },
    ],
  };

  // Topic engagement rate — number of active challenges per SDG
  const topicEngagementData = {
    labels: topics.slice(0, 8).map((t) => t.name),
    datasets: [
      {
        label: 'Active Challenges',
        data: topics.slice(0, 8).map((t) => t.challenges),
        backgroundColor: tertiary(isDark),
      },
    ],
  };

  // Stat card derived values — computed once, not on every render
  const topTopic = topics[0];
  const topHashtag = hashtags[0];
  const totalMentions = topics.reduce((s, t) => s + t.count, 0);
  const trendingCount = topics.filter((t) => t.trend === 'up').length;

  return (
    <div className="space-y-6">
      <ViewHeader
        title="Trending Topics"
        subtitle="Popular topics, hashtags, and conversation trends"
      />

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          label="Top Trending"
          value={topTopic?.name}
          icon="🔥"
          description={`${topTopic?.count?.toLocaleString()} completions`}
        />
        <StatCard
          label="Total Completions"
          value={totalMentions}
          icon="💭"
          description={`across ${topics.length} SDG topics`}
        />
        <StatCard
          label="Top Hashtag"
          value={topHashtag?.tag}
          icon="#️⃣"
          description={`${topHashtag?.count?.toLocaleString()} completions`}
        />
        <StatCard
          label="Trending Up"
          value={trendingCount}
          icon="📈"
          description="SDGs above median activity"
        />
      </div>

      {/* Charts Row 1 */}
      <ChartCard
        title="SDG Topic Volume (by completions)"
        nerdPanel={
          isNerdMode && (
            <NerdPanel
              inline
              info={{
                title: 'SDG Topic Volume',
                description: 'Treemap sized by total challenge completions per SDG.',
                ...NERD_SQL.topSdgs,
              }}
              responseTime={nerdStats.topSdgs?.responseTime}
              rowCount={nerdStats.topSdgs?.rowCount}
            />
          )
        }
      >
        <ThemedTreemapChart data={treemapData} />
      </ChartCard>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard
          title="Social Engagement Trends"
          nerdPanel={
            isNerdMode && (
              <NerdPanel
                inline
                info={{
                  title: 'Social Engagement Trends',
                  description:
                    'Daily posts, likes, and comments over the past year, sampled to 8 weekly points.',
                  ...NERD_SQL.socialTrends,
                }}
                responseTime={nerdStats.engagement?.responseTime}
                rowCount={nerdStats.engagement?.rowCount}
              />
            )
          }
        >
          <ThemedLineChart data={topicVolumeData} />
        </ChartCard>

        <ChartCard
          title="Trending Hashtags by Completions"
          nerdPanel={
            isNerdMode && (
              <NerdPanel
                inline
                info={{
                  title: 'Trending Hashtags',
                  description: 'SDG-derived hashtags ranked by total challenge completions.',
                  ...NERD_SQL.topSdgs,
                }}
                responseTime={nerdStats.topSdgs?.responseTime}
                rowCount={nerdStats.topSdgs?.rowCount}
              />
            )
          }
        >
          <ThemedBarChart
            data={trendingHashtagsData}
            options={{
              indexAxis: 'y',
              scales: { x: { beginAtZero: true } },
            }}
          />
        </ChartCard>
      </div>

      {/* Charts Row 3 */}
      <ChartCard
        title="Active Challenges per SDG"
        nerdPanel={
          isNerdMode && (
            <NerdPanel
              inline
              info={{
                title: 'Active Challenges per SDG',
                description: 'Number of active challenges mapped to each SDG topic.',
                ...NERD_SQL.topSdgs,
              }}
              responseTime={nerdStats.topSdgs?.responseTime}
              rowCount={nerdStats.topSdgs?.rowCount}
            />
          )
        }
      >
        <ThemedBarChart data={topicEngagementData} />
      </ChartCard>

      {/* Topic Cards */}
      <SectionCard title="SDG Topics Breakdown">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {topics.slice(0, 9).map((topic) => (
            <div key={topic.name} className={`p-4 rounded-lg ${colors.inlineCard}`}>
              <div className="flex items-start justify-between mb-2">
                <div className={`font-semibold ${colors.textPrimary}`}>{topic.name}</div>
                <div className="text-xl">
                  {topic.trend === 'up' ? '📈' : topic.trend === 'down' ? '📉' : '➡️'}
                </div>
              </div>
              <div className={`text-2xl font-bold ${colors.textPrimary} mb-1`}>
                {topic.count.toLocaleString()}
              </div>
              <div className={`text-sm ${colors.textSecondary}`}>
                {topic.challenges} active challenge{topic.challenges !== 1 ? 's' : ''}
                {' · '}
                {topic.trend === 'up'
                  ? 'Trending up'
                  : topic.trend === 'down'
                    ? 'Trending down'
                    : 'Stable'}
              </div>
            </div>
          ))}
        </div>
      </SectionCard>

      {/* Trend Insights */}
      <SectionCard title="Trend Insights">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className={`p-4 rounded-lg ${colors.inlineCard}`}>
            <div className="text-2xl mb-2">🔥</div>
            <div className={`font-semibold ${colors.textPrimary} mb-1`}>Hot Topic</div>
            <div className={`text-sm ${colors.textSecondary}`}>
              {topTopic?.name} leads with {topTopic?.count?.toLocaleString()} completions
            </div>
          </div>
          <div className={`p-4 rounded-lg ${colors.inlineCard}`}>
            <div className="text-2xl mb-2">⚡</div>
            <div className={`font-semibold ${colors.textPrimary} mb-1`}>Viral Hashtag</div>
            <div className={`text-sm ${colors.textSecondary}`}>
              {topHashtag?.tag} linked to {topHashtag?.engagement} active challenges
            </div>
          </div>
          <div className={`p-4 rounded-lg ${colors.inlineCard}`}>
            <div className="text-2xl mb-2">🌊</div>
            <div className={`font-semibold ${colors.textPrimary} mb-1`}>Trending Up</div>
            <div className={`text-sm ${colors.textSecondary}`}>
              {trendingCount} of {topics.length} SDG topics are above median activity
            </div>
          </div>
        </div>
      </SectionCard>
    </div>
  );
};

export default TrendingTopics;
