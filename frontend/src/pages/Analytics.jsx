import React, { Suspense, useState, useEffect } from 'react';
import { analyticsAPI, dashboardAPI, sdgAPI } from '../services/api';
import { SkeletonStatCard } from '../components/common/SkeletonCard';

/**
 * Analytics Page
 * Comprehensive platform statistics with charts and visualizations
 * @author Nishitha Thatha Anil
 */

// Each tab is lazy-loaded — the chart bundle for a tab is only downloaded
// when the user first navigates to that tab.
const OverviewTab = React.lazy(() => import('./analytics-tabs/OverviewTab'));
const LeaderboardTab = React.lazy(() => import('./analytics-tabs/LeaderboardTab'));
const SDGsTab = React.lazy(() => import('./analytics-tabs/SDGsTab'));
const ChallengesTab = React.lazy(() => import('./analytics-tabs/ChallengesTab'));
const EngagementTab = React.lazy(() => import('./analytics-tabs/EngagementTab'));
const PerformanceTab = React.lazy(() => import('./analytics-tabs/PerformanceTab'));
const CommunityTab = React.lazy(() => import('./analytics-tabs/CommunityTab'));
const GeographicTab = React.lazy(() => import('./analytics-tabs/GeographicTab'));

const TabFallback = () => (
  <div className="flex items-center justify-center py-16">
    <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600" />
  </div>
);

const Analytics = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');

  // Data states — fetched once on mount and passed as props to tab components
  const [dashboardSummary, setDashboardSummary] = useState(null);
  const [leaderboard, setLeaderboard] = useState([]);
  const [sdgStats, setSdgStats] = useState([]);
  const [sdgDistribution, setSdgDistribution] = useState([]);
  const [sdgImpactTimeline, setSdgImpactTimeline] = useState([]);
  const [topChallenges, setTopChallenges] = useState([]);
  const [recentCompletions, setRecentCompletions] = useState([]);
  const [costEffectiveness, setCostEffectiveness] = useState([]);

  useEffect(() => {
    fetchAnalyticsData();
  }, []);

  const fetchAnalyticsData = async () => {
    try {
      setLoading(true);
      setError(null);

      const [
        summaryResponse,
        leaderboardResponse,
        sdgResponse,
        sdgDistResponse,
        sdgTimelineResponse,
        challengesResponse,
        completionsResponse,
        costEffResponse,
      ] = await Promise.all([
        analyticsAPI.getDashboardSummary(),
        analyticsAPI.getUserLeaderboard({ limit: 10 }),
        sdgAPI.getAll(),
        analyticsAPI.getSDGDistribution(),
        dashboardAPI.getSDGImpactTimeline({ months: 12 }),
        analyticsAPI.getTopChallenges(10),
        analyticsAPI.getRecentCompletions(10),
        analyticsAPI.getChallengeCostEffectiveness(),
      ]);

      setDashboardSummary(summaryResponse.data || {});
      setLeaderboard(leaderboardResponse.data || []);
      setSdgStats(sdgResponse.data || []);
      setSdgDistribution(sdgDistResponse.data || []);
      setSdgImpactTimeline(sdgTimelineResponse.data || []);
      setTopChallenges(challengesResponse.data || []);
      setRecentCompletions(completionsResponse.data || []);
      setCostEffectiveness(costEffResponse.data || []);
    } catch (err) {
      console.error('Error fetching analytics:', err);
      setError(err.message || 'Failed to load analytics data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="container mx-auto px-4 py-6 max-w-7xl">
          <div className="h-9 w-64 bg-gray-200 rounded animate-skeleton mb-2" />
          <div className="h-4 w-96 bg-gray-200 rounded animate-skeleton mb-6" />
          {/* Tab bar placeholder */}
          <div className="bg-white rounded-lg shadow-md p-4 mb-6 flex space-x-4">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className="flex-1 h-5 bg-gray-200 rounded animate-skeleton"
                style={{ animationDelay: `${i * 60}ms` }}
              />
            ))}
          </div>
          {/* Stat cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
            {[0, 1, 2, 3].map((i) => (
              <SkeletonStatCard key={i} />
            ))}
          </div>
          {/* Chart placeholders */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="h-5 w-40 bg-gray-200 rounded animate-skeleton mb-4" />
              <div className="h-48 bg-gray-100 rounded animate-skeleton" />
            </div>
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="h-5 w-40 bg-gray-200 rounded animate-skeleton mb-4" />
              <div className="h-48 bg-gray-100 rounded animate-skeleton" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white rounded-lg shadow-md p-8 max-w-lg">
          <div className="text-center">
            <div className="text-red-600 text-6xl mb-4">⚠️</div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Error Loading Analytics</h2>
            <p className="text-gray-600 mb-6">{error}</p>
            <button
              onClick={fetchAnalyticsData}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-6 max-w-7xl">
        {/* Page Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Analytics Dashboard</h1>
          <p className="text-gray-600">Comprehensive platform statistics and insights</p>
        </div>

        {/* Tab navigation */}
        <div className="bg-white rounded-lg shadow-md mb-6">
          <div className="flex border-b border-gray-200 overflow-x-auto">
            {[
              'overview',
              'leaderboard',
              'sdgs',
              'challenges',
              'engagement',
              'performance',
              'community',
              'geographic',
            ].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-6 py-4 text-center font-medium transition-colors whitespace-nowrap ${
                  activeTab === tab
                    ? 'text-blue-600 border-b-2 border-blue-600'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Tab content — each tab chunk is downloaded on first visit */}
        <Suspense fallback={<TabFallback />}>
          {activeTab === 'overview' && (
            <OverviewTab
              dashboardSummary={dashboardSummary}
              recentCompletions={recentCompletions}
            />
          )}
          {activeTab === 'leaderboard' && <LeaderboardTab leaderboard={leaderboard} />}
          {activeTab === 'sdgs' && (
            <SDGsTab
              sdgStats={sdgStats}
              sdgDistribution={sdgDistribution}
              sdgImpactTimeline={sdgImpactTimeline}
            />
          )}
          {activeTab === 'challenges' && (
            <ChallengesTab topChallenges={topChallenges} costEffectiveness={costEffectiveness} />
          )}
          {activeTab === 'engagement' && <EngagementTab />}
          {activeTab === 'performance' && <PerformanceTab />}
          {activeTab === 'community' && <CommunityTab />}
          {activeTab === 'geographic' && <GeographicTab />}
        </Suspense>
      </div>
    </div>
  );
};

export default Analytics;
