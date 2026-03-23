// @author Nishitha Thatha Anil
// Dev Tools section configuration.
// All data lives here — add/remove cards and sub-cards without touching JSX.

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:3000';

const DEV_CARDS = [
  {
    key: 'backend',
    icon: '⚡',
    title: 'Backend',
    description: 'API server, routes & health monitoring',
    gradient: 'from-violet-500 to-purple-600',
    hoverShadow: 'hover:shadow-purple-200',
    subCards: [
      {
        key: 'api-docs',
        icon: '📖',
        label: 'API Docs',
        description: 'Interactive documentation & testing',
        href: `${API_BASE}/api/docs`,
      },
      {
        key: 'health',
        icon: '💚',
        label: 'Health Check',
        description: 'Live server & DB status',
        href: `${API_BASE}/health`,
        statusKey: 'health',
      },
      {
        key: 'routes',
        icon: '🔍',
        label: 'Live Routes',
        description: 'All registered endpoints (JSON)',
        href: `${API_BASE}/api/routes`,
      },
      {
        key: 'db-stats-api',
        icon: '📊',
        label: 'DB Stats API',
        description: 'Raw database statistics',
        href: `${API_BASE}/api/db/stats`,
      },
      {
        key: 'load-tester',
        icon: '⚡',
        label: 'Load Tester',
        description: 'Apache Benchmark load testing',
        path: '/load-tester',
      },
    ],
  },
  {
    key: 'analytics',
    icon: '📈',
    title: 'Analytics',
    description: 'Platform insights, SDG data & user stats',
    gradient: 'from-blue-500 to-cyan-500',
    hoverShadow: 'hover:shadow-blue-200',
    subCards: [
      {
        key: 'adv-analytics',
        icon: '⚡',
        label: 'Advanced',
        description: 'SDG impact, cohorts & forecasts',
        path: '/advanced-analytics',
      },
      {
        key: 'user-analytics',
        icon: '👤',
        label: 'Personal',
        description: 'Your SDG rank & progress',
        path: '/user-analytics',
      },
      {
        key: 'leaderboard',
        icon: '🏆',
        label: 'Leaderboard',
        description: 'Top contributors by SDG',
        path: '/leaderboard',
      },
      {
        key: 'sdg-analytics',
        icon: '🎯',
        label: 'SDG Stats',
        description: 'Impact breakdown by goal',
        path: '/analytics',
      },
    ],
  },
  {
    key: 'database',
    icon: '🗄️',
    title: 'Database',
    description: 'Tables, schema, SQL explorer & metrics',
    gradient: 'from-emerald-500 to-teal-600',
    hoverShadow: 'hover:shadow-emerald-200',
    subCards: [
      {
        key: 'db-explorer',
        icon: '🔎',
        label: 'Explorer',
        description: 'Browse tables & preview data',
        path: '/database',
      },
      {
        key: 'db-query',
        icon: '⌨️',
        label: 'SQL Query',
        description: 'Run read-only SQL queries',
        href: `${API_BASE}/api/docs`,
      },
      {
        key: 'db-tables',
        icon: '📋',
        label: 'Tables',
        description: 'Schema, sizes & row counts',
        href: `${API_BASE}/api/db/tables`,
      },
      {
        key: 'db-qstats',
        icon: '📉',
        label: 'Query Stats',
        description: 'Slowest & most-called queries',
        href: `${API_BASE}/api/db/query-stats`,
      },
    ],
  },
];

export default DEV_CARDS;
