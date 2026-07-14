// @author Nishitha Thatha Anil
import React, { useState, useEffect } from 'react';
import { useTheme } from '../context/ThemeContext';
import { useSearchParams } from 'react-router-dom';
import { analyticsAPI } from '../services/api';
import { SDG_COLORS } from '../utils/constants';
import Sidebar from '../components/advanced-analytics/layout/Sidebar';
import Header from '../components/advanced-analytics/layout/Header';
import StatCard from '../components/advanced-analytics/cards/StatCard';
import ChartCard from '../components/advanced-analytics/cards/ChartCard';
import AlertBanner from '../components/advanced-analytics/cards/AlertBanner';
import ThemedStarChart from '../components/advanced-analytics/charts/ThemedStarChart';
import ThemedDoughnutChart from '../components/advanced-analytics/charts/ThemedDoughnutChart';
import ThemedBarChart from '../components/advanced-analytics/charts/ThemedBarChart';
import LeaderboardTable from '../components/advanced-analytics/tables/LeaderboardTable';
import { SkeletonStatCard } from '../components/common/SkeletonCard';
import NerdPanel from '../components/common/NerdPanel';
import useNerdStats from '../hooks/useNerdStats';
import Footer from '../components/common/Footer';

// Import all view components
import PerformanceSummary from './advanced-analytics/views/overview/PerformanceSummary';
import Alerts from './advanced-analytics/views/overview/Alerts';
import EngagementOverview from './advanced-analytics/views/user-analytics/EngagementOverview';
import ActivityPatterns from './advanced-analytics/views/user-analytics/ActivityPatterns';
import ChurnRisk from './advanced-analytics/views/user-analytics/ChurnRisk';
import RetentionMetrics from './advanced-analytics/views/user-analytics/RetentionMetrics';
import UserSegmentation from './advanced-analytics/views/user-analytics/UserSegmentation';
import CohortAnalysis from './advanced-analytics/views/user-analytics/CohortAnalysis';
import UserJourney from './advanced-analytics/views/user-analytics/UserJourney';
import AcquisitionSources from './advanced-analytics/views/user-analytics/AcquisitionSources';
import UserPerformanceDashboard from './advanced-analytics/views/user-analytics/UserPerformanceDashboard';
import CompletionRates from './advanced-analytics/views/challenge-analytics/CompletionRates';
import DifficultyAnalysis from './advanced-analytics/views/challenge-analytics/DifficultyAnalysis';
import TimeAnalysis from './advanced-analytics/views/challenge-analytics/TimeAnalysis';
import PopularityRankings from './advanced-analytics/views/challenge-analytics/PopularityRankings';
import DropOffPoints from './advanced-analytics/views/challenge-analytics/DropOffPoints';
import SDGSummary from './advanced-analytics/views/sdg-impact/SDGSummary';
import GoalDistribution from './advanced-analytics/views/sdg-impact/GoalDistribution';
import TargetAchievement from './advanced-analytics/views/sdg-impact/TargetAchievement';
import IndicatorAchievement from './advanced-analytics/views/sdg-impact/IndicatorAchievement';
import Interconnections from './advanced-analytics/views/sdg-impact/Interconnections';
import ImpactTimeline from './advanced-analytics/views/sdg-impact/ImpactTimeline';
import PostEngagement from './advanced-analytics/views/social-analytics/PostEngagement';
import CommentActivity from './advanced-analytics/views/social-analytics/CommentActivity';
import NetworkGraph from './advanced-analytics/views/social-analytics/NetworkGraph';
import TrendingTopics from './advanced-analytics/views/social-analytics/TrendingTopics';
import DistributionMap from './advanced-analytics/views/geographic/DistributionMap';
import ByCountry from './advanced-analytics/views/geographic/ByCountry';
import RegionalTrends from './advanced-analytics/views/geographic/RegionalTrends';
import ForecastingModels from './advanced-analytics/views/predictive/ForecastingModels';
import TrendPredictions from './advanced-analytics/views/predictive/TrendPredictions';
import RiskAlerts from './advanced-analytics/views/predictive/RiskAlerts';
import TemporalAnalytics from './advanced-analytics/views/temporal/TemporalAnalytics';
import VerificationQuality from './advanced-analytics/views/verification/VerificationQuality';
import NetworkAnalytics from './advanced-analytics/views/network/NetworkAnalytics';
import ComparativeAnalytics from './advanced-analytics/views/comparative/ComparativeAnalytics';
import CrossDimensional from './advanced-analytics/views/cross/CrossDimensional';
// New views
import PlatformSummary from './advanced-analytics/views/overview/PlatformSummary';
import ExpertContributions from './advanced-analytics/views/expert/ExpertContributions';
import RepeatableAnalysis from './advanced-analytics/views/challenge-analytics/RepeatableAnalysis';
import SDGDeepDive from './advanced-analytics/views/sdg-impact/SDGDeepDive';
import SocialOverview from './advanced-analytics/views/social-analytics/SocialOverview';
import AdminTools from './advanced-analytics/views/admin/AdminTools';

