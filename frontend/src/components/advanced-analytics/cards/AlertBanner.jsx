// @author Nishitha Thatha Anil
import React, { useState } from 'react';
import { useTheme } from '../../../context/ThemeContext';

/**
 * AlertBanner Component
 * Displays success, warning, info, or danger messages
 */
const AlertBanner = ({ type = 'info', title, message, dismissible = false, onDismiss }) => {
  const { isDark } = useTheme();
  const [isVisible, setIsVisible] = useState(true);

  const handleDismiss = () => {
    setIsVisible(false);
    if (onDismiss) onDismiss();
  };

  if (!isVisible) return null;

  // Type-specific styling
  const alertStyles = {
    success: {
      bg: isDark ? 'bg-green-500/10' : 'bg-green-50',
      border: 'border-l-4 border-green-500',
      icon: '✓',
      iconBg: 'bg-green-500',
      text: 'text-green-700',
      textDark: isDark ? 'text-green-300' : 'text-green-700',
    },
    warning: {
      bg: isDark ? 'bg-yellow-500/10' : 'bg-yellow-50',
      border: 'border-l-4 border-yellow-500',
      icon: '⚠️',
      iconBg: 'bg-yellow-500',
      text: 'text-yellow-700',
      textDark: isDark ? 'text-yellow-300' : 'text-yellow-700',
    },
    error: {
      bg: isDark ? 'bg-red-500/10' : 'bg-red-50',
      border: 'border-l-4 border-red-500',
      icon: '✗',
      iconBg: 'bg-red-500',
      text: 'text-red-700',
      textDark: isDark ? 'text-red-300' : 'text-red-700',
    },
    info: {
      bg: isDark ? 'bg-blue-500/10' : 'bg-blue-50',
      border: 'border-l-4 border-blue-500',
      icon: 'ℹ',
      iconBg: 'bg-blue-500',
      text: 'text-blue-700',
      textDark: isDark ? 'text-blue-300' : 'text-blue-700',
    },
  };

  const style = alertStyles[type] || alertStyles.info;

  return (
    <div
      className={`
      ${style.bg}
      ${style.border}
      rounded-lg p-4
      flex items-start space-x-4
      ${isDark ? 'backdrop-blur-md' : ''}
      animate-fadeInDown
    `}
    >
      {/* Icon */}
      <div
        className={`
        w-10 h-10 rounded-full
        ${style.iconBg}
        flex items-center justify-center
        text-white font-bold text-lg
        flex-shrink-0
      `}
      >
        {style.icon}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <h4 className={`font-semibold ${style.textDark} mb-1`}>{title}</h4>
        <p className={`text-sm ${style.textDark} opacity-90`}>{message}</p>
      </div>

      {/* Dismiss Button */}
      {dismissible && (
        <button
          onClick={handleDismiss}
          className={`
            ${style.textDark}
            hover:opacity-70
            transition-opacity
            flex-shrink-0
          `}
          aria-label="Dismiss alert"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>
      )}
    </div>
  );
};

export default AlertBanner;
