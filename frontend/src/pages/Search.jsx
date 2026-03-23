import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { userAPI, challengeAPI, postAPI } from '../services/api';
import UserAvatar from '../components/social/UserAvatar';
import FollowButton from '../components/social/FollowButton';

/**
 * Search Page
 * Universal search across users, challenges, and posts
 * Author: Nishitha Thatha Anil
 */
const Search = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState('all');
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [users, setUsers] = useState([]);
  const [challenges, setChallenges] = useState([]);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [hasSearched, setHasSearched] = useState(false);

  // AbortController ref — cancel previous in-flight search when a new one starts
  const abortRef = useRef(null);
  // Debounce timer ref
  const debounceRef = useRef(null);

  // Run search on mount if URL has ?q=
  useEffect(() => {
    const urlQuery = searchParams.get('q');
    if (urlQuery) {
      setQuery(urlQuery);
      performSearch(urlQuery);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Live debounced search as the user types
  useEffect(() => {
    if (!query.trim()) return;
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setSearchParams({ q: query.trim() }, { replace: true });
      performSearch(query.trim());
    }, 400);
    return () => clearTimeout(debounceRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  /**
   * Perform search across all content types.
   * Cancels any previous in-flight request.
   */
  const performSearch = async (searchQuery) => {
    if (!searchQuery.trim()) return;

    // Cancel previous request
    if (abortRef.current) {
      abortRef.current.abort();
    }
    abortRef.current = new AbortController();
    const { signal } = abortRef.current;

    try {
      setLoading(true);
      setError(null);
      setHasSearched(true);

      const [usersResponse, challengesResponse, postsResponse] = await Promise.all([
        userAPI.getAll({ search: searchQuery, limit: 20 }),
        challengeAPI.getAll({ search: searchQuery, limit: 20 }),
        postAPI.getAll({ search: searchQuery, limit: 20 }),
      ]);

      // Ignore if this request was aborted (new search started)
      if (signal.aborted) return;

      if (usersResponse.success) setUsers(usersResponse.data || []);
      if (challengesResponse.success) setChallenges(challengesResponse.data || []);
      if (postsResponse.success) setPosts(postsResponse.data || []);
    } catch (err) {
      if (err.name === 'AbortError') return;
      console.error('Search error:', err);
      setError('Search failed. Please try again.');
    } finally {
      if (!signal.aborted) setLoading(false);
    }
  };

  /**
   * Handle search form submission (explicit submit / Enter key)
   */
  const handleSearch = (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    clearTimeout(debounceRef.current);
    setSearchParams({ q: query.trim() }, { replace: true });
    performSearch(query.trim());
  };

  const getTotalResults = () => users.length + challenges.length + posts.length;

  /**
   * Render user result
   */
  const renderUserResult = (user) => (
    <div
      key={user.id}
      className="flex items-center justify-between p-4 hover:bg-gray-50 border-b border-gray-200 last:border-b-0"
    >
      <button
        className="flex items-center space-x-3 flex-1 text-left"
        onClick={() => navigate(`/profile/${user.id}`)}
      >
        <UserAvatar user={user} size="md" />
        <div>
          <p className="font-semibold text-gray-900 hover:text-blue-600">
            {user.name || user.username}
          </p>
          <p className="text-sm text-gray-600">@{user.username}</p>
          {user.bio && <p className="text-sm text-gray-500 mt-1 line-clamp-1">{user.bio}</p>}
        </div>
      </button>
      <FollowButton targetUserId={user.id} initialFollowing={user.isFollowing || false} />
    </div>
  );

  /**
   * Render challenge result
   */
  const renderChallengeResult = (challenge) => (
    <button
      key={challenge.challengeId}
      className="w-full text-left p-4 hover:bg-gray-50 border-b border-gray-200 last:border-b-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
      onClick={() => navigate(`/challenge/${challenge.challengeId}`)}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <h3 className="font-semibold text-gray-900 hover:text-blue-600 mb-1">
            {challenge.title}
          </h3>
          {challenge.description && (
            <p className="text-sm text-gray-600 line-clamp-2 mb-2">{challenge.description}</p>
          )}
          <div className="flex items-center space-x-3 text-xs text-gray-500">
            {challenge.sdgId && (
              <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-full font-medium">
                SDG {challenge.sdgId}
              </span>
            )}
            {challenge.difficulty && (
              <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded-full">
                {challenge.difficulty}
              </span>
            )}
            <span>{challenge.points} points</span>
          </div>
        </div>
      </div>
    </button>
  );

  /**
   * Render post result
   */
  const renderPostResult = (post) => (
    <div key={post.id} className="p-4 hover:bg-gray-50 border-b border-gray-200 last:border-b-0">
      <div className="flex items-start space-x-3">
        <UserAvatar
          user={{ id: post.userId, name: post.username, avatarUrl: post.avatarUrl }}
          size="sm"
        />
        <div className="flex-1">
          <div className="flex items-center space-x-2 mb-1">
            <button
              className="font-semibold text-sm text-gray-900 hover:text-blue-600"
              onClick={() => navigate(`/profile/${post.userId}`)}
            >
              {post.username || 'User'}
            </button>
            <span className="text-xs text-gray-500">
              {new Date(post.createdAt).toLocaleDateString()}
            </span>
          </div>
          {post.caption && (
            <p className="text-sm text-gray-700 line-clamp-2 mb-2">{post.caption}</p>
          )}
          {post.primarySdgId && (
            <span className="inline-block px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">
              SDG {post.primarySdgId}
            </span>
          )}
        </div>
      </div>
    </div>
  );

  const TABS = [
    { id: 'all', label: `All (${getTotalResults()})` },
    { id: 'users', label: `Users (${users.length})` },
    { id: 'challenges', label: `Challenges (${challenges.length})` },
    { id: 'posts', label: `Posts (${posts.length})` },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-6 max-w-5xl">
        {/* Page Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Search</h1>
          <p className="text-gray-600">Find users, challenges, and posts</p>
        </div>

        {/* Search Bar */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <form onSubmit={handleSearch} role="search">
            <div className="relative">
              <label htmlFor="global-search" className="sr-only">
                Search
              </label>
              <input
                id="global-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search for users, challenges, or posts..."
                aria-describedby="search-hint"
                className="w-full pl-12 pr-28 py-4 border border-gray-300 rounded-lg text-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <svg
                aria-hidden="true"
                className="absolute left-4 top-5 w-6 h-6 text-gray-400"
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
              {query && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => {
                    setQuery('');
                    setUsers([]);
                    setChallenges([]);
                    setPosts([]);
                    setHasSearched(false);
                  }}
                  className="absolute right-24 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-gray-600"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              )}
              <button
                type="submit"
                className="absolute right-2 top-2 px-6 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
              >
                Search
              </button>
            </div>
            <p id="search-hint" className="text-xs text-gray-400 mt-2">
              Results update as you type
            </p>
          </form>
        </div>

        {/* Error */}
        {error && (
          <div className="bg-white rounded-lg shadow-md p-6 mb-6 border border-red-200 bg-red-50">
            <p className="text-red-600">{error}</p>
          </div>
        )}

        {/* Results */}
        {loading ? (
          <div className="bg-white rounded-lg shadow-md p-8 text-center">
            <div className="w-8 h-8 border-4 border-gray-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-3" />
            <p className="text-sm text-gray-500">Searching…</p>
          </div>
        ) : hasSearched ? (
          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            {/* Tabs */}
            <div
              role="tablist"
              aria-label="Search result type"
              className="flex border-b border-gray-200"
            >
              {TABS.map((tab) => (
                <button
                  key={tab.id}
                  role="tab"
                  id={`search-tab-${tab.id}`}
                  aria-selected={activeTab === tab.id}
                  aria-controls={`search-panel-${tab.id}`}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex-1 px-4 py-4 text-center text-sm font-medium transition-colors ${
                    activeTab === tab.id
                      ? 'text-blue-600 border-b-2 border-blue-600'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Results Content */}
            <div
              role="tabpanel"
              id={`search-panel-${activeTab}`}
              aria-labelledby={`search-tab-${activeTab}`}
              className="divide-y divide-gray-200"
            >
              {activeTab === 'all' && (
                <>
                  {getTotalResults() === 0 ? (
                    <div className="p-8 text-center text-gray-500">
                      No results found for "{query}"
                    </div>
                  ) : (
                    <>
                      {users.length > 0 && (
                        <div>
                          <div className="px-4 py-3 bg-gray-50">
                            <h2 className="font-semibold text-gray-900">Users</h2>
                          </div>
                          {users.slice(0, 3).map(renderUserResult)}
                          {users.length > 3 && (
                            <button
                              className="w-full px-4 py-3 text-sm text-blue-600 hover:bg-gray-50 text-center"
                              onClick={() => setActiveTab('users')}
                            >
                              View all {users.length} users →
                            </button>
                          )}
                        </div>
                      )}
                      {challenges.length > 0 && (
                        <div>
                          <div className="px-4 py-3 bg-gray-50">
                            <h2 className="font-semibold text-gray-900">Challenges</h2>
                          </div>
                          {challenges.slice(0, 3).map(renderChallengeResult)}
                          {challenges.length > 3 && (
                            <button
                              className="w-full px-4 py-3 text-sm text-blue-600 hover:bg-gray-50 text-center"
                              onClick={() => setActiveTab('challenges')}
                            >
                              View all {challenges.length} challenges →
                            </button>
                          )}
                        </div>
                      )}
                      {posts.length > 0 && (
                        <div>
                          <div className="px-4 py-3 bg-gray-50">
                            <h2 className="font-semibold text-gray-900">Posts</h2>
                          </div>
                          {posts.slice(0, 3).map(renderPostResult)}
                          {posts.length > 3 && (
                            <button
                              className="w-full px-4 py-3 text-sm text-blue-600 hover:bg-gray-50 text-center"
                              onClick={() => setActiveTab('posts')}
                            >
                              View all {posts.length} posts →
                            </button>
                          )}
                        </div>
                      )}
                    </>
                  )}
                </>
              )}

              {activeTab === 'users' && (
                <>
                  {users.length === 0 ? (
                    <div className="p-8 text-center text-gray-500">
                      No users found for "{query}"
                    </div>
                  ) : (
                    users.map(renderUserResult)
                  )}
                </>
              )}

              {activeTab === 'challenges' && (
                <>
                  {challenges.length === 0 ? (
                    <div className="p-8 text-center text-gray-500">
                      No challenges found for "{query}"
                    </div>
                  ) : (
                    challenges.map(renderChallengeResult)
                  )}
                </>
              )}

              {activeTab === 'posts' && (
                <>
                  {posts.length === 0 ? (
                    <div className="p-8 text-center text-gray-500">
                      No posts found for "{query}"
                    </div>
                  ) : (
                    posts.map(renderPostResult)
                  )}
                </>
              )}
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-md p-12 text-center">
            <div className="text-6xl mb-4" aria-hidden="true">
              🔍
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Search for anything</h3>
            <p className="text-gray-600">
              Find users, challenges, or posts by entering a search term above
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Search;
