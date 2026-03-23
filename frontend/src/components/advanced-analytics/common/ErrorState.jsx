// @author Nishitha Thatha Anil
import React from 'react';
import { useTheme } from '../../../context/ThemeContext';

/**
 * Error State Component
 * Displays error message with retry button for analytics views
 */
const ErrorState = ({ error, onRetry }) => {
  const { colors, isDark } = useTheme();

  return (
    <div
      className={`flex items-center justify-center min-h-[400px] ${colors.card} rounded-2xl p-8`}
    >
      <div className="text-center max-w-md">
        {/* Error Icon */}
        <div className="mb-4">
          <svg
            className={`w-16 h-16 mx-auto ${isDark ? 'text-red-400' : 'text-red-500'}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        </div>

        {/* Error Title */}
        <h3 className={`text-xl font-bold ${colors.textPrimary} mb-2`}>Error Loading Data</h3>

        {/* Error Message */}
        <p className={`text-sm ${colors.textSecondary} mb-6`}>
          {error || 'An unexpected error occurred while loading analytics data.'}
        </p>

        {/* Retry Button */}
        {onRetry && (
          <button
            onClick={onRetry}
            className={`
              px-6 py-3 rounded-lg font-medium
              ${colors.button}
              transition-all duration-200
              transform hover:scale-105
              shadow-lg
            `}
          >
            Try Again
          </button>
        )}
      </div>
    </div>
  );
};

export default ErrorState;
