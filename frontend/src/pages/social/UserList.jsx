import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { userAPI } from '../../services/api';
import UserAvatar from '../../components/social/UserAvatar';
import FollowButton from '../../components/social/FollowButton';
import SkeletonCard from '../../components/common/SkeletonCard';
import { USER_TYPES, USER_TYPE_LIST } from '../../config/userTypes';

/**
 * UserList Page
 * Search and browse users
 * Author: Nishitha Thatha Anil
 */
const UserList = () => {
  const navigate = useNavigate();
  const { user: currentUser, isAuthenticated } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('ALL');
  const [sortBy, setSortBy] = useState('points');
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  // Fetch users on mount and when filters change
  useEffect(() => {
    setPage(1);
    fetchUsers(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchQuery, filterType, sortBy]);

  /**
   * Fetch users with filters
   */
  const fetchUsers = async (reset = false) => {
    try {
      setLoading(true);
      setError(null);

      const params = {
        limit: 20,
        offset: reset ? 0 : (page - 1) * 20,
        sort: sortBy,
        order: 'desc',
      };

      if (searchQuery.trim()) {
        params.search = searchQuery.trim();
      }

      if (filterType !== 'ALL') {
        params.userType = filterType;
      }

      const response = await userAPI.getAll(params);

      if (response.success) {
        const newUsers = response.data || [];

        if (reset) {
          setUsers(newUsers);
        } else {
          setUsers([...users, ...newUsers]);
        }

        setHasMore(newUsers.length === 20);
      }
    } catch (err) {
      console.error('Error fetching users:', err);
      setError('Failed to load users. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Load more users
   */
  const loadMore = () => {
    setPage(page + 1);
    fetchUsers();
  };

  /**
   * Handle search input change
   */
  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
  };

  /**
   * Handle follow change
   */
  const handleFollowChange = (userId, newFollowStatus) => {
    // Update local state to reflect follow status
    setUsers(users.map((u) => (u.id === userId ? { ...u, isFollowing: newFollowStatus } : u)));
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-6 max-w-6xl">
        {/* Page Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Community Members</h1>
          <p className="text-gray-600">Connect with others making an impact</p>
        </div>

        {/* Search and Filters */}
        <div className="bg-white rounded-lg shadow-md p-4 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Search Input */}
            <div className="md:col-span-2">
              <div className="relative">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={handleSearchChange}
                  placeholder="Search by name or username..."
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <svg
                  className="absolute left-3 top-3.5 w-5 h-5 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
              </div>
            </div>

            {/* Filter by Type */}
            <div>
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="ALL">All Users</option>
                {USER_TYPE_LIST.map((t) => (
                  <option key={t} value={t}>
                    {USER_TYPES[t].label}s
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Sort Options */}
          <div className="mt-4 flex items-center space-x-4">
            <span className="text-sm font-medium text-gray-700">Sort by:</span>
            <button
              onClick={() => setSortBy('points')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                sortBy === 'points'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              SDG Points
            </button>
            <button
              onClick={() => setSortBy('created_at')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                sortBy === 'created_at'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Newest
            </button>
          </div>
        </div>

        {/* User List */}
        {loading && page === 1 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <SkeletonCard
                key={i}
                lines={2}
                height="h-10"
                style={{ animationDelay: `${i * 60}ms` }}
              />
            ))}
          </div>
        ) : error ? (
          <div className="bg-white rounded-lg shadow-md p-8 text-center">
            <p className="text-red-600 mb-4">{error}</p>
            <button
              onClick={() => fetchUsers(true)}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Try Again
            </button>
          </div>
        ) : users.length === 0 ? (
          <div className="bg-white rounded-lg shadow-md p-8 text-center">
            <div className="text-6xl mb-4">👥</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No users found</h3>
            <p className="text-gray-600">
              {searchQuery
                ? 'Try adjusting your search query'
                : 'No users match your current filters'}
            </p>
          </div>
        ) : (
          <>
            {/* User Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
              {users.map((user) => {
                const isCurrentUser = currentUser?.id === user.id;

                return (
                  <div
                    key={user.id}
                    className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow"
                  >
                    {/* User Header */}
                    <div className="flex items-center justify-between mb-4">
                      <div
                        className="flex items-center space-x-3 cursor-pointer"
                        onClick={() => navigate(`/profile/${user.id}`)}
                      >
                        <UserAvatar user={user} size="lg" />
                        <div>
                          <h3 className="font-semibold text-gray-900 hover:text-blue-600">
                            {user.name || user.username}
                          </h3>
                          <p className="text-sm text-gray-600">@{user.username}</p>
                        </div>
                      </div>
                    </div>

                    {/* User Type Badge */}
                    {user.userType && user.userType !== 'USER' && (
                      <div className="mb-3">
                        <span
                          className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${USER_TYPES[user.userType]?.badge ?? 'bg-gray-100 text-gray-600'}`}
                        >
                          {USER_TYPES[user.userType]?.label ?? user.userType}
                        </span>
                      </div>
                    )}

                    {/* User Bio */}
                    {user.bio && (
                      <p className="text-sm text-gray-700 mb-4 line-clamp-2">{user.bio}</p>
                    )}

                    {/* User Stats */}
                    <div className="grid grid-cols-3 gap-2 mb-4 text-center">
                      <div>
                        <div className="text-lg font-bold text-gray-900">{user.sdgPoints || 0}</div>
                        <div className="text-xs text-gray-600">Points</div>
                      </div>
                      <div>
                        <div className="text-lg font-bold text-gray-900">
                          {user.followers_count || 0}
                        </div>
                        <div className="text-xs text-gray-600">Followers</div>
                      </div>
                      <div>
                        <div className="text-lg font-bold text-gray-900">
                          {user.following_count || 0}
                        </div>
                        <div className="text-xs text-gray-600">Following</div>
                      </div>
                    </div>

                    {/* Follow Button */}
                    {!isCurrentUser && isAuthenticated && (
                      <div className="flex justify-center">
                        <FollowButton
                          targetUserId={user.id}
                          initialFollowing={user.isFollowing || false}
                          onFollowChange={(status) => handleFollowChange(user.id, status)}
                        />
                      </div>
                    )}

                    {/* View Profile Button */}
                    {isCurrentUser && (
                      <div className="flex justify-center">
                        <button
                          onClick={() => navigate(`/profile/${user.id}`)}
                          className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg font-medium hover:bg-gray-300 transition-colors"
                        >
                          View Profile
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Load More Button */}
            {hasMore && (
              <div className="text-center">
                <button
                  onClick={loadMore}
                  disabled={loading}
                  className="px-8 py-3 bg-white text-blue-600 border-2 border-blue-600 rounded-lg font-medium hover:bg-blue-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {loading ? 'Loading...' : 'Load More Users'}
                </button>
              </div>
            )}

            {/* End of List */}
            {!hasMore && users.length > 0 && (
              <div className="text-center py-6 text-gray-500 text-sm">You've seen all users</div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default UserList;