/**
 * Advanced Analytics Content Component
 * The main dashboard content (wrapped by ThemeProvider)
 */
const AdvancedAnalyticsContent = () => {
  const { colors, isDark } = useTheme();
  const { isNerdMode } = useNerdStats();
  const [searchParams, setSearchParams] = useSearchParams();
  const [sidebarOpen, setSidebarOpen] = React.useState(false);

  // View state is the source of truth from the URL — ?view=dashboard
  const currentView = searchParams.get('view') || 'dashboard';
  const setCurrentView = (view) => setSearchParams({ view }, { replace: true });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [nerdStats, setNerdStats] = useState({});

  // Data states
  const [dashboardSummary, setDashboardSummary] = useState(null);
  const [leaderboard, setLeaderboard] = useState([]);
  const [sdgDistribution, setSdgDistribution] = useState([]);
  const [completionsTimeline, setCompletionsTimeline] = useState([]);
  const [topChallenges, setTopChallenges] = useState([]);

  // Fetch data on mount
  useEffect(() => {
    fetchAnalyticsData();
  }, []);

  const fetchAnalyticsData = async () => {
    try {
      setLoading(true);
      setError(null);

      const t0 = Date.now();
      const [
        summaryResponse,
        leaderboardResponse,
        sdgDistResponse,
        timelineResponse,
        challengesResponse,
      ] = await Promise.all([
        analyticsAPI.getDashboardSummary(),
        analyticsAPI.getUserLeaderboard({ limit: 10 }),
        analyticsAPI.getSDGDistribution(),
        analyticsAPI.getCompletionsTimeline({ interval: 'day', limit: 30 }),
        analyticsAPI.getTopChallenges(10),
      ]);
      const elapsed = Date.now() - t0;

      setNerdStats({
        timeline: { responseTime: elapsed, rowCount: (timelineResponse.data || []).length },
        sdgDist: { responseTime: elapsed, rowCount: (sdgDistResponse.data || []).length },
        challenges: { responseTime: elapsed, rowCount: (challengesResponse.data || []).length },
      });
      setDashboardSummary(summaryResponse.data || {});
      setLeaderboard(leaderboardResponse.data || []);
      setSdgDistribution(sdgDistResponse.data || []);
      setCompletionsTimeline(timelineResponse.data || []);
      setTopChallenges(challengesResponse.data || []);
    } catch (err) {
      console.error('Error fetching analytics:', err);
      setError(err.message || 'Failed to load analytics data');
    } finally {
      setLoading(false);
    }
  };

  // Prepare chart data
  const getUserGrowthChartData = () => {
    if (!completionsTimeline.length) return null;

    return {
      labels: completionsTimeline.map((d) =>
        new Date(d.timePeriod).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      ),
      datasets: [
        {
          label: 'Activity',
          data: completionsTimeline.map((d) => d.completionCount),
          borderColor: isDark ? 'rgba(147, 51, 234, 1)' : 'rgba(59, 130, 246, 1)',
          backgroundColor: isDark ? 'rgba(147, 51, 234, 0.1)' : 'rgba(59, 130, 246, 0.1)',
          tension: 0.4,
          fill: true,
          borderWidth: 2,
          pointRadius: 4,
          pointHoverRadius: 6,
          pointBackgroundColor: isDark ? 'rgba(147, 51, 234, 1)' : 'rgba(59, 130, 246, 1)',
          pointBorderColor: '#fff',
          pointBorderWidth: 2,
        },
      ],
    };
  };

  const getSDGDistributionChartData = () => {
    if (!sdgDistribution.length) return null;

    const topSDGs = [...sdgDistribution]
      .sort((a, b) => (b.completionCount || 0) - (a.completionCount || 0))
      .slice(0, 5);

    return {
      labels: topSDGs.map((sdg) => `SDG ${sdg.sdgNumber}: ${sdg.name || ''}`),
      datasets: [
        {
          data: topSDGs.map((sdg) => sdg.completionCount || 0),
          backgroundColor: topSDGs.map((sdg) => SDG_COLORS[sdg.sdgNumber] || '#3b82f6'),
          borderColor: topSDGs.map((sdg) => SDG_COLORS[sdg.sdgNumber] || '#3b82f6'),
          borderWidth: 2,
        },
      ],
    };
  };

  const getTopChallengesChartData = () => {
    if (!topChallenges.length) return null;

    const top5 = topChallenges.slice(0, 5);

    return {
      labels: top5.map((c) => (c.title.length > 20 ? c.title.substring(0, 20) + '...' : c.title)),
      datasets: [
        {
          label: 'Completions',
          data: top5.map((c) => c.completionCount),
          backgroundColor: isDark ? 'rgba(147, 51, 234, 0.8)' : 'rgba(59, 130, 246, 0.8)',
          borderColor: isDark ? 'rgba(147, 51, 234, 1)' : 'rgba(59, 130, 246, 1)',
          borderWidth: 2,
          borderRadius: 8,
        },
      ],
    };
  };

  // View router function
  const renderView = () => {
    switch (currentView) {
      // OVERVIEW Section
      case 'dashboard':
        return renderDashboardView();
      case 'performance':
        return <PerformanceSummary />;
      case 'alerts':
        return <Alerts />;

      // USER ANALYTICS Section
      case 'user-performance':
        return <UserPerformanceDashboard />;
      case 'engagement':
        return <EngagementOverview />;
      case 'activity':
      case 'activity-patterns':
        return <ActivityPatterns />;
      case 'churn':
      case 'churn-risk':
        return <ChurnRisk />;
      case 'retention':
        return <RetentionMetrics />;
      case 'segmentation':
        return <UserSegmentation />;
      case 'cohort':
      case 'cohort-analysis':
        return <CohortAnalysis />;
      case 'journey':
      case 'user-journey':
        return <UserJourney />;
      case 'acquisition':
        return <AcquisitionSources />;

      // CHALLENGE ANALYTICS Section
      case 'completion':
      case 'completion-rates':
        return <CompletionRates />;
      case 'difficulty':
      case 'difficulty-analysis':
        return <DifficultyAnalysis />;
      case 'time':
      case 'time-analysis':
        return <TimeAnalysis />;
      case 'popularity':
        return <PopularityRankings />;
      case 'dropoff':
      case 'drop-off':
        return <DropOffPoints />;

      // SDG IMPACT Section
      case 'sdg-summary':
        return <SDGSummary />;
      case 'sdg-distribution':
      case 'goal-distribution':
        return <GoalDistribution />;
      case 'sdg-targets':
      case 'target-achievement':
        return <TargetAchievement />;
      case 'indicator-achievement':
        return <IndicatorAchievement />;
      case 'sdg-connections':
      case 'interconnections':
        return <Interconnections />;
      case 'sdg-timeline':
      case 'impact-timeline':
        return <ImpactTimeline />;

      // SOCIAL ANALYTICS Section
      case 'post-engagement':
        return <PostEngagement />;
      case 'comments':
      case 'comment-activity':
        return <CommentActivity />;
      case 'network':
      case 'network-graph':
        return <NetworkGraph />;
      case 'trending':
      case 'trending-topics':
        return <TrendingTopics />;

      // GEOGRAPHIC Section
      case 'map':
      case 'distribution-map':
        return <DistributionMap />;
      case 'countries':
      case 'by-country':
        return <ByCountry />;
      case 'regions':
      case 'regional-trends':
        return <RegionalTrends />;

      // PREDICTIVE Section
      case 'forecasting':
        return <ForecastingModels />;
      case 'predictions':
      case 'trend-predictions':
        return <TrendPredictions />;
      case 'risk':
      case 'risk-alerts':
        return <RiskAlerts />;

      // TEMPORAL Section
      case 'temporal-analytics':
        return <TemporalAnalytics />;

      // VERIFICATION Section
      case 'verification-quality':
        return <VerificationQuality />;

      // NETWORK Section
      case 'network-analytics':
        return <NetworkAnalytics />;

      // COMPARATIVE Section
      case 'comparative-analytics':
        return <ComparativeAnalytics />;

      // CROSS-DIMENSIONAL Section
      case 'cross-dimensional':
        return <CrossDimensional />;

      // NEW VIEWS
      case 'platform-summary':
        return <PlatformSummary />;
      case 'expert-contributions':
        return <ExpertContributions />;
      case 'repeatable-analysis':
        return <RepeatableAnalysis />;
      case 'sdg-deep-dive':
        return <SDGDeepDive />;
      case 'social-overview':
        return <SocialOverview />;
      case 'admin-tools':
        return <AdminTools />;

      default:
        return renderDashboardView();
    }
  };

  // Dashboard view (default view)
  const renderDashboardView = () => {
    if (loading) {
      return (
        <div className="min-h-[400px]">
          <div className="h-12 w-full bg-gray-200 rounded-xl animate-skeleton mb-6" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
            {[0, 1, 2, 3].map((i) => (
              <SkeletonStatCard key={i} />
            ))}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="bg-gray-100 rounded-xl h-64 animate-skeleton"
                style={{ animationDelay: `${i * 80}ms` }}
              />
            ))}
          </div>
        </div>
      );
    }

    if (error) {
      return (
        <div className="flex items-center justify-center min-h-[400px]">
          <div className={`${colors.card} rounded-2xl p-8 max-w-lg text-center`}>
            <div className="text-6xl mb-4">⚠️</div>
            <h2 className={`text-2xl font-bold ${colors.textPrimary} mb-2`}>
              Error Loading Analytics
            </h2>
            <p className={`${colors.textSecondary} mb-6`}>{error}</p>
            <button
              onClick={fetchAnalyticsData}
              className={`px-6 py-3 rounded-lg ${colors.button} transition-colors`}
            >
              Try Again
            </button>
          </div>
        </div>
      );
    }

    return (
      <>
        {/* Alert Banner */}
        <div className="mb-6 animate-fadeInDown">
          <AlertBanner
            type="success"
            title="Platform Performance"
            message={`${dashboardSummary?.totalUsers || 0} users • ${dashboardSummary?.totalCompletions || 0} completions • All 17 SDG goals active`}
          />
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
          <StatCard
            icon="👥"
            label="Active Users"
            value={dashboardSummary?.totalUsers || 0}
            trend="up"
            trendValue="+12%"
            description="Total registered users"
            color="blue"
            delay={100}
          />
          <StatCard
            icon="✅"
            label="Completions"
            value={dashboardSummary?.totalCompletions || 0}
            trend="up"
            trendValue="+8%"
            description="Total challenge completions"
            color="green"
            delay={200}
          />
          <StatCard
            icon="🌍"
            label="SDG Impact Points"
            value={dashboardSummary?.totalImpact || dashboardSummary?.totalPoints || 0}
            trend="up"
            trendValue="+15%"
            description="All 17 goals active"
            color="orange"
            delay={300}
          />
          <StatCard
            icon="📈"
            label="Total Challenges"
            value={dashboardSummary?.totalChallenges || 0}
            trend="up"
            trendValue=""
            description="Available to complete"
            color="purple"
            delay={400}
          />
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          {/* User Growth Chart */}
          {getUserGrowthChartData() && (
            <ChartCard
              title="User Growth Trend"
              subtitle="Last 30 days"
              className="animate-fadeInUp"
              actions={
                <button
                  className="text-sm font-medium text-blue-500 hover:text-blue-400 transition-colors cursor-pointer"
                  onClick={() => setCurrentView('engagement')}
                >
                  View Details →
                </button>
              }
              nerdPanel={
                isNerdMode && (
                  <NerdPanel
                    inline
                    info={{
                      title: 'User Growth Trend',
                      endpoint: '/api/analytics/timeline/completions',
                      params: { interval: 'day', limit: 30 },
                      description:
                        'Daily completion counts over the last 30 days, bucketed by DATE_TRUNC.',
                      sql: `SELECT
  DATE_TRUNC($1, completed_at) AS time_period,
  COUNT(*)                     AS completion_count
FROM "UserChallenge"
WHERE completed = true
  AND completed_at >= NOW() - INTERVAL '30 days'
GROUP BY time_period
ORDER BY time_period ASC
LIMIT $2`,
                      sqlParams: ['day', 30],
                    }}
                    responseTime={nerdStats.timeline?.responseTime}
                    rowCount={nerdStats.timeline?.rowCount}
                    cacheHeader="public, max-age=60, stale-while-revalidate=300"
                  />
                )
              }
            >
              <ThemedStarChart data={getUserGrowthChartData()} height={280} />
            </ChartCard>
          )}

          {/* SDG Distribution Chart */}
          {getSDGDistributionChartData() && (
            <ChartCard
              title="SDG Distribution"
              subtitle="Top 5 goals by completions"
              className="animate-fadeInUp"
              style={{ animationDelay: '100ms' }}
              nerdPanel={
                isNerdMode && (
                  <NerdPanel
                    inline
                    info={{
                      title: 'SDG Distribution',
                      endpoint: '/api/analytics/sdgs/distribution',
                      params: {},
                      description:
                        'Counts completed user_challenges per SDG, joining through challenge_sdg_mappings.',
                      sql: `SELECT
  s.sdgNumber   AS goal_number,
  s.name         AS goal_name,
  s.color,
  COUNT(DISTINCT uc.id) AS count
FROM "SDG" s
LEFT JOIN "ChallengeSdgMapping" m  ON m.sdgId = s.id
LEFT JOIN "UserChallenge" uc
       ON uc.challengeId = m.challengeId AND uc.completed = true
GROUP BY s.id, s.sdgNumber, s.name, s.color
ORDER BY count DESC`,
                      sqlParams: [],
                    }}
                    responseTime={nerdStats.sdgDist?.responseTime}
                    rowCount={nerdStats.sdgDist?.rowCount}
                    cacheHeader="public, max-age=300, stale-while-revalidate=3600"
                  />
                )
              }
            >
              <ThemedDoughnutChart data={getSDGDistributionChartData()} />
            </ChartCard>
          )}

          {/* Top Challenges Chart */}
          {getTopChallengesChartData() && (
            <ChartCard
              title="Top Challenges"
              subtitle="By completion count"
              className="animate-fadeInUp"
              style={{ animationDelay: '200ms' }}
              nerdPanel={
                isNerdMode && (
                  <NerdPanel
                    inline
                    info={{
                      title: 'Top Challenges',
                      endpoint: '/api/analytics/challenges/top',
                      params: { limit: 10 },
                      description:
                        'Top challenges ranked by number of completed user_challenges entries.',
                      sql: `SELECT
  c.id,
  c.title,
  c.difficulty,
  c.points,
  COUNT(uc.id) AS completion_count
FROM "Challenge" c
LEFT JOIN "UserChallenge" uc
       ON uc.challengeId = c.id AND uc.completed = true
WHERE c.isActive = true
GROUP BY c.id, c.title, c.difficulty, c.points
ORDER BY completion_count DESC
LIMIT $1`,
                      sqlParams: [10],
                    }}
                    responseTime={nerdStats.challenges?.responseTime}
                    rowCount={nerdStats.challenges?.rowCount}
                    cacheHeader="public, max-age=300, stale-while-revalidate=3600"
                  />
                )
              }
            >
              <ThemedBarChart
                data={getTopChallengesChartData()}
                options={{
                  plugins: { legend: { display: false } },
                }}
              />
            </ChartCard>
          )}
        </div>

        {/* Leaderboard */}
        <div
          className={`${colors.card} rounded-2xl p-6 animate-fadeInUp`}
          style={{ animationDelay: '300ms' }}
        >
          <div className="mb-6">
            <h2 className={`text-2xl font-bold ${colors.textPrimary} mb-1`}>Top Contributors</h2>
            <p className={`text-sm ${colors.textMuted}`}>This month's leaderboard</p>
          </div>
          <LeaderboardTable data={leaderboard} />
        </div>
      </>
    );
  };

  return (
    <div className={`h-screen ${colors.bgPrimary} flex flex-col transition-colors duration-200`}>
      {/* Animated Background */}
      {isDark && (
        <div className="fixed inset-0 pointer-events-none overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse" />
          <div
            className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-pulse"
            style={{ animationDelay: '2s' }}
          />
        </div>
      )}

      {/* Header — sits above sidebar + content */}
      <Header onMenuClick={() => setSidebarOpen(true)} />

      {/* Body: sidebar + scrollable content */}
      <div className="relative flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <Sidebar
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          currentView={currentView}
          onViewChange={setCurrentView}
        />

        {/* Main Content */}
        <div className="flex-1 overflow-y-auto">
          <main className="p-6 max-w-[1600px] mx-auto">{renderView()}</main>
          <Footer />
        </div>
      </div>

      {/* Animation keyframes are defined globally in index.css */}
    </div>
  );
};

/**
 * Advanced Analytics Page (Main Export)
 * ThemeProvider is now at the app root (App.js), not here.
 */
const AdvancedAnalytics = () => {
  return <AdvancedAnalyticsContent />;
};

export default AdvancedAnalytics;
