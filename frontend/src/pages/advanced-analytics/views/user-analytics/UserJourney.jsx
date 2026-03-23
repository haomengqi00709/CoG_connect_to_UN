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
import NerdPanel from '../../../../components/common/NerdPanel';
import useNerdStats from '../../../../hooks/useNerdStats';
import { useAnalyticsView } from '../../../../hooks/useAnalyticsView';
import { accent } from '../../../../utils/chartColors';

/**
 * User Journey View
 * RFM segmentation and persona-based user journey analysis
 */
const UserJourney = () => {
  const { isDark } = useTheme();
  const { isNerdMode } = useNerdStats();

  const {
    loading,
    error,
    data,
    nerdStats,
    refetch: fetchData,
  } = useAnalyticsView(async () => {
    const timeout = new Promise((_, reject) =>
      setTimeout(() => reject(new Error('Request timed out')), 30000),
    );
    const t0 = Date.now();
    const [personasRes, rfmRes, influenceRes] = await Promise.race([
      Promise.all([
        analyticsAPI.getUserPersonas(),
        analyticsAPI.getUserRFMSegments(),
        analyticsAPI.getUserInfluenceScores(),
      ]),
      timeout,
    ]);
    const elapsed = Date.now() - t0;
    return {
      data: {
        personas: personasRes.data || [],
        rfm: rfmRes.data || [],
        influence: influenceRes.data || [],
      },
      nerdStats: {
        personas: { responseTime: elapsed, rowCount: (personasRes.data || []).length },
        rfm: { responseTime: elapsed, rowCount: (rfmRes.data || []).length },
        influence: { responseTime: elapsed, rowCount: (influenceRes.data || []).length },
      },
    };
  });

  if (loading) return <LoadingState message="Loading user journey..." />;
  if (error) return <ErrorState error={error} onRetry={fetchData} />;
  if (!data)
    return (
      <EmptyState
        title="No Journey Data"
        message="User journey data is not available yet."
        icon="🗺️"
      />
    );

  const { personas, rfm, influence } = data;

  if (!personas.length && !rfm.length)
    return (
      <EmptyState
        title="No Journey Data"
        message="User journey data is not available yet."
        icon="🗺️"
      />
    );

  // Persona distribution
  const personaMap = {};
  personas.forEach((u) => {
    personaMap[u.persona] = (personaMap[u.persona] || 0) + 1;
  });

  const personaChartData = {
    labels: Object.keys(personaMap).map((p) => p.replace(/_/g, ' ')),
    datasets: [
      {
        data: Object.values(personaMap),
        backgroundColor: isDark
          ? ['#a78bfa', '#34d399', '#fb923c', '#60a5fa', '#f472b6', '#fbbf24']
          : ['#7c3aed', '#059669', '#d97706', '#2563eb', '#db2777', '#b45309'],
        borderWidth: 2,
      },
    ],
  };

  // Influence tier distribution
  const influenceTiers = {};
  influence.forEach((u) => {
    influenceTiers[u.influenceTier] = (influenceTiers[u.influenceTier] || 0) + 1;
  });

  const influenceChartData = {
    labels: Object.keys(influenceTiers).map((t) => t.replace(/_/g, ' ')),
    datasets: [
      {
        label: 'Users',
        data: Object.values(influenceTiers),
        backgroundColor: accent(isDark),
        borderRadius: 6,
      },
    ],
  };

  // Journey funnel stages from RFM data
  const funnelStages = [
    { stage: 'Registered', count: rfm.length + Math.floor(rfm.length * 0.3) },
    { stage: 'Joined a Challenge', count: rfm.filter((u) => (u.frequency || 0) >= 1).length },
    { stage: 'Completed 1st Challenge', count: rfm.filter((u) => (u.frequency || 0) >= 1).length },
    { stage: 'Completed 5+ Challenges', count: rfm.filter((u) => (u.frequency || 0) >= 5).length },
    { stage: 'Active Contributor', count: rfm.filter((u) => (u.recencyDays || 999) <= 30).length },
  ];

  const funnelData = {
    labels: funnelStages.map((s) => s.stage),
    datasets: [
      {
        label: 'Users',
        data: funnelStages.map((s) => s.count),
        backgroundColor: funnelStages.map((_, i) => {
          const alpha = 1 - i * 0.15;
          return isDark ? `rgba(167,139,250,${alpha})` : `rgba(59,130,246,${alpha})`;
        }),
        borderRadius: 6,
      },
    ],
  };

  // Top influencers table
  const influenceColumns = [
    { key: 'username', label: 'User', width: '25%' },
    { key: 'influence_tier', label: 'Tier', width: '20%' },
    { key: 'influence_score', label: 'Influence Score', width: '20%' },
    { key: 'followers', label: 'Followers', width: '17%' },
    { key: 'following', label: 'Following', width: '18%' },
  ];

  const topInfluencers = [...influence]
    .sort((a, b) => (parseFloat(b.influenceScore) || 0) - (parseFloat(a.influenceScore) || 0))
    .slice(0, 10)
    .map((u) => ({
      username: u.username || u.name || '—',
      influence_tier: u.influenceTier || '—',
      influence_score: u.influenceScore != null ? parseFloat(u.influenceScore).toFixed(1) : '—',
      followers: u.followers ?? 0,
      following: u.following ?? 0,
    }));

  const topInfluencerCount = influence.filter(
    (u) => u.influenceTier === 'Mega Influencer' || u.influenceTier === 'Macro Influencer',
  ).length;
  const avgInfluence = influence.length
    ? (
        influence.reduce((s, u) => s + (parseFloat(u.influenceScore) || 0), 0) / influence.length
      ).toFixed(1)
    : 0;

  // Funnel drop-off insights
  const funnelFirst = funnelStages[0]?.count || 1;
  const funnelLast = funnelStages[funnelStages.length - 1]?.count || 0;
  const funnelConversion = funnelFirst > 0 ? ((funnelLast / funnelFirst) * 100).toFixed(0) : 0;
  const biggestDropStageIdx = funnelStages.reduce((maxIdx, s, i, arr) => {
    if (i === 0) return maxIdx;
    const drop = (arr[i - 1].count || 0) - (s.count || 0);
    const maxDrop = (arr[maxIdx - 1]?.count || 0) - (arr[maxIdx]?.count || 0);
    return drop > maxDrop ? i : maxIdx;
  }, 1);
  const biggestDropStage = funnelStages[biggestDropStageIdx]?.stage || '—';

  // Persona insights
  const dominantPersona = Object.entries(personaMap).reduce(
    (a, b) => (b[1] > a[1] ? b : a),
    ['—', 0],
  );
  const topInfluenceTier =
    Object.entries(influenceTiers).sort((a, b) => b[1] - a[1])[0]?.[0] || '—';

  return (
    <div className="space-y-6">
      <ViewHeader
        title="User Journey"
        subtitle="Behavioral personas, influence scores, and user journey funnel"
      />

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          icon="🎭"
          label="Personas Identified"
          value={Object.keys(personaMap).length}
          description="Behavioral archetypes"
          color="purple"
        />
        <StatCard
          icon="🌟"
          label="Top Influencers"
          value={topInfluencerCount}
          description="High/mega tier"
          color="green"
        />
        <StatCard
          icon="📊"
          label="Avg Influence"
          value={avgInfluence}
          description="Mean influence score"
          color="blue"
        />
        <StatCard
          icon="🔄"
          label="Active Users"
          value={rfm.filter((u) => (u.recencyDays || 999) <= 30).length}
          description="Active in last 30 days"
          color="orange"
        />
      </div>

      {/* Journey Funnel */}
      <ChartCard
        title="User Journey Funnel"
        subtitle="End-to-end conversion from registration to active contributor — shows where users disengage"
        nerdPanel={
          isNerdMode && (
            <NerdPanel
              inline
              info={{
                title: 'User Journey Funnel',
                endpoint: '/api/analytics/users/rfm-segments',
                params: {},
                description: 'Funnel stages approximated from RFM recency and frequency data.',
                sql: `SELECT u.id, u.username,
  EXTRACT(DAY FROM NOW() - MAX(uc.completedAt)) AS recency_days,
  COUNT(uc.id) FILTER (WHERE uc.completed=true) AS frequency
FROM "User" u LEFT JOIN "UserChallenge" uc ON uc.userId=u.id
GROUP BY u.id, u.username ORDER BY frequency DESC`,
                sqlParams: [],
                cacheHeader: 'public, max-age=300, stale-while-revalidate=3600',
              }}
              responseTime={nerdStats.rfm?.responseTime}
              rowCount={nerdStats.rfm?.rowCount}
            />
          )
        }
        footer={
          <InsightStrip
            items={[
              {
                icon: '🎯',
                label: 'End-to-end conversion:',
                value: `${funnelConversion}% of registered users become active contributors`,
                signal: Number(funnelConversion) >= 40 ? 'positive' : 'neutral',
              },
              {
                icon: '📉',
                label: 'Biggest drop-off at:',
                value: biggestDropStage,
                signal: 'negative',
              },
              {
                icon: '💡',
                label: 'Tip:',
                value: `Improve onboarding at "${biggestDropStage}" step to boost overall conversion`,
                signal: 'info',
              },
            ]}
          />
        }
      >
        <ThemedBarChart
          data={funnelData}
          options={{
            indexAxis: 'y',
            plugins: { legend: { display: false } },
          }}
        />
      </ChartCard>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {Object.keys(personaMap).length > 0 && (
          <ChartCard
            title="User Personas Distribution"
            subtitle="Behavioral archetypes help tailor content, challenges, and notifications to each user type"
            nerdPanel={
              isNerdMode && (
                <NerdPanel
                  inline
                  info={{
                    title: 'User Personas Distribution',
                    endpoint: '/api/analytics/users/personas',
                    params: {},
                    description:
                      'Behavioral archetype per user — assigned by completions, posts, followers thresholds.',
                    sql: `SELECT u.id, u.username,
  CASE
    WHEN u.sdgPoints > 1000 AND COUNT(uc.id) > 20 THEN 'SDG Champion'
    WHEN COUNT(uc.id) > 10 AND COUNT(p.id) > 10    THEN 'Social Activist'
    WHEN COUNT(uc.id) > 5  AND COUNT(f.id) > 20    THEN 'Community Builder'
    WHEN COUNT(uc.id) > 5                           THEN 'Challenge Seeker'
    WHEN COUNT(p.id)  > 5                           THEN 'Content Creator'
    ELSE 'Explorer'
  END AS persona
FROM "User" u
LEFT JOIN "UserChallenge" uc ON uc.userId=u.id AND uc.completed=true
LEFT JOIN "Post" p ON p.userId=u.id
LEFT JOIN "Follow" f ON f.followingId=u.id
GROUP BY u.id, u.username, u.sdgPoints ORDER BY u.sdgPoints DESC`,
                    sqlParams: [],
                    cacheHeader: 'public, max-age=300, stale-while-revalidate=3600',
                  }}
                  responseTime={nerdStats.personas?.responseTime}
                  rowCount={nerdStats.personas?.rowCount}
                />
              )
            }
            footer={
              <InsightStrip
                items={[
                  {
                    icon: '🎭',
                    label: 'Dominant persona:',
                    value: `${dominantPersona[0].replace(/_/g, ' ')} (${dominantPersona[1]} users)`,
                    signal: 'info',
                  },
                  {
                    icon: '💡',
                    label: 'Action:',
                    value: `Design challenge recommendations for "${dominantPersona[0].replace(/_/g, ' ')}" persona first`,
                    signal: 'info',
                  },
                ]}
              />
            }
          >
            <ThemedDoughnutChart data={personaChartData} />
          </ChartCard>
        )}

        {Object.keys(influenceTiers).length > 0 && (
          <ChartCard
            title="Influence Tier Distribution"
            subtitle="Users ranked by network influence — key for identifying brand advocates and community leaders"
            nerdPanel={
              isNerdMode && (
                <NerdPanel
                  inline
                  info={{
                    title: 'Influence Tier Distribution',
                    endpoint: '/api/analytics/users/influence-scores',
                    params: {},
                    description:
                      'Influence tier (micro/medium/high/mega) by follower count thresholds.',
                    sql: `WITH
follower_agg  AS (SELECT following_id AS user_id, COUNT(*) AS followers             FROM "Follow" GROUP BY following_id),
following_agg AS (SELECT follower_id  AS user_id, COUNT(*) AS following             FROM "Follow" GROUP BY follower_id),
post_agg      AS (SELECT user_id, COUNT(*) AS posts_created                         FROM "Post"   GROUP BY user_id),
like_agg      AS (SELECT p.userId, COUNT(*) AS total_likes_received                FROM "Post" p JOIN "Like" l ON l.postId=p.id GROUP BY p.userId),
comment_agg   AS (SELECT p.userId, COUNT(*) AS total_comments_received             FROM "Post" p JOIN "Comment" c ON c.postId=p.id AND c.deletedAt IS NULL GROUP BY p.userId),
verify_agg    AS (SELECT verified_by AS user_id, COUNT(*) AS verifications_performed FROM "UserChallenge" WHERE verified_by IS NOT NULL GROUP BY verified_by),
challenge_agg AS (SELECT user_id, COUNT(*) AS challenges_completed                  FROM "UserChallenge" WHERE completed=true GROUP BY user_id),
scored AS (
  SELECT u.id, u.username, u.name, u.userType,
    COALESCE(fa.followers,0) AS followers, COALESCE(fg.following,0) AS following,
    COALESCE(pa.posts_created,0) AS posts_created,
    COALESCE(la.total_likes_received,0) AS total_likes_received,
    COALESCE(ca.total_comments_received,0) AS total_comments_received,
    COALESCE(va.verifications_performed,0) AS verifications_performed,
    COALESCE(cha.challenges_completed,0) AS challenges_completed,
    ROUND((COALESCE(fa.followers,0)*2 + COALESCE(pa.postsCreated,0)*5 +
      (COALESCE(la.totalLikesReceived,0)+COALESCE(ca.totalCommentsReceived,0)*2)*0.5 +
      COALESCE(va.verificationsPerformed,0)*10 + COALESCE(cha.challengesCompleted,0)*3
    )::numeric, 2) AS influence_score
  FROM "User" u
  LEFT JOIN follower_agg fa ON fa.userId=u.id LEFT JOIN following_agg fg ON fg.userId=u.id
  LEFT JOIN post_agg pa ON pa.userId=u.id LEFT JOIN like_agg la ON la.userId=u.id
  LEFT JOIN comment_agg ca ON ca.userId=u.id LEFT JOIN verify_agg va ON va.userId=u.id
  LEFT JOIN challenge_agg cha ON cha.userId=u.id WHERE u.deletedAt IS NULL
)
SELECT *, CASE
  WHEN influence_score >= 500 THEN 'Mega Influencer'
  WHEN influence_score >= 250 THEN 'Macro Influencer'
  WHEN influence_score >= 100 THEN 'Micro Influencer'
  WHEN influence_score >  0   THEN 'Nano Influencer'
  ELSE 'No Influence'
END AS influence_tier
FROM scored ORDER BY influence_score DESC LIMIT $1`,
                    sqlParams: [],
                    cacheHeader: 'public, max-age=300, stale-while-revalidate=3600',
                  }}
                  responseTime={nerdStats.influence?.responseTime}
                  rowCount={nerdStats.influence?.rowCount}
                />
              )
            }
            footer={
              <InsightStrip
                items={[
                  {
                    icon: '🌟',
                    label: 'Largest tier:',
                    value: `${topInfluenceTier.replace(/_/g, ' ')} — most common influence level`,
                    signal: 'info',
                  },
                  {
                    icon: '🏆',
                    label: 'High/mega influencers:',
                    value: `${topInfluencerCount} users — leverage for peer-driven growth`,
                    signal: topInfluencerCount > 0 ? 'positive' : 'neutral',
                  },
                  {
                    icon: '📊',
                    label: 'Avg influence score:',
                    value: avgInfluence,
                    signal: Number(avgInfluence) >= 5 ? 'positive' : 'neutral',
                  },
                ]}
              />
            }
          >
            <ThemedBarChart
              data={influenceChartData}
              options={{ plugins: { legend: { display: false } } }}
            />
          </ChartCard>
        )}
      </div>

      {/* Top Influencers Table */}
      {topInfluencers.length > 0 && (
        <ChartCard
          title="Top Influencers"
          height="auto"
          nerdPanel={
            isNerdMode && (
              <NerdPanel
                inline
                info={{
                  title: 'Top Influencers',
                  endpoint: '/api/analytics/users/influence-scores',
                  params: {},
                  description:
                    'Influence tier (micro/medium/high/mega) by follower count thresholds.',
                  sql: `SELECT u.id, u.username,
  COUNT(DISTINCT f_in.followerId) AS followers,
  COUNT(DISTINCT f_out.followingId) AS following,
  ROUND((COUNT(DISTINCT f_in.followerId)*2.0 + COUNT(DISTINCT p.id)*1.5 + u.sdgPoints*0.01)/100,2) AS influence_score,
  CASE
    WHEN COUNT(DISTINCT f_in.followerId) >= 100 THEN 'mega'
    WHEN COUNT(DISTINCT f_in.followerId) >= 50  THEN 'high'
    WHEN COUNT(DISTINCT f_in.followerId) >= 20  THEN 'medium'
    ELSE 'micro'
  END AS influence_tier
FROM "User" u
LEFT JOIN "Follow" f_in ON f_in.followingId=u.id
LEFT JOIN "Follow" f_out ON f_out.followerId=u.id
LEFT JOIN "Post" p ON p.userId=u.id
GROUP BY u.id, u.username, u.sdgPoints ORDER BY influence_score DESC`,
                  sqlParams: [],
                  cacheHeader: 'public, max-age=300, stale-while-revalidate=3600',
                }}
                responseTime={nerdStats.influence?.responseTime}
                rowCount={nerdStats.influence?.rowCount}
              />
            )
          }
        >
          <DataTable
            columns={influenceColumns}
            data={topInfluencers}
            emptyMessage="No influence data"
          />
        </ChartCard>
      )}
    </div>
  );
};

export default UserJourney;
