// @author Nishitha Thatha Anil
import React, { useState } from 'react';
import { useTheme } from '../../../context/ThemeContext';
import SidebarSection from './SidebarSection';

/**
 * Sidebar Configuration
 * Defines all navigation categories and items
 */
const sidebarConfig = [
  {
    id: 'overview',
    title: 'OVERVIEW',
    icon: '📊',
    count: 4,
    defaultExpanded: true,
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: '📈' },
      { id: 'platform-summary', label: 'Platform Summary', icon: '🌐' },
      { id: 'performance', label: 'Performance Summary', icon: '⚡' },
      { id: 'alerts', label: 'Alerts', icon: '🔔', badge: 4 },
    ],
  },
  {
    id: 'user-analytics',
    title: 'USER ANALYTICS',
    icon: '👥',
    count: 25,
    defaultExpanded: true,
    items: [
      { id: 'user-performance', label: 'User Performance', icon: '🏆' },
      { id: 'engagement', label: 'Engagement Overview', icon: '📊' },
      { id: 'activity-patterns', label: 'Activity Patterns', icon: '📈' },
      { id: 'churn-risk', label: 'Churn Risk', icon: '⚠️' },
      { id: 'retention', label: 'Retention Metrics', icon: '🔄' },
      { id: 'segmentation', label: 'User Segmentation', icon: '🎯' },
      { id: 'cohort-analysis', label: 'Cohort Analysis', icon: '👥' },
      { id: 'user-journey', label: 'User Journey', icon: '🗺️' },
      { id: 'acquisition', label: 'Acquisition Sources', icon: '🔗' },
    ],
  },
  {
    id: 'challenge-analytics',
    title: 'CHALLENGE ANALYTICS',
    icon: '🎯',
    count: 22,
    items: [
      { id: 'completion-rates', label: 'Completion Rates', icon: '✅' },
      { id: 'difficulty-analysis', label: 'Difficulty Analysis', icon: '📊' },
      { id: 'time-analysis', label: 'Time to Complete', icon: '⏱️' },
      { id: 'popularity', label: 'Popularity Rankings', icon: '⭐' },
      { id: 'drop-off', label: 'Drop-off Points', icon: '📉' },
      { id: 'repeatable-analysis', label: 'Repeatable & Featured', icon: '🔁' },
    ],
  },
  {
    id: 'sdg-impact',
    title: 'SDG IMPACT',
    icon: '🌍',
    count: 20,
    items: [
      { id: 'sdg-summary', label: 'SDG Summary', icon: '📋' },
      { id: 'goal-distribution', label: 'Goal Distribution', icon: '📊' },
      { id: 'target-achievement', label: 'Target Achievement', icon: '🎯' },
      { id: 'indicator-achievement', label: 'Indicator Achievement', icon: '📏' },
      { id: 'interconnections', label: 'Interconnections', icon: '🔗' },
      { id: 'impact-timeline', label: 'Impact Over Time', icon: '📈' },
      { id: 'sdg-deep-dive', label: 'SDG Deep Dive', icon: '🔬' },
    ],
  },
  {
    id: 'social-analytics',
    title: 'SOCIAL ANALYTICS',
    icon: '💬',
    count: 17,
    items: [
      { id: 'post-engagement', label: 'Post Engagement', icon: '❤️' },
      { id: 'comment-activity', label: 'Comment Activity', icon: '💬' },
      { id: 'network-graph', label: 'Network Graph', icon: '🔗' },
      { id: 'trending-topics', label: 'Trending Topics', icon: '🔥' },
      { id: 'social-overview', label: 'Social Overview', icon: '📱' },
    ],
  },
  {
    id: 'geographic',
    title: 'GEOGRAPHIC',
    icon: '🗺️',
    count: 12,
    items: [
      { id: 'distribution-map', label: 'Distribution Map', icon: '🗺️' },
      { id: 'by-country', label: 'By Country', icon: '🌎' },
      { id: 'regional-trends', label: 'Regional Trends', icon: '📍' },
    ],
  },
  {
    id: 'predictive',
    title: 'PREDICTIVE',
    icon: '🔮',
    count: 15,
    items: [
      { id: 'forecasting', label: 'Forecasting Models', icon: '📈' },
      { id: 'trend-predictions', label: 'Trend Predictions', icon: '📊' },
      { id: 'risk-alerts', label: 'Risk Alerts', icon: '⚠️' },
    ],
  },
  {
    id: 'temporal',
    title: 'TEMPORAL',
    icon: '📅',
    count: 3,
    items: [{ id: 'temporal-analytics', label: 'Growth & Heatmap', icon: '📈' }],
  },
  {
    id: 'verification',
    title: 'VERIFICATION',
    icon: '✅',
    count: 2,
    items: [{ id: 'verification-quality', label: 'Verification & Quality', icon: '🔍' }],
  },
  {
    id: 'network',
    title: 'NETWORK',
    icon: '🔗',
    count: 2,
    items: [{ id: 'network-analytics', label: 'Network Overview', icon: '🌐' }],
  },
  {
    id: 'comparative',
    title: 'COMPARATIVE',
    icon: '📊',
    count: 2,
    items: [{ id: 'comparative-analytics', label: 'Comparative Analysis', icon: '📈' }],
  },
  {
    id: 'cross-dimensional',
    title: 'CROSS-DIMENSIONAL',
    icon: '🔮',
    count: 2,
    items: [{ id: 'cross-dimensional', label: 'Affinity & Correlations', icon: '🔗' }],
  },
  {
    id: 'experts',
    title: 'EXPERTS & RESEARCH',
    icon: '🎓',
    count: 1,
    items: [{ id: 'expert-contributions', label: 'Expert Contributions', icon: '🏆' }],
  },
  {
    id: 'admin-tools',
    title: 'ADMIN TOOLS',
    icon: '🛠️',
    count: 1,
    items: [{ id: 'admin-tools', label: 'Moderation & Refresh', icon: '⚙️' }],
  },
];

