// @author Nishitha Thatha Anil
import React from 'react';

/**
 * Progress Bar Component
 * Simple horizontal progress bar with percentage display
 */
const ProgressBar = ({ percentage, label, color = '#3b82f6', showPercentage = true }) => {
  // Ensure percentage is between 0 and 100
  const safePercentage = Math.min(Math.max(parseFloat(percentage) || 0, 0), 100);

  return (
    <div className="w-full">
      {label && (
        <div className="flex justify-between items-center mb-1">
          <span className="text-sm font-medium text-gray-700">{label}</span>
          {showPercentage && (
            <span className="text-sm font-semibold text-gray-900">
              {safePercentage.toFixed(1)}%
            </span>
          )}
        </div>
      )}
      <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-300 ease-in-out"
          style={{
            width: `${safePercentage}%`,
            backgroundColor: color,
          }}
        />
      </div>
    </div>
  );
};

export default ProgressBar;
