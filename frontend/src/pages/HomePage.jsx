// @author Nishitha Thatha Anil
import React from 'react';
import { useNavigate } from 'react-router-dom';
import TopBar from '../components/common/TopBar';
import Footer from '../components/common/Footer';
import DevToolsSection from '../components/dev-tools';
import { useTheme } from '../context/ThemeContext';

const cards = [
  {
    key: 'create',
    label: 'Create a Challenge',
    icon: '✨',
    description:
      'Type any real-world action and watch the AI map it to the exact UN SDG indicator — live.',
    path: '/challenges/create',
    gradient: 'from-fuchsia-500 to-purple-600',
  },
  {
    key: 'challenges',
    label: 'SDG Challenges',
    icon: '🎯',
    description:
      'Browse challenges and see the specific UN indicator each one maps to — then join and take action.',
    path: '/challenges',
    gradient: 'from-teal-500 to-emerald-500',
  },
  {
    key: 'legacy',
    label: 'SDG Website',
    icon: '🌍',
    description: 'Original SDG Impact Dashboard with challenges, community, and leaderboard.',
    path: '/dashboard',
    gradient: 'from-blue-500 to-cyan-500',
  },
  {
    key: 'advanced',
    label: 'Advanced Analytics',
    icon: '⚡',
    description:
      'Deep-dive analytics: SDG impact, user cohorts, network analysis, forecasting, and more.',
    path: '/advanced-analytics',
    gradient: 'from-purple-500 to-pink-500',
  },
  {
    key: 'user',
    label: 'User Analytics',
    icon: '👤',
    description:
      'Your personal SDG points, rank, percentile, engagement health and recommended challenges.',
    path: '/user-analytics',
    gradient: 'from-emerald-500 to-teal-500',
  },
  {
    key: 'database',
    label: 'Database Explorer',
    icon: '🗄️',
    description:
      'Browse tables, inspect schema, check row counts, and run read-only SQL queries against the live database.',
    path: '/database',
    gradient: 'from-indigo-500 to-violet-600',
  },
];

const DARK = {
  page: { background: '#0d1117', minHeight: '100vh', display: 'flex', flexDirection: 'column' },
  heading: { color: '#c9d1d9' },
  subheading: { color: '#8b949e' },
  card: { background: '#161b22', border: '1px solid #30363d', color: '#c9d1d9' },
  cardDesc: { color: '#8b949e' },
  sitemapLink: { color: '#8b949e' },
};

const LIGHT = {
  page: { background: '#f9fafb', minHeight: '100vh', display: 'flex', flexDirection: 'column' },
  heading: { color: '#111827' },
  subheading: { color: '#6b7280' },
  card: { background: '#ffffff', border: '1px solid #f3f4f6', color: '#111827' },
  cardDesc: { color: '#6b7280' },
  sitemapLink: { color: '#9ca3af' },
};

const HomePage = () => {
  const navigate = useNavigate();
  const { isDark } = useTheme();
  const s = isDark ? DARK : LIGHT;

  return (
    <div style={s.page}>
      <TopBar />

      {/* Centered content */}
      <div className="flex-1 flex flex-col items-center justify-center px-6">
        {/* Header */}
        <div className="text-center mb-12">
          <img
            src="/favicon_io/android-chrome-192x192.png"
            alt="SDG Impact"
            className="w-16 h-16 mb-4 mx-auto"
          />
          <h1 className="text-4xl font-bold mb-2" style={s.heading}>
            SDG Impact Platform
          </h1>
          <p className="text-lg" style={s.subheading}>
            Choose a section to get started
          </p>
        </div>

        {/* Cards */}
        <div className="flex flex-col sm:flex-row flex-wrap gap-6 w-full max-w-4xl justify-center">
          {cards.map((card) => (
            <button
              key={card.key}
              onClick={() => navigate(card.path)}
              style={s.card}
              className={`
                flex-1 flex flex-col items-center text-center
                rounded-2xl p-8
                shadow-md hover:shadow-xl
                transition-all duration-200
                hover:-translate-y-1
                cursor-pointer
              `}
            >
              <div
                className={`
                w-16 h-16 rounded-2xl mb-4
                bg-gradient-to-br ${card.gradient}
                flex items-center justify-center
                text-3xl shadow-md
              `}
              >
                {card.icon}
              </div>
              <h2 className="text-xl font-bold mb-2">{card.label}</h2>
              <p className="text-sm leading-relaxed" style={s.cardDesc}>
                {card.description}
              </p>
            </button>
          ))}
        </div>

        {/* Site Map quick link */}
        <div className="mt-8 text-center">
          <a
            href="/sitemap.html"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm transition-colors hover:text-blue-500"
            style={s.sitemapLink}
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"
              />
            </svg>
            View full site map
          </a>
        </div>

        {/* Developer Tools */}
        <DevToolsSection />
      </div>
      <Footer />
    </div>
  );
};

export default HomePage;
