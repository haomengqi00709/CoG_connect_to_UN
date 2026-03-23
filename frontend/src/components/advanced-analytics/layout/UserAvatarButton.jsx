// @author Nishitha Thatha Anil
import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';

/**
 * UserAvatarButton
 * Shows avatar + dropdown when authenticated, or a "Log In" button when not.
 * Shared between the advanced-analytics Header and the user-analytics top bar.
 *
 * Props:
 *   colors  — theme color tokens (from useTheme)
 *   size    — 'sm' | 'md' (default 'md')
 */
const UserAvatarButton = ({ colors = {}, size = 'md' }) => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  // Close on outside click
  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const avatarSize = size === 'sm' ? 'w-8 h-8 text-xs' : 'w-10 h-10 text-sm';
  const name = user?.name || user?.username || 'User';
  const initials = name
    .trim()
    .split(/\s+/)
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
  const avatarUrl = user?.avatarUrl || null;

  if (!isAuthenticated || !user) {
    return (
      <button
        onClick={() => navigate('/login')}
        className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold
          bg-gradient-to-r from-blue-500 to-purple-600 text-white
          hover:from-blue-600 hover:to-purple-700
          transition-all duration-200 shadow-sm hover:shadow-md"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
          />
        </svg>
        Log In
      </button>
    );
  }

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        className={`
          flex items-center gap-2.5 px-2 py-1.5 rounded-xl
          ${colors.glass || 'bg-gray-100'}
          hover:bg-white/20 transition-all duration-200
          cursor-pointer
        `}
        title={name}
      >
        {/* Avatar circle */}
        <div
          className={`
          ${avatarSize} rounded-full flex-shrink-0
          bg-gradient-to-br from-blue-500 to-blue-600
          flex items-center justify-center
          text-white font-bold overflow-hidden
          ring-2 ring-white/30
        `}
        >
          {avatarUrl ? (
            <img src={avatarUrl} alt={name} className="w-full h-full object-cover" />
          ) : (
            initials
          )}
        </div>

        {/* Name — hidden on small screens */}
        <div className="hidden xl:block text-left">
          <div
            className={`text-sm font-semibold leading-tight ${colors.textPrimary || 'text-gray-900'}`}
          >
            {name}
          </div>
          <div className={`text-xs leading-tight ${colors.textMuted || 'text-gray-500'}`}>
            {user?.userType || user?.email || 'Member'}
          </div>
        </div>

        {/* Chevron */}
        <svg
          className={`w-3.5 h-3.5 flex-shrink-0 transition-transform duration-200
            ${open ? 'rotate-180' : ''}
            ${colors.textMuted || 'text-gray-400'}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {/* Dropdown */}
      {open && (
        <div
          className={`
          absolute right-0 mt-2 w-52 z-50
          rounded-xl shadow-xl border
          ${colors.card || 'bg-white border-gray-200'}
          overflow-hidden
        `}
        >
          {/* User info header */}
          <div className={`px-4 py-3 border-b ${colors.border || 'border-gray-100'}`}>
            <p
              className={`text-sm font-semibold truncate ${colors.textPrimary || 'text-gray-900'}`}
            >
              {name}
            </p>
            <p className={`text-xs truncate ${colors.textMuted || 'text-gray-500'}`}>
              {user?.email || ''}
            </p>
          </div>

          {/* Menu items */}
          <div className="py-1">
            <button
              onClick={() => {
                setOpen(false);
                navigate(`/profile/${user.id}`);
              }}
              className={`w-full text-left flex items-center gap-3 px-4 py-2.5 text-sm
                ${colors.textSecondary || 'text-gray-700'}
                hover:bg-blue-50 hover:text-blue-600 transition-colors`}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                />
              </svg>
              My Profile
            </button>

            <button
              onClick={() => {
                setOpen(false);
                navigate('/user-analytics');
              }}
              className={`w-full text-left flex items-center gap-3 px-4 py-2.5 text-sm
                ${colors.textSecondary || 'text-gray-700'}
                hover:bg-blue-50 hover:text-blue-600 transition-colors`}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                />
              </svg>
              My Analytics
            </button>

            <button
              onClick={() => {
                setOpen(false);
                navigate('/challenges/my');
              }}
              className={`w-full text-left flex items-center gap-3 px-4 py-2.5 text-sm
                ${colors.textSecondary || 'text-gray-700'}
                hover:bg-blue-50 hover:text-blue-600 transition-colors`}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                />
              </svg>
              My Challenges
            </button>
          </div>

          <div className={`border-t py-1 ${colors.border || 'border-gray-100'}`}>
            <button
              onClick={() => {
                setOpen(false);
                logout();
              }}
              className="w-full text-left flex items-center gap-3 px-4 py-2.5 text-sm
                text-red-600 hover:bg-red-50 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                />
              </svg>
              Log Out
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserAvatarButton;
