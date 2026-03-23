import React from 'react';
import { useNavigate } from 'react-router-dom';
import VerificationBadge from './VerificationBadge';

/**
 * ProgressCard Component
 * Display challenge progress and status
 * Author: Nishitha Thatha Anil
 */
const ProgressCard = ({ userChallenge }) => {
  const navigate = useNavigate();

  const {
    challenge_id,
    challenge_title,
    challenge_description,
    completed,
    completed_at,
    verified,
    verified_at,
    verified_by_name,
    quantity,
    impact_description,
    sdg_id,
    sdg_name,
  } = userChallenge;

  /**
   * Get status badge
   */
  const getStatusBadge = () => {
    if (verified) {
      return (
        <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
          <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
            <path
              fillRule="evenodd"
              d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
              clipRule="evenodd"
            />
          </svg>
          Verified
        </span>
      );
    }

    if (completed) {
      return (
        <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-yellow-100 text-yellow-800">
          <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
            <path
              fillRule="evenodd"
              d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z"
              clipRule="evenodd"
            />
          </svg>
          Pending Verification
        </span>
      );
    }

    return (
      <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
        <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
          <path
            fillRule="evenodd"
            d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v3.586L7.707 9.293a1 1 0 00-1.414 1.414l3 3a1 1 0 001.414 0l3-3a1 1 0 00-1.414-1.414L11 10.586V7z"
            clipRule="evenodd"
          />
        </svg>
        In Progress
      </span>
    );
  };

  /**
   * Navigate to challenge detail
   */
  const handleViewChallenge = () => {
    navigate(`/challenge/${challenge_id}`);
  };

  /**
   * Navigate to complete form
   */
  const handleComplete = () => {
    navigate(`/challenge/${challenge_id}/complete`);
  };

  return (
    <div className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow">
      {/* Card Header */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-start justify-between mb-3">
          <h3
            className="text-lg font-bold text-gray-900 hover:text-blue-600 cursor-pointer flex-1"
            onClick={handleViewChallenge}
          >
            {challenge_title}
          </h3>
          {getStatusBadge()}
        </div>

        {/* SDG Badge */}
        {sdg_id && (
          <div className="mb-3">
            <span className="inline-flex items-center px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium">
              <span className="mr-1">🎯</span>
              SDG {sdg_id}
              {sdg_name && `: ${sdg_name}`}
            </span>
          </div>
        )}

        {/* Challenge Description */}
        {challenge_description && (
          <p className="text-sm text-gray-600 line-clamp-2">{challenge_description}</p>
        )}
      </div>

      {/* Card Body */}
      <div className="p-6">
        {completed ? (
          /* Completion Details */
          <div className="space-y-3">
            {quantity && (
              <div className="flex items-center text-sm">
                <span className="text-gray-600 font-medium mr-2">Quantity:</span>
                <span className="text-gray-900">{quantity}</span>
              </div>
            )}

            {impact_description && (
              <div>
                <span className="text-gray-600 font-medium text-sm block mb-1">Impact:</span>
                <p className="text-sm text-gray-900">{impact_description}</p>
              </div>
            )}

            {completed_at && (
              <div className="flex items-center text-sm text-gray-600">
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
                Completed {new Date(completed_at).toLocaleDateString()}
              </div>
            )}

            {/* Verification Badge */}
            {verified && (
              <div className="pt-3 border-t border-gray-200">
                <VerificationBadge
                  verified={verified}
                  verified_at={verified_at}
                  verified_by_name={verified_by_name}
                />
              </div>
            )}
          </div>
        ) : (
          /* In Progress */
          <div className="text-center py-4">
            <p className="text-sm text-gray-600 mb-4">Ready to complete this challenge?</p>
            <button
              onClick={handleComplete}
              className="px-6 py-2 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition-colors"
            >
              Complete Challenge
            </button>
          </div>
        )}
      </div>

      {/* Card Footer */}
      <div className="px-6 py-3 bg-gray-50 border-t border-gray-200">
        <button
          onClick={handleViewChallenge}
          className="text-sm text-blue-600 hover:text-blue-700 font-medium"
        >
          View Challenge Details →
        </button>
      </div>
    </div>
  );
};

export default ProgressCard;
