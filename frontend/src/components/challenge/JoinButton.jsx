import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { userChallengeAPI } from '../../services/api';
import { useToast } from '../common/Toast';

/**
 * JoinButton Component
 * Allow users to join challenges
 * Author: Nishitha Thatha Anil
 */
const JoinButton = ({ challengeId, onJoinSuccess }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated } = useAuth();
  const { show: showToast } = useToast();
  const [hasJoined, setHasJoined] = useState(false);
  const [userChallengeId, setUserChallengeId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState(false);
  const [error, setError] = useState(null);

  // Check if user already joined on mount
  useEffect(() => {
    if (isAuthenticated && user) {
      checkJoinStatus();
    } else {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, user, challengeId]);

  /**
   * Check if user has already joined this challenge
   */
  const checkJoinStatus = async () => {
    try {
      setLoading(true);
      const response = await userChallengeAPI.hasUserJoined(user.id, challengeId);

      if (response.success && response.data && response.data.length > 0) {
        setHasJoined(true);
        setUserChallengeId(response.data[0].id);
      }
    } catch (err) {
      console.error('Error checking join status:', err);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Handle join challenge
   */
  const handleJoin = async () => {
    if (!isAuthenticated || !user) {
      showToast('Please login to join challenges', 'warning');
      navigate('/login', { state: { from: location } });
      return;
    }

    try {
      setJoining(true);
      setError(null);

      const response = await userChallengeAPI.join({
        userId: user.id,
        challengeId: challengeId,
        status: 'ACTIVE',
      });

      if (response.success) {
        setHasJoined(true);
        setUserChallengeId(response.data.id);

        // Notify parent component
        if (onJoinSuccess) {
          onJoinSuccess(response.data);
        }
      }
    } catch (err) {
      console.error('Error joining challenge:', err);
      setError('Failed to join challenge. Please try again.');
    } finally {
      setJoining(false);
    }
  };

  /**
   * Navigate to complete form
   */
  const handleComplete = () => {
    if (userChallengeId) {
      navigate(`/challenge/${challengeId}/complete`);
    }
  };

  if (loading) {
    return (
      <button
        disabled
        className="px-6 py-3 bg-gray-300 text-gray-500 rounded-lg font-medium cursor-not-allowed"
      >
        Loading...
      </button>
    );
  }

  if (hasJoined) {
    return (
      <div className="space-y-3">
        <button
          onClick={handleComplete}
          className="w-full px-6 py-3 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition-colors flex items-center justify-center space-x-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <span>Complete Challenge</span>
        </button>
        <div className="flex items-center justify-center space-x-2 text-sm text-green-600">
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
            <path
              fillRule="evenodd"
              d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
              clipRule="evenodd"
            />
          </svg>
          <span>You've joined this challenge</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <button
        onClick={handleJoin}
        disabled={joining}
        className="w-full px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center space-x-2"
      >
        {joining ? (
          <>
            <svg
              className="animate-spin h-5 w-5"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              ></circle>
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              ></path>
            </svg>
            <span>Joining...</span>
          </>
        ) : (
          <>
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 6v6m0 0v6m0-6h6m-6 0H6"
              />
            </svg>
            <span>Join Challenge</span>
          </>
        )}
      </button>

      {error && <div className="text-sm text-red-600 text-center">{error}</div>}
    </div>
  );
};

export default JoinButton;
