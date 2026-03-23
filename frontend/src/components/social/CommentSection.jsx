import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { socialAPI } from '../../services/api';
import UserAvatar from './UserAvatar';
import { formatRelativeTime } from '../../utils/formatters';
import { useToast } from '../common/Toast';

/**
 * CommentSection Component
 * Display and manage comments with nested replies
 * Author: Nishitha Thatha Anil
 */
const CommentSection = ({ postId }) => {
  const { user, isAuthenticated } = useAuth();
  const { show: showToast } = useToast();
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [commentText, setCommentText] = useState('');
  const [replyingTo, setReplyingTo] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const mountedRef = useRef(true);

  // Fetch comments on mount
  useEffect(() => {
    mountedRef.current = true;
    fetchComments();
    return () => {
      mountedRef.current = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [postId]);

  /**
   * Fetch comments for post
   */
  const fetchComments = async () => {
    try {
      setLoading(true);
      const response = await socialAPI.getComments(postId);
      if (!mountedRef.current) return;
      setComments(response.data || []);
    } catch (err) {
      if (!mountedRef.current) return;
      console.error('Error fetching comments:', err);
      setError('Failed to load comments');
    } finally {
      if (mountedRef.current) setLoading(false);
    }
  };

  /**
   * Submit new comment
   */
  const handleSubmitComment = async (e) => {
    e.preventDefault();

    if (!isAuthenticated || !user) {
      showToast('Please login to comment', 'warning');
      return;
    }

    if (!commentText.trim()) {
      return;
    }

    try {
      setSubmitting(true);
      setError(null);

      const response = await socialAPI.createComment(postId, commentText.trim());

      if (response.success) {
        // Add new comment to list
        setComments([response.data, ...comments]);
        setCommentText('');
      }
    } catch (err) {
      console.error('Error submitting comment:', err);
      setError('Failed to post comment. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  /**
   * Submit reply to comment
   */
  const handleSubmitReply = async (parentId) => {
    if (!isAuthenticated || !user) {
      showToast('Please login to reply', 'warning');
      return;
    }

    if (!replyText.trim()) {
      return;
    }

    try {
      setSubmitting(true);
      setError(null);

      const response = await socialAPI.createComment(postId, replyText.trim(), parentId);

      if (response.success) {
        // Refresh comments to show new reply
        await fetchComments();
        setReplyText('');
        setReplyingTo(null);
      }
    } catch (err) {
      console.error('Error submitting reply:', err);
      setError('Failed to post reply. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  /**
   * Delete comment
   */
  const handleDeleteComment = async (commentId) => {
    if (!window.confirm('Are you sure you want to delete this comment?')) {
      return;
    }

    try {
      await socialAPI.deleteComment(commentId);
      // Remove comment from list
      setComments(comments.filter((c) => c.id !== commentId));
    } catch (err) {
      showToast('Failed to delete comment. Please try again.', 'error');
    }
  };

  /**
   * Render single comment
   */
  const renderComment = (comment, isReply = false) => {
    const isOwner = user?.id === comment.userId;

    return (
      <div key={comment.id} className={`flex space-x-3 ${isReply ? 'ml-12 mt-3' : 'mt-4'}`}>
        <UserAvatar
          user={{ id: comment.userId, name: comment.username, avatarUrl: comment.avatarUrl }}
          size="sm"
        />

        <div className="flex-1">
          <div className="bg-gray-100 rounded-lg px-4 py-2">
            <div className="flex items-center justify-between mb-1">
              <span className="font-semibold text-sm text-gray-900">
                {comment.username || 'User'}
              </span>
              {isOwner && (
                <button
                  onClick={() => handleDeleteComment(comment.id)}
                  className="text-xs text-red-600 hover:text-red-700"
                >
                  Delete
                </button>
              )}
            </div>
            <p className="text-sm text-gray-700">{comment.content}</p>
          </div>

          <div className="flex items-center space-x-4 mt-1 ml-2">
            <span className="text-xs text-gray-500">{formatRelativeTime(comment.createdAt)}</span>
            {!isReply && (
              <button
                onClick={() => setReplyingTo(comment.id)}
                className="text-xs text-blue-600 hover:text-blue-700 font-medium"
              >
                Reply
              </button>
            )}
          </div>

          {/* Reply Form */}
          {replyingTo === comment.id && (
            <div className="mt-2 ml-2">
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder={`Reply to ${comment.username}...`}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  disabled={submitting}
                />
                <button
                  onClick={() => handleSubmitReply(comment.id)}
                  disabled={submitting || !replyText.trim()}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {submitting ? 'Posting...' : 'Reply'}
                </button>
                <button
                  onClick={() => {
                    setReplyingTo(null);
                    setReplyText('');
                  }}
                  className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-300"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="py-4">
        <p className="text-sm text-gray-500 text-center">Loading comments...</p>
      </div>
    );
  }

  return (
    <div className="border-t border-gray-200 pt-4">
      {/* Error Message */}
      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-600 text-sm">{error}</p>
        </div>
      )}

      {/* Comment Input */}
      {isAuthenticated ? (
        <form onSubmit={handleSubmitComment} className="mb-6">
          <div className="flex space-x-3">
            <UserAvatar user={user} size="sm" />
            <div className="flex-1 flex space-x-2">
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Write a comment..."
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                disabled={submitting}
              />
              <button
                type="submit"
                disabled={submitting || !commentText.trim()}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? 'Posting...' : 'Post'}
              </button>
            </div>
          </div>
        </form>
      ) : (
        <div className="mb-6 p-4 bg-gray-50 rounded-lg text-center">
          <p className="text-sm text-gray-600">Please login to comment</p>
        </div>
      )}

      {/* Comments List */}
      <div className="space-y-4">
        {comments.length === 0 ? (
          <p className="text-sm text-gray-500 text-center py-4">
            No comments yet. Be the first to comment!
          </p>
        ) : (
          comments.map((comment) => renderComment(comment))
        )}
      </div>

      {/* Load More (if needed) */}
      {comments.length >= 50 && (
        <div className="mt-4 text-center">
          <button className="text-sm text-blue-600 hover:text-blue-700 font-medium">
            Load more comments
          </button>
        </div>
      )}
    </div>
  );
};

export default CommentSection;
