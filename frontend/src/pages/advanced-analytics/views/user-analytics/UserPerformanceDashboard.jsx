// @author Nishitha Thatha Anil
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../../../../context/ThemeContext';
import { useAuth } from '../../../../context/AuthContext';
import StatCard from '../../../../components/advanced-analytics/cards/StatCard';
import ChartCard from '../../../../components/advanced-analytics/cards/ChartCard';
import ThemedLineChart from '../../../../components/advanced-analytics/charts/ThemedLineChart';
import ThemedDoughnutChart from '../../../../components/advanced-analytics/charts/ThemedDoughnutChart';
import LoadingState from '../../../../components/advanced-analytics/common/LoadingState';
import ErrorState from '../../../../components/advanced-analytics/common/ErrorState';
import NerdPanel from '../../../../components/common/NerdPanel';
import useNerdStats from '../../../../hooks/useNerdStats';
import {
  initials,
  daysSince,
  tierFromPercentile,
  tierColor,
  lifecycleAlert,
  SDG_COLORS,
} from './helpers';
import AnimatedBar from './AnimatedBar';
import { useUserPerformanceData } from './useUserPerformanceData';

/**
 * User Performance Dashboard
 * Personalised analytics view for the currently logged-in user.
 * Mirrors the analytics-dashboard-prototype.html design — production level.
 *
 * Data-fetching logic: ./useUserPerformanceData.js
 * Pure helpers:        ./helpers.js
 * AnimatedBar:         ./AnimatedBar.jsx
 */

// ─── main component ───────────────────────────────────────────────────────────

