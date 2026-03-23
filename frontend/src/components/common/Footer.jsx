// @author Nishitha Thatha Anil
import React from 'react';
import { NavLink } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';

/**
 * Common site footer — shown on all pages.
 * Adapts to light / dark mode via ThemeContext.
 * Accepts an optional `isDark` prop to force dark style
 * (used by pages with their own dark CSS that don't use ThemeContext).
 */
const Footer = ({ isDark: isDarkProp }) => {
  // Fall back gracefully if rendered outside ThemeProvider
  let ctxDark = false;
  try {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    const { isDark } = useTheme();
    ctxDark = isDark;
  } catch (_) {}

  const dark = isDarkProp !== undefined ? isDarkProp : ctxDark;

  const s = dark
    ? {
        footer: { background: '#161b22', borderTop: '1px solid #30363d' },
        brand: { color: '#c9d1d9', fontWeight: 600, fontSize: 14 },
        sub: { color: '#8b949e', fontSize: 12, marginTop: 2 },
        link: { color: '#8b949e', fontSize: 14, textDecoration: 'none', transition: 'color .15s' },
        linkHover: '#58a6ff',
        badge: { color: '#6e7681', fontSize: 12 },
      }
    : {
        footer: { background: '#ffffff', borderTop: '1px solid #e5e7eb' },
        brand: { color: '#1f2937', fontWeight: 600, fontSize: 14 },
        sub: { color: '#6b7280', fontSize: 12, marginTop: 2 },
        link: { color: '#4b5563', fontSize: 14, textDecoration: 'none', transition: 'color .15s' },
        linkHover: '#2563eb',
        badge: { color: '#9ca3af', fontSize: 12 },
      };

  const linkProps = (extraStyle = {}) => ({
    style: { ...s.link, ...extraStyle },
    onMouseEnter: (e) => {
      e.currentTarget.style.color = s.linkHover;
    },
    onMouseLeave: (e) => {
      e.currentTarget.style.color = s.link.color;
    },
  });

  const extIcon = (
    <svg
      width="11"
      height="11"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
      style={{ opacity: 0.5, flexShrink: 0 }}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
      />
    </svg>
  );

  return (
    <footer style={{ ...s.footer, marginTop: 48 }}>
      <div style={{ maxWidth: 1280, margin: '0 auto', padding: '20px 24px' }}>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 16,
          }}
        >
          {/* Branding */}
          <div>
            <p style={s.brand}>SDG Impact Dashboard</p>
            <p style={s.sub}>Measuring community impact on Sustainable Development Goals</p>
          </div>

          {/* Links */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px 24px', alignItems: 'center' }}>
            <NavLink to="/about" {...linkProps()}>
              About
            </NavLink>
            <NavLink to="/analytics" {...linkProps()}>
              Analytics
            </NavLink>
            <NavLink to="/database" {...linkProps()}>
              Database Explorer
            </NavLink>
            <a
              href="/sitemap.html"
              target="_blank"
              rel="noopener noreferrer"
              {...linkProps({ display: 'flex', alignItems: 'center', gap: 4 })}
            >
              Site Map {extIcon}
            </a>
            <a
              href={`${import.meta.env.VITE_API_BASE || 'http://localhost:3000'}/api/docs`}
              target="_blank"
              rel="noopener noreferrer"
              {...linkProps({ display: 'flex', alignItems: 'center', gap: 4 })}
            >
              API Docs {extIcon}
            </a>
          </div>

          {/* SDG badge */}
          <div style={s.badge}>
            <span>🌍 17 SDGs · 2030 Agenda</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
