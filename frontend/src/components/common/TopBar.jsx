// @author Nishitha Thatha Anil
import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import UserAvatarButton from '../advanced-analytics/layout/UserAvatarButton';
import ThemeToggle from '../advanced-analytics/layout/ThemeToggle';

const NAV_LINKS = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/feed', label: 'Feed' },
  { to: '/challenges', label: 'Challenges' },
  { to: '/leaderboard', label: 'Leaderboard' },
  { to: '/analytics', label: 'Analytics' },
  { to: '/api-docs', label: 'API Docs' },
  { to: '/about', label: 'About' },
];

/**
 * TopBar
 *
 * Shared slim top navigation bar used across all main pages.
 * Left:   Home button + page nav links (desktop) / hamburger (mobile)
 * Right:  ThemeToggle + optional extra content + UserAvatarButton
 *
 * Props:
 *   rightContent  ReactNode — optional content before UserAvatarButton (e.g. badge)
 *   minimal       boolean   — hide nav links (used on tool pages)
 */
const TopBar = ({ rightContent, minimal = false }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated } = useAuth();
  const { isDark, colors } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isAdmin = user?.userType === 'ADMIN';
  const isHome = location.pathname === '/';
  const showNav = !isHome && !minimal;

  // ── Conditional colours ───────────────────────────────────────────────────
  const wrapperStyle = isDark
    ? { background: '#161b22', borderBottom: '1px solid #30363d' }
    : { background: '#ffffff', borderBottom: '1px solid #e5e7eb' };

  const mobileMenuStyle = isDark
    ? { background: '#161b22', borderTop: '1px solid #30363d' }
    : { background: '#ffffff', borderTop: '1px solid #f3f4f6' };

  const homeBtnClass = isDark
    ? 'flex items-center gap-2 text-sm font-medium text-gray-400 hover:text-blue-400 transition-colors px-3 py-1.5 rounded-md hover:bg-white/10 mr-2'
    : 'flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-blue-600 transition-colors px-3 py-1.5 rounded-md hover:bg-gray-50 mr-2';

  const dividerClass = isDark
    ? 'hidden md:block w-px h-5 bg-white/15 mr-2'
    : 'hidden md:block w-px h-5 bg-gray-200 mr-2';

  const linkClass = (to) => {
    const active = location.pathname === to;
    if (isDark) {
      return `px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
        active
          ? 'bg-blue-500/20 text-blue-400'
          : 'text-gray-400 hover:text-gray-100 hover:bg-white/10'
      }`;
    }
    return `px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
      active ? 'bg-blue-50 text-blue-600' : 'text-gray-600 hover:text-blue-600 hover:bg-gray-50'
    }`;
  };

  const adminLinkClass = isDark
    ? `px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
        location.pathname.startsWith('/admin')
          ? 'bg-purple-500/20 text-purple-400'
          : 'text-purple-400 hover:bg-purple-500/10'
      }`
    : `px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
        location.pathname.startsWith('/admin')
          ? 'bg-purple-50 text-purple-600'
          : 'text-purple-600 hover:bg-purple-50'
      }`;

  const mobileLinkClass = (to) => {
    const active = location.pathname === to;
    if (isDark) {
      return `block w-full text-left px-3 py-2 rounded-md text-sm font-medium transition-colors ${
        active
          ? 'bg-blue-500/20 text-blue-400'
          : 'text-gray-400 hover:bg-white/10 hover:text-gray-100'
      }`;
    }
    return `block w-full text-left px-3 py-2 rounded-md text-sm font-medium transition-colors ${
      active ? 'bg-blue-50 text-blue-600' : 'text-gray-600 hover:bg-gray-50'
    }`;
  };

  const hamburgerClass = isDark
    ? 'md:hidden p-1.5 text-gray-400 hover:text-gray-200 hover:bg-white/10 rounded-md transition-colors'
    : 'md:hidden p-1.5 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-md transition-colors';

  return (
    <div style={wrapperStyle} className="relative z-30">
      <div className="px-4 py-3 flex items-center justify-between">
        {/* Left: Home + desktop nav links */}
        <div className="flex items-center gap-1">
          <button onClick={() => navigate('/')} className={homeBtnClass}>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
              />
            </svg>
            Home
          </button>

          {showNav && <span className={dividerClass} />}

          {showNav && (
            <nav className="hidden md:flex items-center gap-1">
              {NAV_LINKS.map(({ to, label }) => (
                <button key={to} onClick={() => navigate(to)} className={linkClass(to)}>
                  {label}
                </button>
              ))}
              {isAuthenticated && isAdmin && (
                <>
                  <span
                    className={isDark ? 'w-px h-5 bg-white/15 mx-1' : 'w-px h-5 bg-gray-200 mx-1'}
                  />
                  <button onClick={() => navigate('/admin')} className={adminLinkClass}>
                    👑 Admin
                  </button>
                </>
              )}
            </nav>
          )}
        </div>

        {/* Right: theme toggle + optional extra + avatar + mobile hamburger */}
        <div className="flex items-center gap-2">
          {rightContent}
          <ThemeToggle />
          <UserAvatarButton colors={colors} size="md" />
          {showNav && (
            <button
              onClick={() => setMobileOpen((o) => !o)}
              className={hamburgerClass}
              aria-label="Toggle menu"
            >
              {mobileOpen ? (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              ) : (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                </svg>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Mobile dropdown */}
      {showNav && mobileOpen && (
        <div style={mobileMenuStyle} className="md:hidden px-4 py-2 space-y-1">
          {NAV_LINKS.map(({ to, label }) => (
            <button
              key={to}
              onClick={() => {
                navigate(to);
                setMobileOpen(false);
              }}
              className={mobileLinkClass(to)}
            >
              {label}
            </button>
          ))}
          {isAuthenticated && isAdmin && (
            <button
              onClick={() => {
                navigate('/admin');
                setMobileOpen(false);
              }}
              className={
                isDark
                  ? 'block w-full text-left px-3 py-2 rounded-md text-sm font-medium text-purple-400 hover:bg-purple-500/10 transition-colors'
                  : 'block w-full text-left px-3 py-2 rounded-md text-sm font-medium text-purple-600 hover:bg-purple-50 transition-colors'
              }
            >
              👑 Admin
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default TopBar;
