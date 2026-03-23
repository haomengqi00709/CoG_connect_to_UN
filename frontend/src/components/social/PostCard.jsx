import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { postAPI } from '../../services/api';
import UserAvatar from './UserAvatar';
import LikeButton from './LikeButton';
import CommentSection from './CommentSection';
import { formatRelativeTime } from '../../utils/formatters';
import { useToast } from '../common/Toast';

/**
 * PostCard Component
 * Display individual post with engagement options
 * Author: Nishitha Thatha Anil
 */
const PostCard = ({ post, onDelete, onUpdate }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { show: showToast } = useToast();
  const [showComments, setShowComments] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editedCaption, setEditedCaption] = useState(post.caption || '');
  const [loading, setLoading] = useState(false);

  // Check if current user is post owner
  const isOwner = user?.id === post.userId;

  /**
   * Handle post deletion
   */
  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this post?')) {
      return;
    }

    try {
      setLoading(true);
      await postAPI.delete(post.id);
      if (onDelete) {
        onDelete(post.id);
      }
    } catch (error) {
      showToast('Failed to delete post. Please try again.', 'error');
    } finally {
      setLoading(false);
      setShowMenu(false);
    }
  };

  /**
   * Handle post edit
   */
  const handleEdit = async () => {
    if (!editedCaption.trim()) {
      showToast('Caption cannot be empty', 'warning');
      return;
    }

    try {
      setLoading(true);
      const response = await postAPI.update(post.id, {
        caption: editedCaption.trim(),
      });

      if (response.success) {
        if (onUpdate) {
          onUpdate(response.data);
        }
        setIsEditing(false);
      }
    } catch (error) {
      showToast('Failed to update post. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Navigate to SDG detail page
   */
  const handleSDGClick = () => {
    if (post.primarySdgId) {
      navigate(`/sdg/${post.primarySdgId}`);
    }
  };

  /**
   * Navigate to challenge detail page
   */
  const handleChallengeClick = () => {
    if (post.challengeId) {
      navigate(`/challenge/${post.challengeId}`);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden">
      {/* Post Header */}
      <div className="p-4 flex items-start justify-between">
        <div className="flex items-center space-x-3">
          <UserAvatar
            user={{ id: post.userId, name: post.username, avatarUrl: post.avatarUrl }}
            size="md"
          />
          <div>
            <Link
              to={`/profile/${post.userId}`}
              className="font-semibold text-gray-900 hover:text-blue-600"
            >
              {post.username || 'User'}
            </Link>
            <p className="text-xs text-gray-500">{formatRelativeTime(post.createdAt)}</p>
          </div>
        </div>

        {/* Post Menu */}
        {isOwner && (
          <div className="relative">
            <button
              onClick={() => setShowMenu(!showMenu)}
              aria-expanded={showMenu}
              aria-haspopup="menu"
              aria-label="Post options"
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <svg className="w-5 h-5 text-gray-600" fill="currentColor" viewBox="0 0 20 20">
                <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
              </svg>
            </button>

            {/* Dropdown Menu */}
            {showMenu && (
              <>
                <div className="fixed inset-0" onClick={() => setShowMenu(false)}></div>
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg py-2 z-10"
                >
                  <button
                    role="menuitem"
                    onClick={() => {
                      setIsEditing(true);
                      setShowMenu(false);
                    }}
                    className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  >
                    Edit Post
                  </button>
                  <button
                    role="menuitem"
                    onClick={handleDelete}
                    disabled={loading}
                    className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 disabled:opacity-50"
                  >
                    {loading ? 'Deleting...' : 'Delete Post'}
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {/* Post Caption - Editable */}
      {isEditing ? (
        <div className="px-4 pb-3">
          <textarea
            value={editedCaption}
            onChange={(e) => setEditedCaption(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            rows="3"
            disabled={loading}
          />
          <div className="flex justify-end space-x-2 mt-2">
            <button
              onClick={() => {
                setIsEditing(false);
                setEditedCaption(post.caption || '');
              }}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300"
            >
              Cancel
            </button>
            <button
              onClick={handleEdit}
              disabled={loading || !editedCaption.trim()}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Saving...' : 'Save'}
            </button>
          </div>
        </div>
      ) : (
        post.caption && (
          <div className="px-4 pb-3">
            <p className="text-gray-800 whitespace-pre-wrap">{post.caption}</p>
          </div>
        )
      )}

      {/* SDG Badge */}
      {post.primarySdgId && (
        <div className="px-4 pb-3">
          <button
            onClick={handleSDGClick}
            className="inline-flex items-center space-x-2 px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium hover:bg-blue-200 transition-colors"
          >
            <span>🎯</span>
            <span>SDG {post.primarySdgId}</span>
            {post.sdgName && <span>- {post.sdgName}</span>}
          </button>
        </div>
      )}

      {/* Challenge Badge */}
      {post.challengeId && (
        <div className="px-4 pb-3">
          <button
            onClick={handleChallengeClick}
            className="inline-flex items-center space-x-2 px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-medium hover:bg-green-200 transition-colors"
          >
            <span>🏆</span>
            <span>{post.challengeTitle || `Challenge #${post.challengeId}`}</span>
          </button>
        </div>
      )}

      {/* Post Images */}
      {post.images && post.images.length > 0 && (
        <div className="relative">
          {post.images.length === 1 ? (
            <img
              src={post.images[0].imageUrl}
              alt="Post"
              className="w-full h-auto max-h-96 object-cover"
            />
          ) : (
            <div
              className={`grid ${post.images.length === 2 ? 'grid-cols-2' : 'grid-cols-2'} gap-1`}
            >
              {post.images.slice(0, 4).map((image, index) => (
                <div key={image.id} className="relative">
                  <img
                    src={image.imageUrl}
                    alt={`Post ${index + 1}`}
                    className="w-full h-48 object-cover"
                  />
                  {index === 3 && post.images.length > 4 && (
                    <div className="absolute inset-0 bg-black bg-opacity-60 flex items-center justify-center">
                      <span className="text-white text-2xl font-bold">
                        +{post.images.length - 4}
                      </span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Post Stats */}
      <div className="px-4 py-2 border-t border-gray-200">
        <div className="flex items-center justify-between text-sm text-gray-600">
          <span>{post.likeCount || 0} likes</span>
          <span>{post.commentCount || 0} comments</span>
        </div>
      </div>

      {/* Post Actions */}
      <div className="px-4 py-2 border-t border-gray-200 flex items-center space-x-4">
        <LikeButton
          postId={post.id}
          initialLiked={post.userHasLiked || false}
          initialCount={post.likeCount || 0}
        />

        <button
          onClick={() => setShowComments(!showComments)}
          aria-expanded={showComments}
          aria-controls={`comments-${post.id}`}
          aria-label={showComments ? 'Hide comments' : 'Show comments'}
          className="flex items-center space-x-2 px-3 py-2 rounded-lg text-gray-600 hover:text-blue-600 hover:bg-blue-50 transition-all"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
            />
          </svg>
          <span className="text-sm font-medium">Comment</span>
        </button>

        {/* Share Button (Coming soon) */}
        <div className="relative group">
          <button
            disabled
            aria-disabled="true"
            className="flex items-center space-x-2 px-3 py-2 rounded-lg text-gray-400 cursor-not-allowed"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"
              />
            </svg>
            <span className="text-sm font-medium">Share</span>
          </button>
          <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-gray-800 text-white text-xs rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
            Coming soon
          </div>
        </div>
      </div>

      {/* Comments Section */}
      {showComments && (
        <div id={`comments-${post.id}`} className="px-4 pb-4">
          <CommentSection postId={post.id} />
        </div>
      )}
    </div>
  );
};

export default PostCard;
