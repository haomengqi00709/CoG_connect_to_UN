import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useSDGs } from '../../context/SDGContext';
import { userChallengeAPI } from '../../services/api';
import ProgressCard from '../../components/challenge/ProgressCard';
import SkeletonCard from '../../components/common/SkeletonCard';

/**
 * MyChallenges Page
 * Display user's active and completed challenges
 * Author: Nishitha Thatha Anil
 */
const MyChallenges = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated } = useAuth();
  const { sdgs } = useSDGs();
  const [activeTab, setActiveTab] = useState('active');
  const [challenges, setChallenges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filterSDG, setFilterSDG] = useState('');
  const [successMessage, setSuccessMessage] = useState(null);

  // Check for success message from location state
  useEffect(() => {
    if (location.state?.message) {
      setSuccessMessage(location.state.message);
      // Clear message after 5 seconds
      const timeoutId = setTimeout(() => setSuccessMessage(null), 5000);
      // Clear location state
      navigate(location.pathname, { replace: true });
      return () => clearTimeout(timeoutId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location]);

  // Fetch data on mount and when tab/filter changes
  useEffect(() => {
    if (!isAuthenticated || !user) {
      navigate('/login');
      return;
    }

    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, filterSDG, isAuthenticated, user]);

  /**
   * Fetch challenges and SDGs
   */
  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch challenges based on active tab
      let response;
      if (activeTab === 'active') {
        response = await userChallengeAPI.getUserActive(user.id);
      } else {
        response = await userChallengeAPI.getUserCompleted(user.id, {
          limit: 50,
        });
      }

      if (response.success) {
        let challengesData = response.data || [];

        // Apply SDG filter client-side
        if (filterSDG) {
          challengesData = challengesData.filter((c) => c.sdgId === filterSDG);
        }

        setChallenges(challengesData);
      }
    } catch (err) {
      console.error('Error fetching challenges:', err);
      setError('Failed to load challenges. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-6 max-w-6xl">
        {/* Page Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">My Challenges</h1>
          <p className="text-gray-600">Track your challenge progress and completions</p>
        </div>

        {/* Success Message */}
        {successMessage && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg flex items-center space-x-3">
            <svg
              className="w-6 h-6 text-green-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <p className="text-green-800">{successMessage}</p>
          </div>
        )}

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow-md mb-6">
          <div
            role="tablist"
            aria-label="Challenge status"
            className="flex border-b border-gray-200"
          >
            <button
              role="tab"
              id="tab-active"
              aria-selected={activeTab === 'active'}
              aria-controls="tabpanel-active"
              onClick={() => setActiveTab('active')}
              className={`flex-1 px-6 py-4 text-center font-medium transition-colors ${
                activeTab === 'active'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Active
              {challenges.length > 0 && activeTab === 'active' && (
                <span className="ml-2 px-2 py-1 bg-blue-100 text-blue-600 rounded-full text-xs">
                  {challenges.length}
                </span>
              )}
            </button>
            <button
              role="tab"
              id="tab-completed"
              aria-selected={activeTab === 'completed'}
              aria-controls="tabpanel-completed"
              onClick={() => setActiveTab('completed')}
              className={`flex-1 px-6 py-4 text-center font-medium transition-colors ${
                activeTab === 'completed'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Completed
              {challenges.length > 0 && activeTab === 'completed' && (
                <span className="ml-2 px-2 py-1 bg-green-100 text-green-600 rounded-full text-xs">
                  {challenges.length}
                </span>
              )}
            </button>
          </div>

          {/* Filter */}
          <div className="p-4 border-t border-gray-200">
            <div className="flex items-center space-x-3">
              <label htmlFor="sdg-filter" className="text-sm font-medium text-gray-700">
                Filter by SDG:
              </label>
              <select
                id="sdg-filter"
                value={filterSDG}
                onChange={(e) => setFilterSDG(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">All SDGs</option>
                {sdgs.map((sdg) => (
                  <option key={sdg.id} value={sdg.id}>
                    SDG {sdg.sdgNumber}: {sdg.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Challenges List */}
        <div role="tabpanel" id={`tabpanel-${activeTab}`} aria-labelledby={`tab-${activeTab}`}>
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[0, 1, 2, 3].map((i) => (
                <SkeletonCard key={i} lines={4} style={{ animationDelay: `${i * 80}ms` }} />
              ))}
            </div>
          ) : error ? (
            <div className="bg-white rounded-lg shadow-md p-8 text-center">
              <p className="text-red-600 mb-4">{error}</p>
              <button
                onClick={fetchData}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Try Again
              </button>
            </div>
          ) : challenges.length === 0 ? (
            <div className="bg-white rounded-lg shadow-md p-8 text-center">
              <div className="text-6xl mb-4">{activeTab === 'active' ? '🎯' : '🏆'}</div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                {activeTab === 'active' ? 'No active challenges' : 'No completed challenges yet'}
              </h3>
              <p className="text-gray-600 mb-6">
                {activeTab === 'active'
                  ? 'Browse challenges and join one to get started!'
                  : 'Complete challenges to see them here.'}
              </p>
              <button
                onClick={() => navigate('/challenges')}
                className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
              >
                Browse Challenges
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {challenges.map((challenge) => (
                <ProgressCard key={challenge.id} userChallenge={challenge} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MyChallenges;
