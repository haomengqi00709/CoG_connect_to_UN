import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { socialAPI } from '../../services/api';
import { useToast } from '../common/Toast';

/**
 * LikeButton Component
 * Toggle like/unlike on posts with optimistic UI updates
 * Author: Nishitha Thatha Anil
 */
const LikeButton = ({ postId, initialLiked = false, initialCount = 0, onLikeChange }) => {
  const { user, isAuthenticated } = useAuth();
  const { show: showToast } = useToast();
  const [liked, setLiked] = useState(initialLiked);
  const [likeCount, setLikeCount] = useState(initialCount);
  const [loading, setLoading] = useState(false);

  /**
   * Handle like/unlike toggle
   */
  const handleToggleLike = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated || !user) {
      showToast('Please login to like posts', 'warning');
      return;
    }

    // Optimistic UI update
    const previousLiked = liked;
    const previousCount = likeCount;
    setLiked(!liked);
    setLikeCount(liked ? likeCount - 1 : likeCount + 1);

    try {
      setLoading(true);

      if (liked) {
        // Unlike
        await socialAPI.unlike({ user_id: user.id, post_id: postId });
      } else {
        // Like
        await socialAPI.like({ user_id: user.id, post_id: postId });
      }

      // Notify parent component
      if (onLikeChange) {
        onLikeChange(!liked);
      }
    } catch (error) {
      console.error('Like/unlike error:', error);
      // Revert on error
      setLiked(previousLiked);
      setLikeCount(previousCount);
      showToast('Failed to update like. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleToggleLike}
      disabled={loading}
      className={`flex items-center space-x-2 px-3 py-2 rounded-lg transition-all ${
        liked
          ? 'text-red-600 bg-red-50 hover:bg-red-100'
          : 'text-gray-600 hover:text-red-600 hover:bg-red-50'
      } ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
    >
      {/* Heart Icon */}
      <svg
        className={`w-5 h-5 transition-transform ${liked ? 'scale-110' : ''}`}
        fill={liked ? 'currentColor' : 'none'}
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
        />
      </svg>

      {/* Like Count */}
      {likeCount > 0 && <span className="text-sm font-medium">{likeCount}</span>}
    </button>
  );
};

export default LikeButton;
