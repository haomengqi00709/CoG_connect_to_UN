import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { userAPI, postAPI, userChallengeAPI, badgeAPI } from '../../services/api';
import UserAvatar from '../../components/social/UserAvatar';
import FollowButton from '../../components/social/FollowButton';
import PostCard from '../../components/social/PostCard';
import { SkeletonProfile, SkeletonPostCard } from '../../components/common/SkeletonCard';

/**
 * Profile Page
 * Display user profile with posts, challenges, stats, streak and badges.
 * Author: Nishitha Thatha Anil
 */

// ── Badge helpers ─────────────────────────────────────────────────────────────

const CATEGORY_STYLE = {
  ACHIEVEMENT: {
    bg: 'bg-amber-100',
    text: 'text-amber-700',
    border: 'border-amber-300',
    icon: '⭐',
  },
  CHALLENGE: { bg: 'bg-blue-100', text: 'text-blue-700', border: 'border-blue-300', icon: '🏆' },
  SOCIAL: { bg: 'bg-green-100', text: 'text-green-700', border: 'border-green-300', icon: '🤝' },
  SDG: { bg: 'bg-purple-100', text: 'text-purple-700', border: 'border-purple-300', icon: '🌍' },
};

function BadgeCard({ badge }) {
  const style = CATEGORY_STYLE[badge.category] || CATEGORY_STYLE.ACHIEVEMENT;
  return (
    <div
      title={badge.description}
      className={`flex-shrink-0 flex flex-col items-center gap-1 px-3 py-2 rounded-xl border ${style.bg} ${style.border} min-w-[80px] max-w-[96px] cursor-default select-none`}
    >
      <span className="text-2xl">
        {badge.imageUrl ? (
          <img src={badge.imageUrl} alt={badge.name} className="w-8 h-8" />
        ) : (
          style.icon
        )}
      </span>
      <span className={`text-xs font-semibold text-center leading-tight ${style.text}`}>
        {badge.name}
      </span>
    </div>
  );
}

function StreakBadge({ streak }) {
  if (!streak || streak.currentStreak === 0) return null;
  return (
    <div className="flex items-center gap-1.5 px-3 py-1.5 bg-orange-50 border border-orange-200 rounded-full text-sm font-semibold text-orange-700">
      <span className="text-base">🔥</span>
      <span>{streak.currentStreak}-day streak</span>
      {streak.longestStreak > streak.currentStreak && (
        <span className="text-orange-500 font-normal text-xs ml-1">
          (best: {streak.longestStreak})
        </span>
      )}
    </div>
  );
}

// ── Component ─────────────────────────────────────────────────────────────────

