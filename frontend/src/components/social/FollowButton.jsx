import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { userAPI } from '../../services/api';
import { useToast } from '../common/Toast';

/**
 * FollowButton Component
 * Follow/unfollow users
 * Author: Nishitha Thatha Anil
 */
const FollowButton = ({ targetUserId, initialFollowing = false, onFollowChange }) => {
  const { user, isAuthenticated } = useAuth();
  const { show: showToast } = useToast();
  const [following, setFollowing] = useState(initialFollowing);
  const [loading, setLoading] = useState(false);

  // Don't show button for own profile
  if (user?.id === targetUserId) {
    return null;
  }

  /**
   * Handle follow/unfollow toggle
   */
  const handleToggleFollow = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated || !user) {
      showToast('Please login to follow users', 'warning');
      return;
    }

    // Optimistic UI update
    const previousFollowing = following;
    setFollowing(!following);

    try {
      setLoading(true);

      if (following) {
        // Unfollow
        await userAPI.unfollow(targetUserId, { follower_id: user.id });
      } else {
        // Follow
        await userAPI.follow(targetUserId, { follower_id: user.id });
      }

      // Notify parent component
      if (onFollowChange) {
        onFollowChange(!following);
      }
    } catch (error) {
      console.error('Follow/unfollow error:', error);
      // Revert on error
      setFollowing(previousFollowing);
      showToast('Failed to update follow status. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleToggleFollow}
      disabled={loading}
      className={`px-4 py-2 rounded-lg font-medium text-sm transition-all ${
        following
          ? 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          : 'bg-blue-600 text-white hover:bg-blue-700'
      } ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
    >
      {loading ? 'Loading...' : following ? 'Following' : 'Follow'}
    </button>
  );
};

export default FollowButton;
