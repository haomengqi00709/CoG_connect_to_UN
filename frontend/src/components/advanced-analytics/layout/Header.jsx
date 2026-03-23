// @author Nishitha Thatha Anil
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../../../context/ThemeContext';
import ThemeToggle from './ThemeToggle';
import UserAvatarButton from './UserAvatarButton';

/**
 * Header Component
 * Top navigation bar with search, user menu, and theme toggle
 */
const Header = ({ onMenuClick }) => {
  const { colors } = useTheme();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <header
      className={`
      sticky top-0 z-30
      ${colors.headerBg}
      h-20
      px-6
      flex items-center justify-between
      transition-colors duration-200
    `}
    >
      {/* Left Section */}
      <div className="flex items-center space-x-4">
        {/* Home Button */}
        <button
          onClick={() => navigate('/')}
          className={`
            flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium
            ${colors.glass}
            ${colors.textSecondary}
            hover:${colors.textPrimary}
            transition-colors duration-200
          `}
          title="Back to Home"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
            />
          </svg>
          <span className="hidden sm:inline">Home</span>
        </button>

        {/* Mobile Menu Button */}
        <button
          onClick={onMenuClick}
          className={`lg:hidden ${colors.textSecondary} hover:${colors.textPrimary} transition-colors`}
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 6h16M4 12h16M4 18h16"
            />
          </svg>
        </button>

        {/* Page Title */}
        <div>
          <h1 className={`text-2xl font-bold ${colors.textPrimary}`}>Dashboard Overview</h1>
          <p className={`text-sm ${colors.textMuted} mt-0.5`}>Real-time analytics and insights</p>
        </div>
      </div>

      {/* Right Section */}
      <div className="flex items-center space-x-4">
        {/* Search Box */}
        <div className="hidden md:block relative">
          <input
            type="text"
            placeholder="Search analytics..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={`
              w-80 px-4 py-2.5 pl-10 rounded-lg
              ${colors.glass}
              ${colors.textPrimary}
              placeholder-gray-400
              focus:outline-none focus:ring-2 focus:ring-blue-500
              transition-all duration-200
            `}
          />
          <svg
            className={`absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 ${colors.textMuted}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
        </div>

        {/* Theme Toggle */}
        <ThemeToggle />

        {/* Notifications */}
        <button
          className={`
            relative p-2 rounded-lg
            ${colors.glass}
            ${colors.textSecondary}
            hover:${colors.textPrimary}
            transition-colors duration-200
          `}
          title="Notifications"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
            />
          </svg>
          <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full animate-pulse" />
        </button>

        {/* User Avatar / Login */}
        <UserAvatarButton colors={colors} />
      </div>
    </header>
  );
};

export default Header;
