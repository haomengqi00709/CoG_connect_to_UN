import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { challengeAPI, userChallengeAPI } from '../../services/api';
import CompleteForm from '../../components/challenge/CompleteForm';
import { SkeletonChallengeComplete } from '../../components/common/SkeletonCard';

/**
 * ChallengeComplete Page
 * Standalone page for submitting challenge completions
 * Author: Nishitha Thatha Anil
 */
const ChallengeComplete = () => {
  const { id } = useParams(); // challenge_id
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [challenge, setChallenge] = useState(null);
  const [userChallengeId, setUserChallengeId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!isAuthenticated || !user) {
      navigate('/login');
      return;
    }

    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, isAuthenticated, user]);

  /**
   * Fetch challenge and check if user has joined
   */
  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch challenge details
      const challengeResponse = await challengeAPI.getById(id);
      if (challengeResponse.success) {
        setChallenge(challengeResponse.data);
      }

      // Check if user has joined this challenge
      const joinResponse = await userChallengeAPI.hasUserJoined(user.id, id);
      if (joinResponse.success && joinResponse.data && joinResponse.data.length > 0) {
        const userChallenge = joinResponse.data[0];

        // Check if already completed
        if (userChallenge.completed) {
          setError('You have already completed this challenge.');
          return;
        }

        setUserChallengeId(userChallenge.id);
      } else {
        setError('You must join this challenge before completing it.');
      }
    } catch (err) {
      console.error('Error fetching data:', err);
      setError('Failed to load challenge. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Handle completion success
   */
  const handleComplete = (completedChallenge) => {
    // Navigate to success page or my challenges
    navigate('/challenges/my', {
      state: { message: 'Challenge completed successfully! Pending verification.' },
    });
  };

  if (loading) {
    return <SkeletonChallengeComplete />;
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white rounded-lg shadow-md p-8 text-center max-w-md">
          <div className="text-6xl mb-4">⚠️</div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">Cannot Complete Challenge</h3>
          <p className="text-gray-600 mb-6">{error}</p>
          <div className="flex space-x-3">
            <button
              onClick={() => navigate(`/challenge/${id}`)}
              className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
            >
              View Challenge
            </button>
            <button
              onClick={() => navigate('/challenges')}
              className="flex-1 px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 font-medium"
            >
              Browse Challenges
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!challenge || !userChallengeId) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white rounded-lg shadow-md p-8 text-center max-w-md">
          <div className="text-6xl mb-4">❓</div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">Challenge Not Found</h3>
          <p className="text-gray-600 mb-6">The requested challenge could not be found.</p>
          <button
            onClick={() => navigate('/challenges')}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
          >
            Browse Challenges
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-6 max-w-3xl">
        {/* Page Header */}
        <div className="mb-6">
          <button
            onClick={() => navigate(`/challenge/${id}`)}
            className="text-blue-600 hover:text-blue-700 font-medium mb-4 inline-flex items-center"
          >
            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
            Back to Challenge
          </button>

          <h1 className="text-3xl font-bold text-gray-900 mb-2">{challenge.title}</h1>
          <p className="text-gray-600">
            Submit your completion proof to earn {challenge.points} SDG points
          </p>
        </div>

        {/* Challenge Info Card */}
        <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-lg shadow-md p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <span className="text-sm text-blue-700 font-medium">SDG</span>
              <p className="text-lg font-bold text-blue-900">
                challenge.sdgName ? `SDG ${parseInt((challenge.challengeCode || '').split('.')[0])}:
                ${challenge.sdgName}` : (challenge.challengeCode || 'SDG')
              </p>
            </div>
            <div>
              <span className="text-sm text-blue-700 font-medium">Difficulty</span>
              <p className="text-lg font-bold text-blue-900">{challenge.difficulty}</p>
            </div>
            <div>
              <span className="text-sm text-blue-700 font-medium">Points</span>
              <p className="text-lg font-bold text-blue-900">{challenge.points} points</p>
            </div>
          </div>

          {challenge.instructions && (
            <div className="mt-4 pt-4 border-t border-blue-200">
              <p className="text-sm text-blue-700 font-medium mb-2">Instructions:</p>
              <p className="text-sm text-blue-900 whitespace-pre-line">{challenge.instructions}</p>
            </div>
          )}
        </div>

        {/* Completion Form */}
        <CompleteForm
          userChallengeId={userChallengeId}
          challenge={challenge}
          onComplete={handleComplete}
        />
      </div>
    </div>
  );
};

export default ChallengeComplete;
