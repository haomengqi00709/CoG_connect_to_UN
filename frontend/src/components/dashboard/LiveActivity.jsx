// @author Nishitha Thatha Anil
import React, { useState, useEffect } from 'react';
import { userChallengeAPI } from '../../services/api';

/**
 * LiveActivity Component
 * Shows recent challenge completions in real-time
 */
const LiveActivity = ({ limit = 10 }) => {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchRecentActivity();

    // Auto-refresh every 30 seconds
    const interval = setInterval(fetchRecentActivity, 30000);

    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [limit]);

  const fetchRecentActivity = async () => {
    try {
      const response = await userChallengeAPI.getRecent(limit);
      if (response.success) {
        setActivities(response.data || []);
      }
      setLoading(false);
    } catch (error) {
      console.error('Error fetching recent activity:', error);
      setError('Failed to load activity');
      setLoading(false);
    }
  };

  const getTimeAgo = (timestamp) => {
    const now = new Date();
    const completedAt = new Date(timestamp);
    const diffMs = now - completedAt;
    const diffMins = Math.floor(diffMs / 60000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;

    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;

    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays}d ago`;
  };

  if (loading) {
    return (
      <div className="animate-pulse space-y-3">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="flex items-start space-x-3">
            <div className="w-8 h-8 bg-gray-200 rounded-full"></div>
            <div className="flex-1 space-y-2">
              <div className="h-4 bg-gray-200 rounded w-3/4"></div>
              <div className="h-3 bg-gray-200 rounded w-1/2"></div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return <div className="text-center py-4 text-sm text-gray-500">{error}</div>;
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          <span className="text-sm font-medium text-gray-700">Live Activity</span>
        </div>
        <span className="text-xs text-gray-500">Auto-updates</span>
      </div>

      {/* Activity Feed */}
      <div className="space-y-3 max-h-80 overflow-y-auto">
        {activities.length === 0 ? (
          <div className="text-center py-8 text-gray-400">
            <svg
              className="mx-auto h-8 w-8 mb-2"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M13 10V3L4 14h7v7l9-11h-7z"
              />
            </svg>
            <p className="text-sm">No recent activity</p>
          </div>
        ) : (
          activities.map((activity, index) => (
            <div
              key={activity.id || index}
              className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
            >
              {/* User Avatar */}
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
                  {activity.username?.charAt(0).toUpperCase() || 'U'}
                </div>
              </div>

              {/* Activity Details */}
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <p className="text-sm text-gray-900">
                      <span className="font-semibold">{activity.username || 'User'}</span>
                      {' completed '}
                      <span className="font-medium text-blue-600">
                        {activity.challengeTitle || 'a challenge'}
                      </span>
                    </p>

                    {/* SDG Badges */}
                    {activity.sdgNames && (
                      <div className="flex flex-wrap gap-1 mt-1">
                        {activity.sdgNames
                          .split(', ')
                          .slice(0, 3)
                          .map((sdgName, idx) => (
                            <span
                              key={sdgName}
                              className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium"
                              style={{
                                backgroundColor: activity.sdgColors?.split(', ')[idx] || '#3b82f6',
                                color: 'white',
                              }}
                            >
                              {sdgName}
                            </span>
                          ))}
                      </div>
                    )}

                    {/* Location & Impact */}
                    <div className="flex items-center space-x-3 mt-1 text-xs text-gray-500">
                      {activity.location && (
                        <span className="flex items-center">
                          <svg
                            className="w-3 h-3 mr-1"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                            />
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                            />
                          </svg>
                          {activity.location}
                        </span>
                      )}
                      {activity.quantity && (
                        <span className="flex items-center">
                          <svg
                            className="w-3 h-3 mr-1"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
                            />
                          </svg>
                          {activity.quantity} {activity.unit || 'impact'}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Time Ago */}
                  <div className="flex-shrink-0 ml-2">
                    <span className="text-xs text-gray-400 whitespace-nowrap">
                      {getTimeAgo(activity.completedAt)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* View All Link */}
      {activities.length > 0 && (
        <div className="text-center pt-2 border-t border-gray-200">
          <a href="/analytics" className="text-sm text-blue-600 hover:text-blue-700 font-medium">
            View All Activity →
          </a>
        </div>
      )}
    </div>
  );
};

export default LiveActivity;
