import React, { useState, useEffect } from 'react';
import { sdgAPI, analyticsAPI } from '../../services/api';

/**
 * SDGDetailView Component
 * Shows detailed drill-down data for selected SDG below the carousel
 * Author: Nishitha Thatha Anil
 */
const SDGDetailView = ({ sdg }) => {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);

  useEffect(() => {
    if (sdg) {
      fetchDetailData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sdg?.id]);

  const fetchDetailData = async () => {
    setLoading(true);
    try {
      const [challengesResponse, statsResponse, contributorsResponse] = await Promise.all([
        sdgAPI.getChallenges(sdg.id),
        analyticsAPI.getSDGStats(sdg.id),
        analyticsAPI.getTopContributorsBySDG({ sdg_id: sdg.id, limit: 10 }),
      ]);

      const challenges = challengesResponse.data || [];
      const rawContributors = contributorsResponse.data || [];

      // Deduplicate contributors
      const contributorMap = {};
      rawContributors.forEach((contributor) => {
        const userId = contributor.userId || contributor.id;
        if (!contributorMap[userId]) {
          contributorMap[userId] = {
            userId: userId,
            name: contributor.name,
            username: contributor.username,
            totalCompletions: 0,
          };
        }
        contributorMap[userId].totalCompletions +=
          contributor.totalCompletions || contributor.challengesCompleted || 1;
      });

      const contributors = Object.values(contributorMap)
        .sort((a, b) => b.totalCompletions - a.totalCompletions)
        .slice(0, 5);

      // Validation
      const totalFromContributors = contributors.reduce((sum, c) => sum + c.totalCompletions, 0);
      const hasDataIssue = totalFromContributors > sdg.totalCompletions;

      setData({
        challenges,
        stats: statsResponse.data || {},
        contributors: hasDataIssue ? [] : contributors,
        hasDataIssue: hasDataIssue && sdg.totalCompletions > 0,
      });
    } catch (error) {
      console.error('Error fetching SDG details:', error);
      setData({ challenges: [], stats: {}, contributors: [], hasDataIssue: false });
    } finally {
      setLoading(false);
    }
  };

  if (!sdg) {
    return (
      <div className="text-center py-16 bg-gray-50 rounded-lg">
        <div className="text-gray-400 text-6xl mb-4">🎯</div>
        <p className="text-gray-600 text-lg">Select an SDG card above to view details</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-md p-12">
        <div className="flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <p className="ml-4 text-gray-600">Loading SDG details...</p>
        </div>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden">
      {/* Header */}
      <div
        className="p-6 text-white"
        style={{
          backgroundColor: sdg.color || '#3B82F6',
          backgroundImage: `linear-gradient(135deg, ${sdg.color || '#3B82F6'} 0%, ${adjustColor(sdg.color || '#3B82F6', -30)} 100%)`,
        }}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <div className="text-8xl font-bold opacity-30 mr-6 leading-none">{sdg.sdgNumber}</div>
            <div>
              <h2 className="text-3xl font-bold mb-2">{sdg.name}</h2>
              <p className="text-white/80 text-sm max-w-2xl">{sdg.description}</p>
            </div>
          </div>
          <div className="text-right">
            <div className="text-4xl font-bold">{sdg.totalCompletions || 0}</div>
            <div className="text-white/80 text-sm">Total Completions</div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-8 space-y-8">
        {/* Challenges Section */}
        <div>
          <div className="flex items-center mb-4">
            <span className="text-2xl mr-3">🎯</span>
            <h3 className="text-2xl font-bold text-gray-900">
              Challenges ({data.challenges.length})
            </h3>
          </div>

          {data.challenges.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {data.challenges.map((challenge, idx) => (
                <div
                  key={challenge.id || idx}
                  className="bg-gradient-to-br from-gray-50 to-white p-5 rounded-lg border-2 border-gray-200 hover:border-blue-300 hover:shadow-md transition-all"
                >
                  <div className="flex justify-between items-start mb-3">
                    <h4 className="text-lg font-semibold text-gray-900 flex-1 pr-4">
                      {challenge.title}
                    </h4>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold ${
                        challenge.difficulty === 'VERY_EASY'
                          ? 'bg-green-100 text-green-700'
                          : challenge.difficulty === 'EASY'
                            ? 'bg-blue-100 text-blue-700'
                            : challenge.difficulty === 'MEDIUM'
                              ? 'bg-yellow-100 text-yellow-700'
                              : challenge.difficulty === 'HARD'
                                ? 'bg-orange-100 text-orange-700'
                                : 'bg-red-100 text-red-700'
                      }`}
                    >
                      {challenge.difficulty?.replace('_', ' ')}
                    </span>
                  </div>

                  <div className="flex items-center gap-4 text-sm">
                    <div className="flex items-center text-blue-600">
                      <span className="font-bold text-lg">{challenge.points}</span>
                      <span className="ml-1 text-gray-600">points</span>
                    </div>
                    {challenge.completionCount !== undefined && (
                      <div className="flex items-center text-green-600">
                        <span className="font-bold text-lg">{challenge.completionCount}</span>
                        <span className="ml-1 text-gray-600">completions</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-gray-50 rounded-lg p-8 text-center">
              <p className="text-gray-500">No challenges available for this SDG</p>
            </div>
          )}
        </div>

        {/* Contributors Section */}
        {sdg.totalCompletions > 0 && (
          <div>
            <div className="flex items-center mb-4">
              <span className="text-2xl mr-3">👥</span>
              <h3 className="text-2xl font-bold text-gray-900">Top Contributors</h3>
            </div>

            {data.hasDataIssue ? (
              <div className="bg-orange-50 border-l-4 border-orange-400 p-4 rounded">
                <div className="flex items-start">
                  <svg
                    className="w-6 h-6 text-orange-500 mr-3 flex-shrink-0"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                      clipRule="evenodd"
                    />
                  </svg>
                  <div>
                    <p className="text-sm font-semibold text-orange-800">
                      Contributor Data Unavailable
                    </p>
                    <p className="text-xs text-orange-700 mt-1">
                      There's an issue with the backend API. Please refresh or try again later.
                    </p>
                  </div>
                </div>
              </div>
            ) : data.contributors.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {data.contributors.map((contributor, idx) => (
                  <div
                    key={contributor.userId || idx}
                    className="bg-gradient-to-br from-blue-50 to-white p-4 rounded-lg border-2 border-blue-100 hover:border-blue-300 hover:shadow-md transition-all"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center flex-1">
                        <div
                          className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg mr-3 flex-shrink-0"
                          style={{ backgroundColor: sdg.color || '#3B82F6' }}
                        >
                          #{idx + 1}
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-gray-900 truncate">
                            {contributor.name || contributor.username}
                          </p>
                          <p className="text-sm text-gray-500">@{contributor.username}</p>
                        </div>
                      </div>
                      <div className="text-right ml-3">
                        <div className="text-2xl font-bold text-blue-600">
                          {contributor.totalCompletions || contributor.challengesCompleted || 0}
                        </div>
                        <div className="text-xs text-gray-500">
                          {(contributor.totalCompletions ||
                            contributor.challengesCompleted ||
                            0) === 1
                            ? 'challenge'
                            : 'challenges'}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded">
                <p className="text-sm text-yellow-800">
                  <span className="font-semibold">No contributors yet</span> - Be the first to
                  complete a challenge for this SDG!
                </p>
              </div>
            )}
          </div>
        )}

        {/* Statistics Section */}
        {data.stats && Object.keys(data.stats).length > 0 && (
          <div>
            <div className="flex items-center mb-4">
              <span className="text-2xl mr-3">📊</span>
              <h3 className="text-2xl font-bold text-gray-900">Detailed Statistics</h3>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {data.stats.uniqueUsers && (
                <div className="bg-gradient-to-br from-purple-50 to-white p-4 rounded-lg border-2 border-purple-100">
                  <div className="text-sm text-purple-600 font-medium mb-1">Unique Users</div>
                  <div className="text-3xl font-bold text-purple-700">{data.stats.uniqueUsers}</div>
                </div>
              )}
              {data.stats.avg_impact && (
                <div className="bg-gradient-to-br from-green-50 to-white p-4 rounded-lg border-2 border-green-100">
                  <div className="text-sm text-green-600 font-medium mb-1">Avg Impact</div>
                  <div className="text-3xl font-bold text-green-700">
                    {parseFloat(data.stats.avg_impact).toFixed(1)}
                  </div>
                </div>
              )}
              {data.stats.completion_rate && (
                <div className="bg-gradient-to-br from-blue-50 to-white p-4 rounded-lg border-2 border-blue-100">
                  <div className="text-sm text-blue-600 font-medium mb-1">Completion Rate</div>
                  <div className="text-3xl font-bold text-blue-700">
                    {parseFloat(data.stats.completion_rate).toFixed(1)}%
                  </div>
                </div>
              )}
              {data.stats.avg_challenges_per_user && (
                <div className="bg-gradient-to-br from-orange-50 to-white p-4 rounded-lg border-2 border-orange-100">
                  <div className="text-sm text-orange-600 font-medium mb-1">Avg per User</div>
                  <div className="text-3xl font-bold text-orange-700">
                    {parseFloat(data.stats.avg_challenges_per_user).toFixed(1)}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// Helper function to darken color
const adjustColor = (color, amount) => {
  const clamp = (num) => Math.min(Math.max(num, 0), 255);
  const hex = color.replace('#', '');
  const r = parseInt(hex.substr(0, 2), 16);
  const g = parseInt(hex.substr(2, 2), 16);
  const b = parseInt(hex.substr(4, 2), 16);
  const newR = clamp(r + amount);
  const newG = clamp(g + amount);
  const newB = clamp(b + amount);
  return `#${((1 << 24) + (newR << 16) + (newG << 8) + newB).toString(16).slice(1)}`;
};

export default SDGDetailView;
