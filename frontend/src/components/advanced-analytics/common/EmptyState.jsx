// @author Nishitha Thatha Anil
import React from 'react';
import { useTheme } from '../../../context/ThemeContext';

/**
 * Empty State Component
 * Displays when no data is available for analytics views
 */
const EmptyState = ({
  title = 'No Data Available',
  message = 'There is no data to display at this time.',
  icon = '📊',
}) => {
  const { colors } = useTheme();

  return (
    <div
      className={`flex items-center justify-center min-h-[400px] ${colors.card} rounded-2xl p-8`}
    >
      <div className="text-center max-w-md">
        {/* Icon */}
        <div className="text-6xl mb-4">{icon}</div>

        {/* Title */}
        <h3 className={`text-xl font-bold ${colors.textPrimary} mb-2`}>{title}</h3>

        {/* Message */}
        <p className={`text-sm ${colors.textMuted}`}>{message}</p>
      </div>
    </div>
  );
};

export default EmptyState;
