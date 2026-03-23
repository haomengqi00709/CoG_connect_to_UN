// @author Nishitha Thatha Anil
// Developer Tools section — renders on the home page below the main nav cards.
// Self-contained in this folder: to remove it, delete src/components/dev-tools/
// and remove the <DevToolsSection /> line from HomePage.jsx.

import React, { useState } from 'react';
import DevCard from './DevCard';
import useDevToolsStatus from './useDevToolsStatus';
import DEV_CARDS from './devToolsConfig';

// Build a live badge string for each card based on fetched status
function buildBadge(cardKey, status) {
  if (cardKey === 'backend') {
    if (status.health === 'loading') return null;
    if (status.health === 'offline') return '● Offline';
    if (status.routeCount) return `● ${status.routeCount} routes`;
    return '● Online';
  }
  if (cardKey === 'database') {
    if (status.tableCount && status.dbSize) return `${status.tableCount} tables · ${status.dbSize}`;
    if (status.tableCount) return `${status.tableCount} tables`;
  }
  return null;
}

const DevToolsSection = () => {
  const [collapsed, setCollapsed] = useState(false);
  const status = useDevToolsStatus();

  return (
    <div className="w-full max-w-4xl mt-12">
      {/* Section header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-base font-bold text-gray-700 flex items-center gap-2">
            🛠️ Developer Tools
          </h2>
          <p className="text-xs text-gray-400 mt-0.5">
            Quick access to backend, analytics and database tools
          </p>
        </div>
        <button
          onClick={() => setCollapsed((c) => !c)}
          className="flex items-center gap-1 text-xs text-gray-400 hover:text-gray-600 transition-colors"
          aria-label={collapsed ? 'Expand developer tools' : 'Collapse developer tools'}
        >
          {collapsed ? 'Show' : 'Hide'}
          <svg
            className={`w-3.5 h-3.5 transition-transform duration-200 ${collapsed ? '' : 'rotate-180'}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>
      </div>

      {/* Cards */}
      {!collapsed && (
        <div className="flex flex-col sm:flex-row flex-wrap gap-4">
          {DEV_CARDS.map(({ key, ...cardProps }) => (
            <DevCard key={key} {...cardProps} badge={buildBadge(key, status)} status={status} />
          ))}
        </div>
      )}

      {/* Divider */}
      <div className="mt-8 border-t border-gray-100" />
    </div>
  );
};

export default DevToolsSection;
