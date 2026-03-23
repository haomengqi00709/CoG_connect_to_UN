// @author Nishitha Thatha Anil
import React, { useEffect, useState } from 'react';
import { useTheme } from '../../../context/ThemeContext';

/**
 * StatCard Component
 * Displays animated statistics with icon, value, trend, and glass morphism effect
 */
const StatCard = ({
  icon,
  label,
  value,
  trend,
  trendValue,
  description,
  color = 'blue',
  delay = 0,
}) => {
  const { colors, isDark } = useTheme();
  const numericValue = typeof value === 'number' && isFinite(value) ? value : null;
  const [displayValue, setDisplayValue] = useState(numericValue ?? value);

  // Animate number counting only for finite numeric values
  useEffect(() => {
    if (numericValue === null) {
      setDisplayValue(value);
      return;
    }
    const duration = 2000;
    const steps = 60;
    const increment = numericValue / steps;
    let current = 0;
    let step = 0;

    const timer = setInterval(() => {
      step++;
      current += increment;
      if (step >= steps) {
        setDisplayValue(numericValue);
        clearInterval(timer);
      } else {
        setDisplayValue(Math.floor(current));
      }
    }, duration / steps);

    return () => clearInterval(timer);
  }, [value, numericValue]);

  // Color mappings
  const colorMap = {
    blue: {
      icon: 'text-blue-500',
      iconBg: 'bg-blue-500/10',
      trendUp: 'bg-blue-100 text-blue-700',
      trendDown: 'bg-red-100 text-red-700',
    },
    green: {
      icon: 'text-green-500',
      iconBg: 'bg-green-500/10',
      trendUp: 'bg-green-100 text-green-700',
      trendDown: 'bg-red-100 text-red-700',
    },
    purple: {
      icon: 'text-purple-500',
      iconBg: 'bg-purple-500/10',
      trendUp: 'bg-purple-100 text-purple-700',
      trendDown: 'bg-red-100 text-red-700',
    },
    orange: {
      icon: 'text-orange-500',
      iconBg: 'bg-orange-500/10',
      trendUp: 'bg-orange-100 text-orange-700',
      trendDown: 'bg-red-100 text-red-700',
    },
  };

  const selectedColor = colorMap[color] || colorMap.blue;
  const isPositiveTrend = trend === 'up';

  return (
    <div
      className={`
        ${colors.card}
        ${colors.cardHover}
        rounded-2xl p-6
        transition-all duration-300
        transform hover:scale-105 hover:-translate-y-1
        relative overflow-hidden
        group
        animate-fadeInUp
      `}
      style={{
        animationDelay: `${delay}ms`,
        animationFillMode: 'backwards',
      }}
    >
      {/* Top accent line */}
      <div
        className={`
        absolute top-0 left-0 right-0 h-1
        bg-gradient-to-r ${colors.primaryGradient}
        opacity-0 group-hover:opacity-100
        transition-opacity duration-300
      `}
      />

      {/* Header with Icon and Trend */}
      <div className="flex items-center justify-between mb-4">
        {/* Icon */}
        <div
          className={`
          w-12 h-12 rounded-xl
          ${selectedColor.iconBg}
          ${selectedColor.icon}
          flex items-center justify-center
          text-2xl
          transition-transform duration-300
          group-hover:scale-110
        `}
        >
          {icon}
        </div>

        {/* Trend Badge */}
        {trendValue && (
          <div
            className={`
            px-3 py-1 rounded-full text-sm font-semibold
            flex items-center space-x-1
            ${isPositiveTrend ? selectedColor.trendUp : selectedColor.trendDown}
            ${isDark ? 'backdrop-blur-sm' : ''}
          `}
          >
            <svg
              className={`w-4 h-4 ${isPositiveTrend ? '' : 'rotate-180'}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 10l7-7m0 0l7 7m-7-7v18"
              />
            </svg>
            <span>{trendValue}</span>
          </div>
        )}
      </div>

      {/* Label */}
      <div className={`text-sm font-medium ${colors.textMuted} mb-2`}>{label}</div>

      {/* Value */}
      <div className={`text-4xl font-bold ${colors.textPrimary} mb-2`}>
        {typeof displayValue === 'number' ? displayValue.toLocaleString() : displayValue}
      </div>

      {/* Description */}
      {description && <div className={`text-xs ${colors.textMuted}`}>{description}</div>}
    </div>
  );
};

export default StatCard;