/**
 * Sidebar Component
 * Collapsible navigation sidebar with theme support
 */
const Sidebar = ({ isOpen, onClose, currentView = 'dashboard', onViewChange }) => {
  const { colors, theme } = useTheme();
  const [expandedSections, setExpandedSections] = useState(
    sidebarConfig.filter((section) => section.defaultExpanded).map((section) => section.id),
  );

  const toggleSection = (sectionId) => {
    setExpandedSections((prev) =>
      prev.includes(sectionId) ? prev.filter((id) => id !== sectionId) : [...prev, sectionId],
    );
  };

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && <div className="fixed inset-0 bg-black/50 lg:hidden z-40" onClick={onClose} />}

      {/* Sidebar */}
      <aside
        className={`
          fixed lg:static
          top-0 left-0
          h-screen lg:h-full
          w-72
          ${colors.sidebarBg}
          flex flex-col
          transform transition-transform duration-300 ease-in-out
          ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
          z-50
        `}
      >
        {/* Logo Section — mobile close button only; title removed (shown in Header) */}
        <div className={`flex-shrink-0 ${colors.headerBg} px-4 py-3 lg:hidden`}>
          <div className="flex items-center justify-end">
            {/* Close button for mobile */}
            <button
              onClick={onClose}
              className={`${colors.textSecondary} hover:${colors.textPrimary}`}
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>
        </div>

        {/* Navigation Sections — scrollable */}
        <nav
          className={`flex-1 overflow-y-auto p-4 space-y-2 ${theme === 'dark' ? 'scrollbar-dark' : 'scrollbar-light'}`}
        >
          {sidebarConfig.map((section) => (
            <SidebarSection
              key={section.id}
              section={section}
              isExpanded={expandedSections.includes(section.id)}
              onToggle={() => toggleSection(section.id)}
              currentView={currentView}
              onViewChange={onViewChange}
            />
          ))}
        </nav>

        {/* Footer bar — always visible, never scrolls */}
        <div
          className={`flex-shrink-0 px-4 py-3 border-t ${theme === 'dark' ? 'border-slate-700 bg-slate-900' : 'border-gray-200 bg-white'}`}
        >
          <p className={`text-xs ${colors.textSecondary}`}>v1.0</p>
          <p className={`text-xs ${colors.textSecondary}`}>Designed by Nishitha</p>
        </div>
      </aside>

      {/* Custom Scrollbar Styles */}
      <style>{`
        .scrollbar-light::-webkit-scrollbar {
          width: 6px;
        }
        .scrollbar-light::-webkit-scrollbar-track {
          background: transparent;
        }
        .scrollbar-light::-webkit-scrollbar-thumb {
          background: rgba(0, 0, 0, 0.2);
          border-radius: 3px;
        }
        .scrollbar-light::-webkit-scrollbar-thumb:hover {
          background: rgba(0, 0, 0, 0.3);
        }

        .scrollbar-dark::-webkit-scrollbar {
          width: 6px;
        }
        .scrollbar-dark::-webkit-scrollbar-track {
          background: transparent;
        }
        .scrollbar-dark::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.2);
          border-radius: 3px;
        }
        .scrollbar-dark::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.3);
        }
      `}</style>
    </>
  );
};

export default Sidebar;
