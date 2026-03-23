// @author Nishitha Thatha Anil
import React from 'react';
import { useTheme } from '../../../context/ThemeContext';
import LoadingSpinner from '../../common/LoadingSpinner';

/**
 * Loading State Component
 * Displays loading spinner with message for analytics views
 */
const LoadingState = ({ message = 'Loading analytics...' }) => {
  const { colors } = useTheme();

  return (
    <div
      className={`flex items-center justify-center min-h-[400px] ${colors.card} rounded-2xl p-8`}
    >
      <div className="text-center">
        <LoadingSpinner />
        <p className={`mt-4 text-sm ${colors.textMuted}`}>{message}</p>
      </div>
    </div>
  );
};

export default LoadingState;
