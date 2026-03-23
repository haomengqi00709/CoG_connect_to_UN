// @author Nishitha Thatha Anil
import React, { useEffect, useState } from 'react';
import { useTheme } from '../../../context/ThemeContext';

/**
 * ProgressBar Component
 * Animated progress bar with percentage display
 */
const ProgressBar = ({ percentage, color = 'blue', showLabel = true, height = 'h-2' }) => {
  const { colors, isDark } = useTheme();
  const [width, setWidth] = useState(0);

  // Animate progress bar on mount
  useEffect(() => {
    const timer = setTimeout(() => {
      setWidth(percentage);
    }, 100);

    return () => clearTimeout(timer);
  }, [percentage]);

  // Color variants
  const colorVariants = {
    blue: 'bg-blue-500',
    green: 'bg-green-500',
    purple: 'bg-purple-500',
    orange: 'bg-orange-500',
    red: 'bg-red-500',
  };

  const barColor = colorVariants[color] || colorVariants.blue;

  return (
    <div className="w-full">
      <div
        className={`
        w-full ${height} rounded-full overflow-hidden
        ${isDark ? 'bg-white/10' : 'bg-gray-200'}
      `}
      >
        <div
          className={`
            ${height} ${barColor}
            rounded-full
            transition-all duration-1000 ease-out
            relative
            overflow-hidden
          `}
          style={{ width: `${width}%` }}
        >
          {/* Shine effect */}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer" />
        </div>
      </div>
      {showLabel && <div className={`text-xs ${colors.textMuted} mt-1`}>{percentage}%</div>}
    </div>
  );
};

export default ProgressBar;
