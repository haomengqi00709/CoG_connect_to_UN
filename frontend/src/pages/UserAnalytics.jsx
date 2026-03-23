// @author Nishitha Thatha Anil
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import UserPerformanceDashboard from './advanced-analytics/views/user-analytics/UserPerformanceDashboard';
import UserAvatarButton from '../components/advanced-analytics/layout/UserAvatarButton';
import ThemeToggle from '../components/advanced-analytics/layout/ThemeToggle';
import Footer from '../components/common/Footer';

// ── GitHub Dark palette (outer shell) ────────────────────────────────────────
const GH_DARK = {
  bgApp: '#0d1117',
  bgHeader: '#161b22',
  bgContent: '#0d1117',
  border: '#30363d',
  text: '#c9d1d9',
  textMuted: '#8b949e',
  accent: '#58a6ff',
};

// ── Light palette (outer shell) ──────────────────────────────────────────────
const LIGHT = {
  bgApp: '#f9fafb',
  bgHeader: '#ffffff',
  bgContent: '#f9fafb',
  border: '#e5e7eb',
  text: '#111827',
  textMuted: '#6b7280',
  accent: '#2563eb',
};

const UserAnalyticsContent = () => {
  const navigate = useNavigate();
  const { isDark, colors } = useTheme();

  const sh = isDark ? GH_DARK : LIGHT;

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        background: sh.bgApp,
        color: sh.text,
        transition: 'background 0.2s, color 0.2s',
        fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Inter', system-ui, sans-serif",
      }}
    >
      {/* ── Top bar ── */}
      <div
        style={{
          background: sh.bgHeader,
          borderBottom: `1px solid ${sh.border}`,
          padding: '12px 20px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          position: 'sticky',
          top: 0,
          zIndex: 10,
          transition: 'background 0.2s, border-color 0.2s',
        }}
      >
        {/* Left: home button + title */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button
            onClick={() => navigate('/')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              fontSize: 13,
              fontWeight: 500,
              color: sh.textMuted,
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              padding: '4px 8px',
              borderRadius: 4,
              transition: 'color 0.15s',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = sh.accent;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = sh.textMuted;
            }}
          >
            <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
              />
            </svg>
            Home
          </button>

          <div style={{ width: 1, height: 18, background: sh.border }} />

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: 6,
                flexShrink: 0,
                background: isDark
                  ? 'linear-gradient(135deg, #1f6feb, #388bfd)'
                  : 'linear-gradient(135deg, #3b82f6, #6366f1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 16,
              }}
            >
              📊
            </div>
            <div>
              <div style={{ fontSize: 13, fontWeight: 700, color: sh.text, lineHeight: 1.2 }}>
                My Analytics
              </div>
              <div style={{ fontSize: 11, color: sh.textMuted }}>
                Personal performance &amp; SDG impact
              </div>
            </div>
          </div>
        </div>

        {/* Right: theme toggle + avatar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {/* ThemeToggle — same component as AdvancedAnalytics */}
          <ThemeToggle />
          <UserAvatarButton colors={colors} size="md" />
        </div>
      </div>

      {/* ── Main content ── */}
      <main
        style={{ flex: 1, maxWidth: 1280, width: '100%', margin: '0 auto', padding: '28px 24px' }}
      >
        <UserPerformanceDashboard />
      </main>

      <Footer />
    </div>
  );
};

/**
 * User Analytics — standalone page, no sidebar.
 * ThemeProvider is already mounted at the app root.
 */
const UserAnalytics = () => <UserAnalyticsContent />;

export default UserAnalytics;
