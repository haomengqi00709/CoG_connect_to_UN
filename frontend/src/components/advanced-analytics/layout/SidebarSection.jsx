// @author Nishitha Thatha Anil
import React from 'react';
import { useTheme } from '../../../context/ThemeContext';
import SidebarNavItem from './SidebarNavItem';

/**
 * Sidebar Section Component
 * Expandable/collapsible navigation section
 */
const SidebarSection = ({ section, isExpanded, onToggle, currentView, onViewChange }) => {
  const { colors } = useTheme();

  return (
    <div className="mb-2">
      {/* Section Header */}
      <button
        onClick={onToggle}
        className={`
          w-full px-4 py-3 rounded-lg
          flex items-center justify-between
          ${colors.textMuted} hover:${colors.textSecondary}
          transition-all duration-200
          group
        `}
      >
        <div className="flex items-center space-x-2">
          <span className="text-lg">{section.icon}</span>
          <span className="text-xs font-semibold tracking-wider">{section.title}</span>
        </div>
        <div className="flex items-center space-x-2">
          {/* Item Count Badge */}
          <span
            className={`
            px-2 py-0.5 rounded-full text-xs font-medium
            ${colors.glass}
          `}
          >
            {section.count}
          </span>
          {/* Expand/Collapse Icon */}
          <svg
            className={`w-4 h-4 transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </button>

      {/* Section Items */}
      <div
        className={`
          overflow-hidden transition-all duration-300 ease-in-out
          ${isExpanded ? 'max-h-[2000px] opacity-100' : 'max-h-0 opacity-0'}
        `}
      >
        <div className="mt-1 space-y-1">
          {section.items.map((item) => (
            <SidebarNavItem
              key={item.id}
              item={item}
              isActive={currentView === item.id}
              onClick={onViewChange}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default SidebarSection;
