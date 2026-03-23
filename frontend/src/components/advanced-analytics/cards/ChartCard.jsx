// @author Nishitha Thatha Anil
import React from 'react';
import { useTheme } from '../../../context/ThemeContext';

/**
 * ChartCard Component
 * Container for charts with header, title, and optional actions
 */
const ChartCard = ({
  title,
  subtitle,
  children,
  actions,
  footer,
  height = '400px',
  className = '',
  nerdPanel,
}) => {
  const { colors, isDark } = useTheme();

  return (
    <div
      className={`
      ${colors.card}
      ${colors.cardHover}
      rounded-2xl p-6
      transition-all duration-300
      ${className}
    `}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div className="flex-1">
          <h3 className={`text-xl font-bold ${colors.textPrimary} mb-1`}>{title}</h3>
          {subtitle && <p className={`text-sm ${colors.textMuted}`}>{subtitle}</p>}
        </div>

        {/* Action Buttons */}
        {actions && <div className="flex items-center space-x-2 ml-4">{actions}</div>}
      </div>

      {/* Nerd Stats panel — rendered between header and chart when provided */}
      {nerdPanel}

      {/* Chart Container */}
      <div style={{ height }} className="relative">
        {children}
      </div>

      {footer && (
        <div className={`mt-4 pt-4 border-t ${isDark ? 'border-white/8' : 'border-black/6'}`}>
          {footer}
        </div>
      )}
    </div>
  );
};

export default ChartCard;
