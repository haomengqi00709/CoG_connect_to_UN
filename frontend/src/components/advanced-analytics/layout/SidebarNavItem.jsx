// @author Nishitha Thatha Anil
import React from 'react';
import { useTheme } from '../../../context/ThemeContext';

/**
 * Sidebar Navigation Item Component
 * Individual clickable navigation item
 */
const SidebarNavItem = ({ item, isActive = false, onClick }) => {
  const { colors } = useTheme();

  const handleClick = () => {
    if (onClick) {
      onClick(item.id);
    }
  };

  return (
    <button
      onClick={handleClick}
      className={`
        w-full px-4 py-2.5 rounded-lg
        flex items-center justify-between
        transition-all duration-200
        ${isActive ? colors.sidebarItemActive : colors.sidebarItem}
        group
      `}
    >
      <div className="flex items-center space-x-3">
        <span className="text-sm">{item.icon}</span>
        <span className="text-sm font-medium">{item.label}</span>
      </div>

      {/* Badge (if exists) */}
      {item.badge && (
        <span
          className={`
          px-2 py-0.5 rounded-full text-xs font-semibold
          bg-red-500 text-white
          animate-pulse
        `}
        >
          {item.badge}
        </span>
      )}
    </button>
  );
};

export default SidebarNavItem;
