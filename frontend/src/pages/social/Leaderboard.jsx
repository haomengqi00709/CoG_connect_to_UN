import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useSDGs } from '../../context/SDGContext';
import { userAPI } from '../../services/api';
import UserAvatar from '../../components/social/UserAvatar';

/**
 * Leaderboard Page
 * Display top contributors by SDG points
 * Author: Nishitha Thatha Anil
 */
const Leaderboard = () => {
  const navigate = useNavigate();
  const { user: currentUser } = useAuth();
  const { sdgs } = useSDGs();
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filterSDG, setFilterSDG] = useState('');
  const [timeFilter, setTimeFilter] = useState('all-time');

  const mountedRef = useRef(true);

  // Fetch data on mount and when filters change
  useEffect(() => {
    mountedRef.current = true;
    fetchData();
    return () => {
      mountedRef.current = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterSDG, timeFilter]);

  /**
   * Fetch leaderboard and SDG data
   */
  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch leaderboard
      const params = {
        limit: 100,
        sort: 'sdg_points',
        order: 'desc',
      };

      if (filterSDG) {
        params.sdgId = filterSDG;
      }

      // TODO: Add time filter support once backend supports it
      // For now, we'll use all-time data

      const response = await userAPI.getAll(params);

      if (!mountedRef.current) return;
      if (response.success) {
        setLeaderboard(response.data || []);
      }
    } catch (err) {
      if (!mountedRef.current) return;
      console.error('Error fetching leaderboard:', err);
      setError('Failed to load leaderboard. Please try again.');
    } finally {
      if (mountedRef.current) setLoading(false);
    }
  };

  /**
   * Get medal emoji for top 3
   */
  const getMedal = (rank) => {
    if (rank === 1) return '🥇';
    if (rank === 2) return '🥈';
    if (rank === 3) return '🥉';
    return null;
  };

  /**
   * Find current user's rank
   */
  const getCurrentUserRank = () => {
    if (!currentUser) return null;
    const index = leaderboard.findIndex((u) => u.id === currentUser.id);
    return index !== -1 ? index + 1 : null;
  };

  const currentUserRank = getCurrentUserRank();

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-6 max-w-5xl">
        {/* Page Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Leaderboard</h1>
          <p className="text-gray-600">Top contributors making the biggest impact</p>
        </div>

        {/* Current User Rank Card */}
        {currentUser && currentUserRank && (
          <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-lg shadow-md p-6 mb-6 text-white">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <UserAvatar user={currentUser} size="lg" />
                <div>
                  <p className="text-sm opacity-90">Your Rank</p>
                  <p className="text-3xl font-bold">#{currentUserRank}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm opacity-90">SDG Points</p>
                <p className="text-2xl font-bold">{currentUser.sdgPoints || 0}</p>
              </div>
            </div>
          </div>
        )}

        {/* Filters */}
        <div className="bg-white rounded-lg shadow-md p-4 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* SDG Filter */}
            <div>
              <label
                htmlFor="lb-filter-sdg"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Filter by SDG
              </label>
              <select
                id="lb-filter-sdg"
                value={filterSDG}
                onChange={(e) => setFilterSDG(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">All SDGs</option>
                {sdgs.map((sdg) => (
                  <option key={sdg.id} value={sdg.id}>
                    SDG {sdg.sdgNumber}: {sdg.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Time Filter */}
            <div>
              <label
                htmlFor="lb-time-filter"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Time Period
              </label>
              <select
                id="lb-time-filter"
                value={timeFilter}
                onChange={(e) => setTimeFilter(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all-time">All Time</option>
                <option value="this-month">This Month</option>
                <option value="this-week">This Week</option>
              </select>
              {timeFilter !== 'all-time' && (
                <p className="text-xs text-orange-600 mt-1">Time filters coming soon</p>
              )}
            </div>
          </div>
        </div>

        {/* Leaderboard */}
        {loading ? (
          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            <div className="divide-y divide-gray-100">
              {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
                <div
                  key={i}
                  className="flex items-center space-x-4 px-6 py-4"
                  style={{ animationDelay: `${i * 60}ms` }}
                >
                  <div className="w-8 h-4 bg-gray-200 rounded animate-skeleton flex-shrink-0" />
                  <div className="w-10 h-10 rounded-full bg-gray-200 animate-skeleton flex-shrink-0" />
                  <div className="flex-1">
                    <div className="h-3 w-32 bg-gray-200 rounded animate-skeleton mb-1" />
                    <div className="h-2.5 w-20 bg-gray-200 rounded animate-skeleton" />
                  </div>
                  <div className="h-4 w-16 bg-gray-200 rounded animate-skeleton" />
                </div>
              ))}
            </div>
          </div>
        ) : error ? (
          <div className="bg-white rounded-lg shadow-md p-8 text-center">
            <p className="text-red-600 mb-4">{error}</p>
            <button
              onClick={fetchData}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Try Again
            </button>
          </div>
        ) : leaderboard.length === 0 ? (
          <div className="bg-white rounded-lg shadow-md p-8 text-center">
            <div className="text-6xl mb-4">🏆</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No rankings yet</h3>
            <p className="text-gray-600">Complete challenges to appear on the leaderboard!</p>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            {/* Top 3 Podium */}
            {leaderboard.length >= 3 && (
              <div className="bg-gradient-to-r from-yellow-50 to-orange-50 p-6 border-b border-gray-200">
                <h3 className="text-xl font-semibold text-gray-900 mb-6 text-center">
                  Top Contributors
                </h3>
                <div className="grid grid-cols-3 gap-4 max-w-3xl mx-auto">
                  {/* 2nd Place */}
                  <div className="text-center">
                    <div className="inline-block relative">
                      <UserAvatar user={leaderboard[1]} size="xl" />
                      <div className="absolute -top-2 -right-2 text-3xl">🥈</div>
                    </div>
                    <p className="mt-3 font-semibold text-gray-900">
                      {leaderboard[1].name || leaderboard[1].username}
                    </p>
                    <p className="text-sm text-gray-600">{leaderboard[1].sdgPoints || 0} points</p>
                  </div>

                  {/* 1st Place */}
                  <div className="text-center -mt-4">
                    <div className="inline-block relative">
                      <UserAvatar user={leaderboard[0]} size="2xl" />
                      <div className="absolute -top-2 -right-2 text-4xl">🥇</div>
                    </div>
                    <p className="mt-3 font-bold text-gray-900 text-lg">
                      {leaderboard[0].name || leaderboard[0].username}
                    </p>
                    <p className="text-sm text-gray-600">{leaderboard[0].sdgPoints || 0} points</p>
                    <div className="mt-2">
                      <span className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs font-medium">
                        👑 Champion
                      </span>
                    </div>
                  </div>

                  {/* 3rd Place */}
                  <div className="text-center">
                    <div className="inline-block relative">
                      <UserAvatar user={leaderboard[2]} size="xl" />
                      <div className="absolute -top-2 -right-2 text-3xl">🥉</div>
                    </div>
                    <p className="mt-3 font-semibold text-gray-900">
                      {leaderboard[2].name || leaderboard[2].username}
                    </p>
                    <p className="text-sm text-gray-600">{leaderboard[2].sdgPoints || 0} points</p>
                  </div>
                </div>
              </div>
            )}

            {/* Rankings Table */}
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      Rank
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      User
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      SDG Points
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      Challenges
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      SDGs
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {leaderboard.map((user, index) => {
                    const rank = index + 1;
                    const isCurrentUser = currentUser?.id === user.id;
                    const medal = getMedal(rank);

                    return (
                      <tr
                        key={user.id}
                        tabIndex={0}
                        role="button"
                        aria-label={`View profile of ${user.name || user.username}, rank ${rank}`}
                        className={`hover:bg-gray-50 cursor-pointer transition-colors focus:outline-none focus-visible:bg-blue-50 ${
                          isCurrentUser ? 'bg-blue-50' : ''
                        }`}
                        onClick={() => navigate(`/profile/${user.id}`)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            navigate(`/profile/${user.id}`);
                          }
                        }}
                      >
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center space-x-2">
                            {medal && <span className="text-2xl">{medal}</span>}
                            <span className="text-lg font-bold text-gray-900">#{rank}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center space-x-3">
                            <UserAvatar user={user} size="sm" />
                            <div>
                              <p className="font-semibold text-gray-900">
                                {user.name || user.username}
                                {isCurrentUser && (
                                  <span className="ml-2 text-blue-600 text-xs">(You)</span>
                                )}
                              </p>
                              <p className="text-sm text-gray-600">@{user.username}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="text-lg font-bold text-blue-600">
                            {user.sdgPoints || 0}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="text-gray-900">{user.challengesCompleted || 0}</span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="text-gray-900">{user.sdgs_contributed || 0}</span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Footer Note */}
            <div className="p-4 bg-gray-50 border-t border-gray-200 text-center">
              <p className="text-sm text-gray-600">
                Rankings updated in real-time based on SDG points earned from completed challenges
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Leaderboard;