const Profile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user: currentUser, isAuthenticated } = useAuth();

  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('posts');
  const [posts, setPosts] = useState([]);
  const [challenges, setChallenges] = useState([]);
  const [followers, setFollowers] = useState([]);
  const [following, setFollowing] = useState([]);
  const [isFollowing, setIsFollowing] = useState(false);
  const [badges, setBadges] = useState([]);
  const [streak, setStreak] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingContent, setLoadingContent] = useState(false);
  const [error, setError] = useState(null);

  const mountedRef = useRef(true);
  const isOwnProfile = currentUser?.id === id;

  useEffect(() => {
    mountedRef.current = true;
    fetchUserData();
    return () => {
      mountedRef.current = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  useEffect(() => {
    if (user) fetchTabContent();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, user]);

  const fetchUserData = async () => {
    try {
      setLoading(true);
      setError(null);

      const [profileRes, followersRes, followingRes, badgesRes, streakRes] =
        await Promise.allSettled([
          userAPI.getProfile(id),
          userAPI.getFollowers(id, 100),
          userAPI.getFollowing(id, 100),
          badgeAPI.getByUser(id),
          userAPI.getStreak(id),
        ]);

      if (!mountedRef.current) return;

      const ok = (r) => (r.status === 'fulfilled' ? r.value : null);

      if (ok(profileRes)?.success) setUser(ok(profileRes).data);
      if (ok(followersRes)?.success) setFollowers(ok(followersRes).data || []);
      if (ok(followingRes)?.success) setFollowing(ok(followingRes).data || []);
      if (ok(badgesRes)?.success) setBadges((ok(badgesRes).data || []).map((b) => b.badge));
      if (ok(streakRes)?.success) setStreak(ok(streakRes).data);

      if (isAuthenticated && currentUser && currentUser.id !== id) {
        const followCheck = await userAPI.isFollowing(currentUser.id, id);
        if (!mountedRef.current) return;
        setIsFollowing(followCheck.success && followCheck.data.isFollowing);
      }
    } catch (err) {
      if (!mountedRef.current) return;
      console.error('Error fetching profile:', err);
      setError('Failed to load profile. Please try again.');
    } finally {
      if (mountedRef.current) setLoading(false);
    }
  };

  const fetchTabContent = async () => {
    try {
      setLoadingContent(true);
      if (activeTab === 'posts') {
        const res = await postAPI.getByUser(id, { limit: 50 });
        if (!mountedRef.current) return;
        if (res.success) setPosts(res.data || []);
      } else if (activeTab === 'challenges') {
        const res = await userChallengeAPI.getUserCompleted(id, { limit: 50 });
        if (!mountedRef.current) return;
        if (res.success) setChallenges(res.data || []);
      }
    } catch (err) {
      if (!mountedRef.current) return;
      console.error('Error fetching tab content:', err);
    } finally {
      if (mountedRef.current) setLoadingContent(false);
    }
  };

  const handleFollowChange = (status) => {
    setIsFollowing(status);
    if (status) {
      setFollowers([...followers, { id: currentUser.id, username: currentUser.username }]);
    } else {
      setFollowers(followers.filter((f) => f.id !== currentUser.id));
    }
  };

  const handlePostDeleted = (postId) => setPosts(posts.filter((p) => p.id !== postId));
  const handlePostUpdated = (updated) =>
    setPosts(posts.map((p) => (p.id === updated.id ? updated : p)));

  if (loading) return <SkeletonProfile />;

  if (error || !user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white rounded-lg shadow-md p-8 text-center max-w-md">
          <div className="text-6xl mb-4">😕</div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">Profile Not Found</h3>
          <p className="text-gray-600 mb-6">{error || 'This user does not exist'}</p>
          <button
            onClick={() => navigate('/feed')}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Go to Feed
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Profile Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="py-3 border-b border-gray-100">
            <button
              onClick={() => navigate(-1)}
              className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 19l-7-7 7-7"
                />
              </svg>
              Back
            </button>
          </div>
        </div>

        <div className="container mx-auto px-4 py-8 max-w-5xl">
          <div className="flex flex-col md:flex-row md:items-start md:space-x-6">
            {/* Avatar */}
            <div className="mb-4 md:mb-0">
              <UserAvatar user={user} size="2xl" />
            </div>

            {/* User Info */}
            <div className="flex-1">
              {/* Name + type + streak */}
              <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <h1 className="text-2xl font-bold text-gray-900">
                      {user.name || user.username}
                    </h1>
                    {streak && streak.currentStreak > 0 && <StreakBadge streak={streak} />}
                  </div>
                  <p className="text-gray-600">@{user.username}</p>
                  {user.userType === 'EXPERT' && (
                    <span className="inline-block mt-2 px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm font-medium">
                      ✨ Expert
                    </span>
                  )}
                </div>

                <div className="mt-4 md:mt-0 flex space-x-3">
                  {isOwnProfile ? (
                    <button
                      onClick={() => navigate('/settings/profile')}
                      className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg font-medium hover:bg-gray-300 transition-colors"
                    >
                      Edit Profile
                    </button>
                  ) : (
                    <FollowButton
                      targetUserId={id}
                      initialFollowing={isFollowing}
                      onFollowChange={handleFollowChange}
                    />
                  )}
                </div>
              </div>

              {user.bio && <p className="text-gray-700 mb-4">{user.bio}</p>}

              {/* Stats */}
              <div className="grid grid-cols-4 gap-4 mb-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-gray-900">{user.sdgPoints || 0}</div>
                  <div className="text-sm text-gray-600">SDG Points</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-gray-900">{posts.length}</div>
                  <div className="text-sm text-gray-600">Posts</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-gray-900">{followers.length}</div>
                  <div className="text-sm text-gray-600">Followers</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-gray-900">{following.length}</div>
                  <div className="text-sm text-gray-600">Following</div>
                </div>
              </div>

              {/* Badge Shelf */}
              {badges.length > 0 && (
                <div className="mb-4">
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
                    Badges · {badges.length}
                  </p>
                  <div
                    className="flex gap-2 overflow-x-auto pb-1"
                    style={{ scrollbarWidth: 'none' }}
                  >
                    {badges.map((badge) => (
                      <BadgeCard key={badge.id} badge={badge} />
                    ))}
                  </div>
                </div>
              )}

              <p className="text-sm text-gray-500">
                Joined{' '}
                {new Date(user.createdAt).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                })}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Content Tabs */}
      <div className="container mx-auto px-4 py-6 max-w-5xl">
        <div className="bg-white rounded-lg shadow-md mb-6">
          <div
            role="tablist"
            aria-label="Profile sections"
            className="flex border-b border-gray-200"
          >
            {[
              { key: 'posts', label: 'Posts' },
              { key: 'challenges', label: 'Challenges' },
              { key: 'impact', label: 'Impact' },
            ].map(({ key, label }) => (
              <button
                key={key}
                role="tab"
                id={`tab-${key}`}
                aria-selected={activeTab === key}
                aria-controls={`tabpanel-${key}`}
                onClick={() => setActiveTab(key)}
                className={`flex-1 px-6 py-4 text-center font-medium transition-colors ${
                  activeTab === key
                    ? 'text-blue-600 border-b-2 border-blue-600'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {loadingContent ? (
          <div className="space-y-6">
            {[0, 1, 2].map((i) => (
              <SkeletonPostCard key={i} />
            ))}
          </div>
        ) : (
          <div>
            {/* Posts Tab */}
            {activeTab === 'posts' && (
              <div
                role="tabpanel"
                id="tabpanel-posts"
                aria-labelledby="tab-posts"
                className="space-y-6"
              >
                {posts.length === 0 ? (
                  <div className="bg-white rounded-lg shadow-md p-8 text-center">
                    <div className="text-6xl mb-4">📝</div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">No posts yet</h3>
                    <p className="text-gray-600">
                      {isOwnProfile
                        ? 'Share your first post with the community!'
                        : "This user hasn't posted anything yet"}
                    </p>
                  </div>
                ) : (
                  posts.map((post) => (
                    <PostCard
                      key={post.id}
                      post={post}
                      onDelete={handlePostDeleted}
                      onUpdate={handlePostUpdated}
                    />
                  ))
                )}
              </div>
            )}

            {/* Challenges Tab */}
            {activeTab === 'challenges' && (
              <div
                role="tabpanel"
                id="tabpanel-challenges"
                aria-labelledby="tab-challenges"
                className="bg-white rounded-lg shadow-md p-6"
              >
                {challenges.length === 0 ? (
                  <div className="text-center py-8">
                    <div className="text-6xl mb-4">🏆</div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">
                      No challenges completed
                    </h3>
                    <p className="text-gray-600">
                      {isOwnProfile
                        ? 'Start completing challenges to build your impact!'
                        : "This user hasn't completed any challenges yet"}
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {challenges.map((challenge) => (
                      <div
                        key={challenge.id}
                        className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer"
                        onClick={() => navigate(`/challenge/${challenge.challengeId}`)}
                      >
                        <h4 className="font-semibold text-gray-900 mb-2">
                          {challenge.challenge?.title || challenge.challengeTitle}
                        </h4>
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-gray-600">
                            Completed {new Date(challenge.completedAt).toLocaleDateString()}
                          </span>
                          {(challenge.verificationStatus === 'VERIFIED' || challenge.verified) && (
                            <span className="text-green-600 font-medium">✓ Verified</span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Impact Tab */}
            {activeTab === 'impact' && (
              <div
                role="tabpanel"
                id="tabpanel-impact"
                aria-labelledby="tab-impact"
                className="space-y-6"
              >
                {/* Stats cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-white rounded-lg shadow-md p-6">
                    <h4 className="text-lg font-semibold text-gray-900 mb-3">Total Impact</h4>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-gray-600">SDG Points</span>
                        <span className="font-semibold">{user.sdgPoints || 0}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Challenges Completed</span>
                        <span className="font-semibold">{challenges.length}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Posts Shared</span>
                        <span className="font-semibold">{posts.length}</span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white rounded-lg shadow-md p-6">
                    <h4 className="text-lg font-semibold text-gray-900 mb-3">Community</h4>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Followers</span>
                        <span className="font-semibold">{followers.length}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Following</span>
                        <span className="font-semibold">{following.length}</span>
                      </div>
                      {streak && (
                        <>
                          <div className="flex justify-between">
                            <span className="text-gray-600">Current Streak</span>
                            <span className="font-semibold">{streak.currentStreak} 🔥 days</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-600">Longest Streak</span>
                            <span className="font-semibold">{streak.longestStreak} days</span>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* Badges section */}
                <div className="bg-white rounded-lg shadow-md p-6">
                  <h4 className="text-lg font-semibold text-gray-900 mb-4">
                    Badges
                    {badges.length > 0 && (
                      <span className="ml-2 text-sm font-normal text-gray-500">
                        {badges.length} earned
                      </span>
                    )}
                  </h4>
                  {badges.length === 0 ? (
                    <div className="text-center py-6 text-gray-500">
                      <p className="text-4xl mb-2">🏅</p>
                      <p className="text-sm">
                        {isOwnProfile
                          ? 'Complete challenges to earn your first badge!'
                          : 'No badges earned yet.'}
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                      {badges.map((badge) => {
                        const style = CATEGORY_STYLE[badge.category] || CATEGORY_STYLE.ACHIEVEMENT;
                        return (
                          <div
                            key={badge.id}
                            title={badge.description}
                            className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border ${style.bg} ${style.border} cursor-default`}
                          >
                            <span className="text-2xl">{style.icon}</span>
                            <span
                              className={`text-xs font-semibold text-center leading-tight ${style.text}`}
                            >
                              {badge.name}
                            </span>
                            <span className={`text-xs ${style.text} opacity-70 capitalize`}>
                              {badge.category.toLowerCase()}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="p-4 bg-blue-50 rounded-lg">
                  <p className="text-sm text-blue-800">
                    Keep up the great work! Every action contributes to achieving the Sustainable
                    Development Goals.
                  </p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;