const UserPerformanceDashboard = () => {
  const { colors, isDark } = useTheme();
  const { isNerdMode } = useNerdStats();
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  // All data-fetching and loading state live in the custom hook
  const {
    loading,
    error,
    profile,
    rankData,
    activityScore,
    activityLoading,
    lifecycle,
    percentiles,
    percentilesLoading,
    timeline,
    leaderboard,
    topChallenges,
    alertDismissed,
    setAlertDismissed,
    nerdStats,
  } = useUserPerformanceData(user, isAuthenticated, authLoading);

  // Auth still initialising — but cap the wait so we never spin forever
  // (authLoading resolves in <1s normally; this guards against edge cases)
  if (authLoading && loading) {
    return <LoadingState message="Checking session…" />;
  }

  if (!isAuthenticated || !user) {
    return (
      <div className="flex items-center justify-center min-h-[480px]">
        <div className={`${colors.card} rounded-2xl p-10 max-w-md w-full text-center shadow-xl`}>
          <div className="text-6xl mb-5">🔒</div>
          <h2 className={`text-2xl font-bold ${colors.textPrimary} mb-3`}>Login Required</h2>
          <p className={`${colors.textSecondary} mb-7 leading-relaxed`}>
            Your personal performance dashboard is only visible when you're logged in. Sign in to
            see your SDG points, rank, progress and personalised recommendations.
          </p>
          <button
            onClick={() => navigate('/login')}
            className="w-full py-3 px-6 rounded-xl font-semibold text-white
              bg-gradient-to-r from-blue-500 to-purple-600
              hover:from-blue-600 hover:to-purple-700
              transition-all duration-200 shadow-md hover:shadow-lg"
          >
            Log In to Continue
          </button>
        </div>
      </div>
    );
  }

  if (loading) return <LoadingState message="Loading your performance data…" />;
  if (error) return <ErrorState error={error} onRetry={() => window.location.reload()} />;

  // Stale-session guard: profile is null but the user IS logged in → JWT ID no longer
  // matches the database (happens after a DB reset + re-seed). Prompt re-login.
  if (!loading && !profile && user && rankData === null) {
    return (
      <div className="flex items-center justify-center min-h-[480px]">
        <div className={`${colors.card} rounded-2xl p-10 max-w-md w-full text-center shadow-xl`}>
          <div className="text-6xl mb-5">🔄</div>
          <h2 className={`text-2xl font-bold ${colors.textPrimary} mb-3`}>
            Session Refresh Needed
          </h2>
          <p className={`${colors.textSecondary} mb-7 leading-relaxed`}>
            Your session ID no longer matches the database — this happens after a data reset. Log
            out and back in to refresh your token.
          </p>
          <button
            onClick={() => navigate('/login')}
            className="w-full py-3 px-6 rounded-xl font-semibold text-white
              bg-gradient-to-r from-blue-500 to-purple-600
              hover:from-blue-600 hover:to-purple-700
              transition-all duration-200 shadow-md hover:shadow-lg"
          >
            Log Out &amp; Back In
          </button>
        </div>
      </div>
    );
  }

  // ── derived values ────────────────────────────────────────────────────────

  const displayUser = profile || user;
  const name = displayUser?.name || displayUser?.username || 'User';
  const username = displayUser?.username || '';
  const avatarUrl = displayUser?.avatarUrl || null;
  const userType = displayUser?.userType || '';
  const joinedDays = daysSince(displayUser?.createdAt);

  // Rank + points
  const totalPoints = parseInt(rankData?.totalPoints || rankData?.sdgPoints || 0);
  const globalRank = parseInt(rankData?.rank) || null;
  const totalCompletions = parseInt(
    rankData?.totalCompletions || activityScore?.challengesCompleted || 0,
  );

  // Activity score fields
  const challengeScore = parseFloat(activityScore?.challengeScore || 0);
  const socialScore = parseFloat(activityScore?.socialScore || 0);
  const networkScore = parseFloat(activityScore?.networkScore || 0);
  const verificationScore = parseFloat(activityScore?.verificationScore || 0);
  const totalActivityScore = parseFloat(activityScore?.totalActivityScore || 0);
  const engagementTier = activityScore?.engagementTier || '—';
  const challengesJoined = parseInt(activityScore?.challengesJoined || 0);
  const postsCreated = parseInt(activityScore?.postsCreated || 0);
  const followersCount = parseInt(activityScore?.followersCount || 0);

  // Completion rate %
  const completionRate =
    challengesJoined > 0 ? Math.round((totalCompletions / challengesJoined) * 100) : 0;

  // Percentile values
  const pointsPct = parseFloat(percentiles?.pointsPercentile || 0);
  const completionsPct = parseFloat(percentiles?.completionsPercentile || 0);
  const postsPct = parseFloat(percentiles?.postsPercentile || 0);
  const followersPct = parseFloat(percentiles?.followersPercentile || 0);
  // Use server-computed weighted overall_percentile when available
  const overallPct =
    percentiles?.overallPercentile != null
      ? Math.round(parseFloat(percentiles.overallPercentile))
      : pointsPct
        ? Math.round((pointsPct + completionsPct + postsPct + followersPct) / 4)
        : 0;

  // Tier badge
  const tier = tierFromPercentile(pointsPct || overallPct);

  // Lifecycle alert
  const lcStage = lifecycle?.lifecycleStage || '';
  const lcAlert = lifecycleAlert(lcStage);
  const daysSinceLast = parseInt(lifecycle?.daysSinceLastActivity || 0);

  // SDG split — parse SDG goal number from challenge_code (e.g. "8.8.1.1001" → SDG 8)
  // and group by SDG across the platform's top challenges as a proxy breakdown
  const sdgPoints = {};
  (topChallenges || []).forEach((c) => {
    // Try sdg_number/goal_number first, then parse from challenge_code
    let sdg = c.sdgNumber || c.goalNumber;
    if (!sdg && c.challengeCode) {
      const parsed = parseInt(c.challengeCode.split('.')[0]);
      if (!isNaN(parsed)) sdg = parsed;
    }
    if (sdg) {
      sdgPoints[`SDG ${sdg}`] = (sdgPoints[`SDG ${sdg}`] || 0) + (parseInt(c.completionCount) || 1);
    }
  });
  const sdgEntries = Object.entries(sdgPoints)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6);

  const sdgChartData = sdgEntries.length
    ? {
        labels: sdgEntries.map(([k]) => k),
        datasets: [
          {
            data: sdgEntries.map(([, v]) => v),
            backgroundColor: sdgEntries.map((_, i) => SDG_COLORS[i % SDG_COLORS.length] + 'cc'),
            borderColor: sdgEntries.map((_, i) => SDG_COLORS[i % SDG_COLORS.length]),
            borderWidth: 2,
          },
        ],
      }
    : null;

  // Points trend chart — cumulative activity over time
  // Use total_impact if available (more meaningful), fall back to completion_count
  const trendLabels = timeline.map((r) =>
    r.timePeriod
      ? new Date(r.timePeriod).toLocaleDateString('en-US', { month: 'short', year: '2-digit' })
      : '',
  );
  // Cumulative user activity over time
  const userCumulative = timeline.reduce((acc, r, i) => {
    const prev = i > 0 ? acc[i - 1] : 0;
    const val = parseFloat(r.totalImpact) || parseInt(r.completionCount) || 0;
    acc.push(Math.round(prev + val));
    return acc;
  }, []);
  // Peer average line: leaderboard avg total_points spread evenly
  const lbAvgPoints = leaderboard.length
    ? Math.round(
        leaderboard.reduce((s, u) => s + (parseInt(u.totalPoints) || 0), 0) / leaderboard.length,
      )
    : 0;
  const peerLine = trendLabels.map((_, i) =>
    Math.round((lbAvgPoints * (i + 1)) / Math.max(trendLabels.length, 1)),
  );

  const trendChartData = trendLabels.length
    ? {
        labels: trendLabels,
        datasets: [
          {
            label: 'Your Activity',
            data: userCumulative,
            borderColor: isDark ? '#a78bfa' : '#3b82f6',
            backgroundColor: isDark ? 'rgba(167,139,250,0.15)' : 'rgba(59,130,246,0.1)',
            tension: 0.4,
            fill: true,
            pointRadius: 5,
            pointHoverRadius: 7,
            pointBackgroundColor: isDark ? '#a78bfa' : '#3b82f6',
            pointBorderColor: '#fff',
            pointBorderWidth: 2,
          },
          {
            label: 'Peer Average',
            data: peerLine,
            borderColor: isDark ? '#475569' : '#d1d5db',
            backgroundColor: 'transparent',
            tension: 0.4,
            fill: false,
            pointRadius: 3,
            borderDash: [5, 5],
          },
        ],
      }
    : null;

  // Leaderboard display — top 10 + inject current user if not in top 10.
  // Match by BOTH id and username: if the JWT was issued before a DB reset,
  // user.id may be in the old format (user_xxx) while the leaderboard now
  // returns CUIDs — falling back to username prevents the user appearing twice.
  const isSameUser = (u) =>
    String(u.id) === String(user.id) ||
    (u.username &&
      user.username &&
      String(u.username).toLowerCase() === String(user.username).toLowerCase());

  const isInTop10 = leaderboard.some(isSameUser);
  const leaderboardRows = [...leaderboard];
  if (!isInTop10 && rankData) {
    leaderboardRows.push({
      ...rankData,
      id: user.id,
      name: name,
      username: username,
      _isCurrentUser: true,
    });
  } else {
    leaderboardRows.forEach((u) => {
      if (isSameUser(u)) u._isCurrentUser = true;
    });
  }

  // Peer comparison — avg from leaderboard vs current user
  const peerAvgPoints = lbAvgPoints;
  const peerDiffPct =
    peerAvgPoints > 0 ? (((totalPoints - peerAvgPoints) / peerAvgPoints) * 100).toFixed(1) : null;

  // Recommended challenges — top challenges whose SDG matches user's top SDGs
  const userTopSdgs = new Set(
    sdgEntries
      .slice(0, 3)
      .map(([k]) => {
        const m = k.match(/\d+/);
        return m ? parseInt(m[0]) : null;
      })
      .filter(Boolean),
  );
  const recommendations = topChallenges
    .filter((c) => userTopSdgs.has(c.sdgNumber || c.goalNumber))
    .slice(0, 3);
  // Fallback: just take top 3 challenges
  const recChallenges = recommendations.length >= 1 ? recommendations : topChallenges.slice(0, 3);

  // Recent activity from timeline
  const recentActivity = timeline.slice(0, 5);

  // ── sub-components ────────────────────────────────────────────────────────

  const alertTypeStyles = {
    success: isDark
      ? 'bg-emerald-900/30 border-emerald-500 text-emerald-300'
      : 'bg-emerald-50 border-emerald-500 text-emerald-800',
    warning: isDark
      ? 'bg-amber-900/30 border-amber-500 text-amber-300'
      : 'bg-amber-50 border-amber-500 text-amber-800',
    error: isDark
      ? 'bg-red-900/30 border-red-500 text-red-300'
      : 'bg-red-50 border-red-500 text-red-700',
    info: isDark
      ? 'bg-blue-900/30 border-blue-500 text-blue-300'
      : 'bg-blue-50 border-blue-500 text-blue-800',
  };

  const rankBadgeClass = (i) => {
    if (i === 0) return 'bg-gradient-to-br from-yellow-400 to-amber-500 text-white';
    if (i === 1) return 'bg-gradient-to-br from-slate-300 to-slate-400 text-white';
    if (i === 2) return 'bg-gradient-to-br from-orange-300 to-orange-500 text-white';
    return isDark ? 'bg-slate-700 text-slate-300' : 'bg-gray-200 text-gray-600';
  };

  // ── render ────────────────────────────────────────────────────────────────

  return (
    <div className="space-y-6">
      {/* ── User Header ── */}
      <div className={`${colors.card} rounded-2xl p-6 shadow-sm`}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            {/* Avatar */}
            <div className="relative flex-shrink-0">
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={name}
                  className="w-16 h-16 rounded-full object-cover ring-2 ring-blue-500/30"
                />
              ) : (
                <div
                  className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-emerald-500
                  flex items-center justify-center text-white text-xl font-bold ring-2 ring-blue-500/30"
                >
                  {initials(name, username)}
                </div>
              )}
              <span
                className="absolute bottom-0 right-0 w-4 h-4 bg-emerald-400 rounded-full
                border-2 border-white dark:border-slate-800"
                title="Active"
              />
            </div>
            {/* Name & meta */}
            <div>
              <h1 className={`text-2xl font-bold ${colors.textPrimary} leading-tight`}>{name}</h1>
              <p className={`text-sm ${colors.textSecondary} mt-0.5`}>
                {username && <span className="font-medium">@{username}</span>}
                {username && userType && <span className="mx-1.5">·</span>}
                {userType && <span className="capitalize">{userType}</span>}
                {joinedDays !== null && (
                  <>
                    <span className="mx-1.5">·</span>
                    <span>
                      Active for {joinedDays} day{joinedDays !== 1 ? 's' : ''}
                    </span>
                  </>
                )}
                {daysSinceLast > 0 && (
                  <>
                    <span className="mx-1.5">·</span>
                    <span>Last active {daysSinceLast}d ago</span>
                  </>
                )}
              </p>
            </div>
          </div>
          {/* Tier badge */}
          {(pointsPct > 0 || overallPct > 0) && (
            <div
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-full
              bg-gradient-to-r ${tier.color} text-white font-semibold text-sm shadow-md`}
            >
              <span>⭐</span>
              <span>{tier.label}</span>
            </div>
          )}
        </div>
      </div>

      {/* ── Key Stats ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          icon="🎯"
          label="SDG Points"
          value={totalPoints}
          trend={totalPoints > 0 ? 'up' : undefined}
          description={engagementTier !== '—' ? engagementTier : undefined}
          color="blue"
          delay={0}
        />
        <StatCard
          icon="✅"
          label="Challenges Completed"
          value={totalCompletions}
          trend={totalCompletions > 0 ? 'up' : undefined}
          description={completionRate > 0 ? `${completionRate}% completion rate` : undefined}
          color="green"
          delay={80}
        />
        <StatCard
          icon="#️⃣"
          label="Global Rank"
          value={globalRank ? `#${globalRank}` : '—'}
          description={pointsPct > 0 ? `Top ${(100 - pointsPct).toFixed(0)}% globally` : undefined}
          color="orange"
          delay={160}
        />
        <StatCard
          icon="🌍"
          label="SDGs Contributed"
          value={parseInt(rankData?.sdgsContributedTo || 0) || sdgEntries.length || 0}
          description={
            sdgEntries.length > 0
              ? `${sdgEntries[0]?.[0] || ''} is your top goal`
              : 'Start your first challenge'
          }
          color="purple"
          delay={240}
        />
      </div>

      {/* ── Lifecycle Alert ── */}
      {!alertDismissed && lcStage && (
        <div
          className={`flex items-start gap-3 p-4 rounded-xl border-l-4
          ${alertTypeStyles[lcAlert.type]} transition-all duration-300`}
        >
          <span className="text-2xl flex-shrink-0 mt-0.5">{lcAlert.icon}</span>
          <div className="flex-1 min-w-0">
            <span className="font-semibold">{lcAlert.title} </span>
            <span className="text-sm">{lcAlert.msg}</span>
          </div>
          <button
            onClick={() => setAlertDismissed(true)}
            className="flex-shrink-0 opacity-60 hover:opacity-100 transition-opacity ml-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>
      )}

      {/* ── Percentile Card ── */}
      <div className={`${colors.card} rounded-2xl p-6 shadow-sm`}>
        <div className="mb-5">
          <h2 className={`text-xl font-bold ${colors.textPrimary}`}>Your Performance Percentile</h2>
          <p className={`text-sm ${colors.textSecondary} mt-1`}>
            How you compare across the platform community
          </p>
        </div>

        {percentilesLoading ? (
          <div className="flex items-center justify-center py-12 gap-3">
            <div className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
            <span className={`text-sm ${colors.textSecondary}`}>Calculating your percentile…</span>
          </div>
        ) : overallPct > 0 ? (
          <>
            {/* Main bar with positioned marker */}
            <div className="mb-6">
              <AnimatedBar
                pct={overallPct}
                height="h-4"
                color="bg-gradient-to-r from-emerald-400 to-blue-500"
              />
              {/* Marker pin */}
              <div
                className="relative h-6 mt-1"
                style={{ marginLeft: '-4px', marginRight: '-4px' }}
              >
                <div
                  className="absolute flex flex-col items-center"
                  style={{
                    left: `${Math.min(Math.max(overallPct, 0), 100)}%`,
                    transform: 'translateX(-50%)',
                  }}
                >
                  <div className="w-0.5 h-2 bg-blue-500" />
                  <span className="text-xs font-bold text-blue-500 whitespace-nowrap">
                    {overallPct}th — You
                  </span>
                </div>
              </div>
              <div className="flex justify-between text-xs mt-1">
                <span className={colors.textSecondary}>0th</span>
                <span className={colors.textSecondary}>100th percentile</span>
              </div>
            </div>

            {/* Next milestone tip */}
            {pointsPct > 0 && pointsPct < 90 && (
              <div
                className={`flex items-start gap-3 p-4 rounded-xl mb-5
                ${isDark ? 'bg-blue-900/25 text-blue-300' : 'bg-blue-50 text-blue-800'}
                border-l-4 border-blue-500`}
              >
                <span className="text-xl flex-shrink-0">💡</span>
                <p className="text-sm">
                  <strong>Next milestone:</strong> You need{' '}
                  {Math.round(((90 - pointsPct) * totalPoints) / Math.max(pointsPct, 1))} more
                  points to reach the <strong>Top 10%</strong>. Complete 2–3 more high-impact
                  challenges to get there!
                </p>
              </div>
            )}

            {/* 6 percentile tiles */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {[
                {
                  label: 'Points Percentile',
                  value: pointsPct ? `${Math.round(pointsPct)}th` : '—',
                },
                {
                  label: 'Completions Percentile',
                  value: completionsPct ? `${Math.round(completionsPct)}th` : '—',
                },
                { label: 'Completion Rate', value: completionRate ? `${completionRate}%` : '—' },
                { label: 'Social Activity', value: postsPct ? `${Math.round(postsPct)}th` : '—' },
                {
                  label: 'Network / Followers',
                  value: followersPct ? `${Math.round(followersPct)}th` : '—',
                },
                {
                  label: 'Overall Score',
                  value: activityLoading
                    ? '…'
                    : totalActivityScore
                      ? Math.round(totalActivityScore)
                      : '—',
                },
              ].map(({ label, value }) => (
                <div
                  key={label}
                  className={`p-4 rounded-xl border-l-4 border-blue-500
                    ${isDark ? 'bg-slate-700/50' : 'bg-gray-50'}`}
                >
                  <p className={`text-xs font-medium ${colors.textSecondary} mb-1`}>{label}</p>
                  <p className={`text-2xl font-bold ${colors.textPrimary}`}>{value}</p>
                </div>
              ))}
            </div>
          </>
        ) : (
          <p className={`text-sm ${colors.textSecondary} py-4 text-center`}>
            Percentile data will appear once more users are active on the platform.
          </p>
        )}
      </div>

      {/* ── Charts Row ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* SDG Doughnut */}
        <ChartCard
          title="SDG Contribution Breakdown"
          subtitle="Platform-wide split across sustainable development goals"
          nerdPanel={
            isNerdMode && (
              <NerdPanel
                inline
                info={{
                  title: 'SDG Contribution Breakdown',
                  endpoint: '/api/analytics/challenges/top',
                  params: { limit: 10 },
                  description:
                    'Platform-wide top challenges by SDG — used as proxy for personal SDG breakdown.',
                  sql: `SELECT c.id, c.title, s.sdgNumber,
  COUNT(uc.id) AS completion_count,
  COUNT(DISTINCT uc.userId) AS unique_participants
FROM "Challenge" c
LEFT JOIN "ChallengeSdgMapping" m ON m.challengeId=c.id AND m.is_primary=true
LEFT JOIN "SDG" s ON s.id=m.sdgId
LEFT JOIN "UserChallenge" uc ON uc.challengeId=c.id AND uc.completed=true
WHERE c.isActive = true
GROUP BY c.id, c.title, s.sdgNumber
ORDER BY completion_count DESC LIMIT $1`,
                  sqlParams: [10],
                }}
                responseTime={nerdStats.sdg?.responseTime}
                rowCount={nerdStats.sdg?.rowCount}
                cacheHeader="public, max-age=300, stale-while-revalidate=3600"
              />
            )
          }
        >
          {sdgChartData ? (
            <ThemedDoughnutChart
              data={sdgChartData}
              options={{ plugins: { legend: { position: 'bottom' } } }}
            />
          ) : (
            <div
              className={`flex items-center justify-center h-48 text-sm ${colors.textSecondary}`}
            >
              Complete challenges to see your SDG breakdown
            </div>
          )}
        </ChartCard>

        {/* Points Trend */}
        <ChartCard
          title="Activity Trend"
          subtitle="Your monthly completions vs peer average"
          nerdPanel={
            isNerdMode && (
              <NerdPanel
                inline
                info={{
                  title: 'Activity Trend',
                  endpoint: '/api/analytics/users/activity-timeline',
                  params: { interval: 'month', limit: 6 },
                  description:
                    'User monthly activity timeline — completions and impact per period for personal trend line.',
                  sql: `SELECT DATE_TRUNC($1, uc.completedAt) AS time_period,
  COUNT(uc.id) AS completion_count,
  SUM(uc.quantity) AS total_impact
FROM "UserChallenge" uc
WHERE uc.userId = $2 AND uc.completed = true
GROUP BY time_period ORDER BY time_period ASC LIMIT $3`,
                  sqlParams: ['month', '<userId>', 6],
                }}
                responseTime={nerdStats.trend?.responseTime}
                rowCount={nerdStats.trend?.rowCount}
                cacheHeader="public, max-age=300, stale-while-revalidate=3600"
              />
            )
          }
        >
          {trendChartData ? (
            <ThemedLineChart
              data={trendChartData}
              options={{
                plugins: { legend: { display: true, position: 'bottom' } },
                scales: { y: { beginAtZero: true } },
              }}
            />
          ) : (
            <div
              className={`flex items-center justify-center h-48 text-sm ${colors.textSecondary}`}
            >
              Activity data will appear after your first challenge
            </div>
          )}
        </ChartCard>
      </div>

      {/* ── Leaderboard + Peer Comparison ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Leaderboard — 2/3 width */}
        <div className={`lg:col-span-2 ${colors.card} rounded-2xl overflow-hidden shadow-sm`}>
          <div className="px-6 py-5 flex items-center justify-between">
            <div>
              <h2 className={`text-xl font-bold ${colors.textPrimary}`}>Global Leaderboard</h2>
              <p className={`text-sm ${colors.textSecondary} mt-0.5`}>
                Top contributors this period
              </p>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className={isDark ? 'bg-slate-700/50' : 'bg-gray-50'}>
                  {['Rank', 'User', 'SDG Points', 'Completions', 'Rate', 'Type'].map((h) => (
                    <th
                      key={h}
                      className={`px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide
                      ${colors.textSecondary}`}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {leaderboardRows.map((u, idx) => {
                  const isMe = u._isCurrentUser;
                  const points = parseInt(u.totalPoints || u.sdgPoints || 0);
                  const comps = parseInt(u.totalCompletions || 0);
                  const joined = parseInt(u.challengesJoined || u.totalJoined || 0);
                  const rate = joined > 0 ? Math.round((comps / joined) * 100) : 0;
                  const uInit = initials(u.name, u.username);
                  return (
                    <tr
                      key={u.id || idx}
                      className={`border-t transition-colors
                        ${isDark ? 'border-slate-700' : 'border-gray-100'}
                        ${
                          isMe
                            ? isDark
                              ? 'bg-amber-900/20'
                              : 'bg-amber-50'
                            : isDark
                              ? 'hover:bg-slate-700/40'
                              : 'hover:bg-gray-50'
                        }`}
                    >
                      {/* Rank */}
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex items-center justify-center w-8 h-8
                          rounded-full text-xs font-bold ${rankBadgeClass(idx)}`}
                        >
                          {globalRank &&
                          isMe &&
                          !leaderboard.some((r) => String(r.id) === String(user.id))
                            ? `#${globalRank}`
                            : idx + 1}
                        </span>
                      </td>
                      {/* User */}
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div
                            className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-emerald-500
                            flex items-center justify-center text-white text-xs font-semibold flex-shrink-0 overflow-hidden"
                          >
                            {u.avatarUrl ? (
                              <img
                                src={u.avatarUrl}
                                alt={u.name || u.username}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              uInit
                            )}
                          </div>
                          <div>
                            <div className={`font-semibold ${colors.textPrimary} leading-tight`}>
                              {u.name || u.username || `User ${u.id}`}
                              {isMe && (
                                <span className="ml-1.5 text-xs text-amber-500 font-normal">
                                  (You)
                                </span>
                              )}
                            </div>
                            {u.username && (
                              <div className={`text-xs ${colors.textSecondary}`}>@{u.username}</div>
                            )}
                          </div>
                        </div>
                      </td>
                      {/* Points */}
                      <td className={`px-4 py-3 font-bold ${colors.textPrimary}`}>
                        {points.toLocaleString()}
                      </td>
                      {/* Completions */}
                      <td className={`px-4 py-3 ${colors.textSecondary}`}>{comps}</td>
                      {/* Rate */}
                      <td className="px-4 py-3 min-w-[90px]">
                        {rate > 0 ? (
                          <div>
                            <div className="w-full h-1.5 rounded-full bg-gray-200 dark:bg-slate-600 mb-1">
                              <div
                                className="h-1.5 rounded-full bg-gradient-to-r from-green-400 to-blue-500"
                                style={{ width: `${rate}%` }}
                              />
                            </div>
                            <span className={`text-xs ${colors.textSecondary}`}>{rate}%</span>
                          </div>
                        ) : (
                          <span className={`text-xs ${colors.textSecondary}`}>—</span>
                        )}
                      </td>
                      {/* User type */}
                      <td className="px-4 py-3">
                        {u.userType ? (
                          <span
                            className={`px-2 py-0.5 rounded-full text-xs font-medium
                            ${isDark ? 'bg-blue-900/40 text-blue-300' : 'bg-blue-100 text-blue-700'}`}
                          >
                            {u.userType}
                          </span>
                        ) : (
                          <span className={`text-xs ${colors.textSecondary}`}>—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
                {leaderboardRows.length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      className={`px-4 py-8 text-center text-sm ${colors.textSecondary}`}
                    >
                      No leaderboard data available
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Peer Comparison — 1/3 width */}
        <div className={`${colors.card} rounded-2xl p-6 shadow-sm`}>
          <h2 className={`text-xl font-bold ${colors.textPrimary} mb-1`}>Performance vs Peers</h2>
          <p className={`text-sm ${colors.textSecondary} mb-5`}>Your points vs top-10 average</p>

          {/* Points comparison tiles */}
          <div className="grid grid-cols-2 gap-3 mb-5">
            <div className={`p-3 rounded-xl ${isDark ? 'bg-slate-700/50' : 'bg-gray-50'}`}>
              <p className={`text-xs uppercase tracking-wide ${colors.textSecondary} mb-1`}>
                Your Points
              </p>
              <p className={`text-2xl font-bold ${colors.textPrimary}`}>
                {totalPoints.toLocaleString()}
              </p>
              {peerDiffPct !== null && (
                <p
                  className={`text-xs mt-1 font-medium
                  ${parseFloat(peerDiffPct) >= 0 ? 'text-emerald-500' : 'text-red-500'}`}
                >
                  {parseFloat(peerDiffPct) >= 0 ? '↑' : '↓'} {Math.abs(parseFloat(peerDiffPct))}% vs
                  avg
                </p>
              )}
            </div>
            <div className={`p-3 rounded-xl ${isDark ? 'bg-slate-700/50' : 'bg-gray-50'}`}>
              <p className={`text-xs uppercase tracking-wide ${colors.textSecondary} mb-1`}>
                Peer Average
              </p>
              <p className={`text-2xl font-bold ${colors.textPrimary}`}>
                {peerAvgPoints.toLocaleString()}
              </p>
              <p className={`text-xs mt-1 ${colors.textSecondary}`}>Top 10 users</p>
            </div>
          </div>

          {/* Strengths */}
          <div className={`p-4 rounded-xl mb-3 ${isDark ? 'bg-slate-700/40' : 'bg-gray-50'}`}>
            <p className={`text-sm font-semibold ${colors.textPrimary} mb-2`}>Strengths</p>
            <ul className={`text-xs space-y-1 ${colors.textSecondary} list-disc list-inside`}>
              {totalCompletions > 0 && <li>{totalCompletions} challenges completed</li>}
              {completionRate >= 70 && <li>Strong completion rate ({completionRate}%)</li>}
              {followersCount > 0 && (
                <li>
                  {followersCount} follower{followersCount !== 1 ? 's' : ''}
                </li>
              )}
              {postsCreated > 0 && (
                <li>
                  {postsCreated} post{postsCreated !== 1 ? 's' : ''} created
                </li>
              )}
              {totalCompletions === 0 && completionRate === 0 && followersCount === 0 && (
                <li>Complete challenges to build your profile</li>
              )}
            </ul>
          </div>

          {/* Areas to improve */}
          <div className={`p-4 rounded-xl ${isDark ? 'bg-amber-900/20' : 'bg-amber-50'}`}>
            <p
              className={`text-sm font-semibold ${isDark ? 'text-amber-300' : 'text-amber-800'} mb-2`}
            >
              Areas to Improve
            </p>
            <ul
              className={`text-xs space-y-1 list-disc list-inside
              ${isDark ? 'text-amber-200/70' : 'text-amber-700'}`}
            >
              {postsPct < 50 && <li>Post more to boost social visibility</li>}
              {followersPct < 50 && <li>Engage with others to grow your network</li>}
              {completionRate < 70 && completionRate > 0 && (
                <li>Improve challenge completion rate</li>
              )}
              {totalCompletions === 0 && <li>Complete your first challenge to start</li>}
              {postsPct >= 50 && followersPct >= 50 && completionRate >= 70 && (
                <li>Keep pushing to reach the top 10%</li>
              )}
            </ul>
          </div>
        </div>
      </div>

      {/* ── Engagement Health + Recommended Challenges ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Engagement Health Score */}
        <div className={`${colors.card} rounded-2xl p-6 shadow-sm`}>
          <h2 className={`text-xl font-bold ${colors.textPrimary} mb-1`}>
            Engagement Health Score
          </h2>
          <p className={`text-sm ${colors.textSecondary} mb-5`}>Your platform activity breakdown</p>

          {activityLoading ? (
            <div className="flex flex-col items-center justify-center py-12 gap-3">
              <div className="w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
              <span className={`text-sm ${colors.textSecondary}`}>
                Calculating activity scores…
              </span>
              <span className={`text-xs ${colors.textMuted || colors.textSecondary} opacity-70`}>
                This may take a moment
              </span>
            </div>
          ) : (
            <>
              {/* Big score */}
              <div className="text-center mb-6">
                <div
                  className={`text-6xl font-bold ${totalActivityScore > 0 ? 'text-emerald-500' : colors.textSecondary}`}
                >
                  {Math.round(totalActivityScore) || '—'}
                </div>
                <p className={`text-sm mt-1 ${colors.textSecondary}`}>Overall Activity Score</p>
                {engagementTier !== '—' &&
                  (() => {
                    const tc = tierColor(engagementTier);
                    return (
                      <span
                        className={`inline-block mt-2 px-3 py-1 rounded-full text-xs font-semibold
                      ${tc.bg} ${tc.text}`}
                      >
                        {engagementTier}
                      </span>
                    );
                  })()}
              </div>

              {/* Score breakdown bars */}
              <div
                className={`p-4 rounded-xl space-y-4 ${isDark ? 'bg-slate-700/40' : 'bg-gray-50'}`}
              >
                <p className={`text-sm font-semibold ${colors.textPrimary} mb-2`}>
                  Score Breakdown
                </p>
                {[
                  {
                    label: 'Challenge Score',
                    score: challengeScore,
                    max: 500,
                    color: 'bg-blue-500',
                  },
                  { label: 'Social Score', score: socialScore, max: 300, color: 'bg-emerald-500' },
                  { label: 'Network Score', score: networkScore, max: 200, color: 'bg-purple-500' },
                  {
                    label: 'Verification Score',
                    score: verificationScore,
                    max: 200,
                    color: 'bg-amber-500',
                  },
                ].map(({ label, score, max, color }) => {
                  const pct = Math.min(100, Math.round((score / max) * 100));
                  const scoreColor =
                    pct >= 70
                      ? 'text-emerald-500'
                      : pct >= 40
                        ? 'text-amber-500'
                        : colors.textSecondary;
                  return (
                    <div key={label}>
                      <div className="flex justify-between items-center mb-1">
                        <span className={`text-sm ${colors.textSecondary}`}>{label}</span>
                        <span className={`text-sm font-bold ${scoreColor}`}>
                          {Math.round(score)}/{max}
                        </span>
                      </div>
                      <AnimatedBar pct={pct} color={`${color}`} />
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>

        {/* Recommended Challenges */}
        <div className={`${colors.card} rounded-2xl p-6 shadow-sm`}>
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className={`text-xl font-bold ${colors.textPrimary}`}>Recommended Challenges</h2>
              <p className={`text-sm ${colors.textSecondary} mt-0.5`}>
                Based on your top SDG contributions
              </p>
            </div>
          </div>

          {recChallenges.length > 0 ? (
            <div className="space-y-4">
              {recChallenges.map((c, i) => {
                const sdgNum = c.sdgNumber || c.goalNumber;
                const sdgColor = SDG_COLORS[(sdgNum - 1) % SDG_COLORS.length] || '#3b82f6';
                const affinityPct = userTopSdgs.has(sdgNum) ? 85 + i * 5 : 70 - i * 5;
                return (
                  <div
                    key={c.id || i}
                    className={`p-4 rounded-xl border-l-4 transition-colors
                      ${isDark ? 'bg-slate-700/40 hover:bg-slate-700/60' : 'bg-gray-50 hover:bg-gray-100'}`}
                    style={{ borderColor: sdgColor }}
                  >
                    <p className={`font-semibold ${colors.textPrimary} mb-1.5 leading-tight`}>
                      {c.title || c.challengeTitle || `Challenge ${i + 1}`}
                    </p>
                    {c.description && (
                      <p className={`text-xs ${colors.textSecondary} mb-2 line-clamp-2`}>
                        {c.description}
                      </p>
                    )}
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      {sdgNum && (
                        <span
                          className="px-2 py-0.5 rounded-full text-white font-medium"
                          style={{ backgroundColor: sdgColor }}
                        >
                          SDG {sdgNum}
                        </span>
                      )}
                      <span
                        className={`px-2 py-0.5 rounded-full font-medium
                        ${isDark ? 'bg-emerald-900/40 text-emerald-300' : 'bg-emerald-100 text-emerald-700'}`}
                      >
                        {affinityPct}% affinity
                      </span>
                      {(c.points || c.sdgPoints) && (
                        <span className={`${colors.textSecondary}`}>
                          🏆 {parseInt(c.points || c.sdgPoints)} pts
                        </span>
                      )}
                      {c.completionCount != null && (
                        <span className={colors.textSecondary}>
                          {parseInt(c.completionCount).toLocaleString()} completions
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className={`text-sm ${colors.textSecondary} text-center py-8`}>
              Complete challenges to unlock personalised recommendations
            </p>
          )}
        </div>
      </div>

      {/* ── Recent Activity Timeline ── */}
      <div className={`${colors.card} rounded-2xl p-6 shadow-sm`}>
        <div className="mb-5">
          <h2 className={`text-xl font-bold ${colors.textPrimary}`}>Recent Activity Timeline</h2>
          <p className={`text-sm ${colors.textSecondary} mt-0.5`}>
            Your latest contributions by month
          </p>
        </div>

        {recentActivity.length > 0 ? (
          <div className="space-y-3">
            {recentActivity.map((r, i) => {
              const period = r.timePeriod
                ? new Date(r.timePeriod).toLocaleDateString('en-US', {
                    month: 'long',
                    year: 'numeric',
                  })
                : `Period ${i + 1}`;
              const count = parseInt(r.completionCount) || 0;
              const impact = parseInt(r.totalImpact) || 0;
              const icons = ['✅', '🎯', '🌍', '⚡', '🔄'];
              const iconBgs = isDark
                ? [
                    'bg-blue-900/40',
                    'bg-emerald-900/40',
                    'bg-purple-900/40',
                    'bg-amber-900/40',
                    'bg-slate-700',
                  ]
                : ['bg-blue-100', 'bg-emerald-100', 'bg-purple-100', 'bg-amber-100', 'bg-gray-100'];
              const iconColors = isDark
                ? [
                    'text-blue-400',
                    'text-emerald-400',
                    'text-purple-400',
                    'text-amber-400',
                    'text-slate-400',
                  ]
                : [
                    'text-blue-600',
                    'text-emerald-600',
                    'text-purple-600',
                    'text-amber-600',
                    'text-gray-600',
                  ];
              return (
                <div
                  key={i}
                  className={`flex gap-4 p-4 rounded-xl
                    ${isDark ? 'bg-slate-700/40' : 'bg-gray-50'}`}
                >
                  <div
                    className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center
                    text-lg ${iconBgs[i % iconBgs.length]} ${iconColors[i % iconColors.length]}`}
                  >
                    {icons[i % icons.length]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`font-semibold ${colors.textPrimary} leading-tight`}>
                      {count} challenge{count !== 1 ? 's' : ''} completed
                    </p>
                    <p className={`text-sm ${colors.textSecondary} mt-0.5`}>
                      {impact > 0
                        ? `${impact.toLocaleString()} total impact units recorded`
                        : 'Activity recorded this period'}
                    </p>
                    <p className={`text-xs ${colors.textSecondary} mt-1 font-medium`}>{period}</p>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className={`text-center py-10 ${colors.textSecondary}`}>
            <div className="text-4xl mb-3">📋</div>
            <p className="text-sm">
              No activity recorded yet. Complete your first challenge to get started!
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default UserPerformanceDashboard;
