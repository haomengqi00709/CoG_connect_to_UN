import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useSDGs } from '../../context/SDGContext';
import { feedAPI } from '../../services/api';
import PostCreate from '../../components/social/PostCreate';
import PostCard from '../../components/social/PostCard';
import { SkeletonPostCard } from '../../components/common/SkeletonCard';

/**
 * Feed Page
 * Social feed with personalized and public posts.
 * - SDGs come from SDGContext (no duplicate fetch).
 * - Initial load shows skeleton cards instead of a full-page spinner.
 * - Pagination via IntersectionObserver infinite scroll.
 * Author: Nishitha Thatha Anil
 */
const Feed = () => {
  const { user, isAuthenticated } = useAuth();
  const { sdgs } = useSDGs();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('for-you');
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(null);
  const [filterSDG, setFilterSDG] = useState('');
  const [sortBy, setSortBy] = useState('recent');
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  // Sentinel ref for infinite scroll
  const sentinelRef = useRef(null);

  // Reset and reload when tab/filter/sort changes
  useEffect(() => {
    setPage(1);
    setHasMore(true);
    fetchPosts(true, 1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, filterSDG, sortBy]);

  const fetchPosts = async (reset = false, pageOverride) => {
    const currentPage = pageOverride !== undefined ? pageOverride : page;
    const isFirstPage = reset || currentPage === 1;

    if (isFirstPage) setLoading(true);
    else setLoadingMore(true);
    setError(null);

    try {
      const params = {
        limit: 20,
        offset: isFirstPage ? 0 : (currentPage - 1) * 20,
        sort: sortBy === 'recent' ? 'created_at' : 'like_count',
        order: 'desc',
      };
      if (filterSDG) params.sdgId = filterSDG;

      const response =
        activeTab === 'for-you' && isAuthenticated && user
          ? await feedAPI.getUserFeed(user.id, params)
          : await feedAPI.getPublicFeed(params);

      if (response.success) {
        const newPosts = response.data || [];
        setPosts((prev) => (isFirstPage ? newPosts : [...prev, ...newPosts]));
        setHasMore(newPosts.length === 20);
      }
    } catch (err) {
      console.error('Error fetching posts:', err);
      setError('Failed to load posts. Please try again.');
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  // IntersectionObserver — fires loadMore when sentinel enters viewport
  const loadMore = useCallback(() => {
    if (loadingMore || !hasMore) return;
    const nextPage = page + 1;
    setPage(nextPage);
    fetchPosts(false, nextPage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, loadingMore, hasMore]);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) loadMore();
      },
      { rootMargin: '200px' },
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [loadMore]);

  const handlePostCreated = (newPost) => setPosts((prev) => [newPost, ...prev]);
  const handlePostDeleted = (postId) => setPosts((prev) => prev.filter((p) => p.id !== postId));
  const handlePostUpdated = (updated) =>
    setPosts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-6 max-w-4xl">
        {/* Page Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Feed</h1>
          <p className="text-gray-600">Connect with the community and share your impact</p>
        </div>

        {/* Tabs + Filters */}
        <div className="bg-white rounded-lg shadow-md mb-6">
          <div role="tablist" aria-label="Feed type" className="flex border-b border-gray-200">
            {['for-you', 'public'].map((tab) => (
              <button
                key={tab}
                role="tab"
                aria-selected={activeTab === tab}
                aria-controls={`tabpanel-${tab}`}
                id={`tab-${tab}`}
                onClick={() => setActiveTab(tab)}
                className={`flex-1 px-6 py-4 text-center text-sm font-medium transition-colors ${
                  activeTab === tab
                    ? 'text-blue-600 border-b-2 border-blue-600'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {tab === 'for-you' ? 'For You' : 'Public'}
                <span className="ml-2 text-xs text-gray-400">
                  {tab === 'for-you'
                    ? isAuthenticated
                      ? '(Personalized)'
                      : '(Sign in)'
                    : '(All Posts)'}
                </span>
              </button>
            ))}
          </div>

          <div className="p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-t border-gray-100">
            <div className="flex items-center gap-2">
              <label
                htmlFor="feed-filter-sdg"
                className="text-sm font-medium text-gray-700 whitespace-nowrap"
              >
                SDG:
              </label>
              <select
                id="feed-filter-sdg"
                value={filterSDG}
                onChange={(e) => setFilterSDG(e.target.value)}
                className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">All</option>
                {sdgs.map((sdg) => (
                  <option key={sdg.id} value={sdg.id}>
                    SDG {sdg.id}: {sdg.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-center gap-2">
              <label
                htmlFor="feed-sort"
                className="text-sm font-medium text-gray-700 whitespace-nowrap"
              >
                Sort:
              </label>
              <select
                id="feed-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="recent">Most Recent</option>
                <option value="popular">Most Popular</option>
              </select>
            </div>
          </div>
        </div>

        {/* Post Create */}
        <PostCreate onPostCreated={handlePostCreated} />

        {/* Posts Feed */}
        <div role="tabpanel" id={`tabpanel-${activeTab}`} aria-labelledby={`tab-${activeTab}`}>
          {loading ? (
            // Skeleton screens — show page structure immediately
            <div className="space-y-6 mt-6">
              {[0, 1, 2].map((i) => (
                <SkeletonPostCard key={i} />
              ))}
            </div>
          ) : error ? (
            <div className="bg-white rounded-lg shadow-md p-8 text-center">
              <p className="text-red-600 mb-4">{error}</p>
              <button
                onClick={() => fetchPosts(true, 1)}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Try Again
              </button>
            </div>
          ) : posts.length === 0 ? (
            <div className="bg-white rounded-lg shadow-md p-8 text-center">
              <div className="text-5xl mb-4">📝</div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No posts yet</h3>
              {activeTab === 'for-you' ? (
                <>
                  <p className="text-gray-600 mb-6">
                    Follow people to see their posts here, or browse what the whole community is
                    sharing.
                  </p>
                  <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                    <button
                      onClick={() => navigate('/users')}
                      className="px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
                    >
                      Find People to Follow
                    </button>
                    <button
                      onClick={() => setActiveTab('public')}
                      className="px-6 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium"
                    >
                      View Public Feed
                    </button>
                  </div>
                </>
              ) : (
                <p className="text-gray-600">Be the first to share something with the community!</p>
              )}
            </div>
          ) : (
            <div className="space-y-6 mt-6">
              {posts.map((post) => (
                <PostCard
                  key={post.id}
                  post={post}
                  onDelete={handlePostDeleted}
                  onUpdate={handlePostUpdated}
                />
              ))}

              {/* Infinite scroll sentinel */}
              <div ref={sentinelRef} className="h-4" aria-hidden="true" />

              {/* Loading more indicator */}
              {loadingMore && (
                <div className="space-y-6">
                  {[0, 1].map((i) => (
                    <SkeletonPostCard key={i} />
                  ))}
                </div>
              )}

              {/* End of feed */}
              {!hasMore && !loadingMore && (
                <p className="text-center py-6 text-sm text-gray-400">
                  You've reached the end of the feed
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Feed;
