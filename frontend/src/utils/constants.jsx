// @author Nishitha Thatha Anil
// Official UN SDG Colors
export const SDG_COLORS = {
  1: '#E5243B', // No Poverty
  2: '#DDA63A', // Zero Hunger
  3: '#4C9F38', // Good Health and Well-being
  4: '#C5192D', // Quality Education
  5: '#FF3A21', // Gender Equality
  6: '#26BDE2', // Clean Water and Sanitation
  7: '#FCC30B', // Affordable and Clean Energy
  8: '#A21942', // Decent Work and Economic Growth
  9: '#FD6925', // Industry, Innovation and Infrastructure
  10: '#DD1367', // Reduced Inequalities
  11: '#FD9D24', // Sustainable Cities and Communities
  12: '#BF8B2E', // Responsible Consumption and Production
  13: '#3F7E44', // Climate Action
  14: '#0A97D9', // Life Below Water
  15: '#56C02B', // Life on Land
  16: '#00689D', // Peace, Justice and Strong Institutions
  17: '#19486A', // Partnerships for the Goals
};

// SDG Names
export const SDG_NAMES = {
  1: 'No Poverty',
  2: 'Zero Hunger',
  3: 'Good Health and Well-being',
  4: 'Quality Education',
  5: 'Gender Equality',
  6: 'Clean Water and Sanitation',
  7: 'Affordable and Clean Energy',
  8: 'Decent Work and Economic Growth',
  9: 'Industry, Innovation and Infrastructure',
  10: 'Reduced Inequalities',
  11: 'Sustainable Cities and Communities',
  12: 'Responsible Consumption and Production',
  13: 'Climate Action',
  14: 'Life Below Water',
  15: 'Life on Land',
  16: 'Peace, Justice and Strong Institutions',
  17: 'Partnerships for the Goals',
};

// Challenge Difficulty Levels
export const DIFFICULTY_LEVELS = {
  EASY: 'Easy',
  MODERATE: 'Moderate',
  DIFFICULT: 'Difficult',
};

// Difficulty Colors
export const DIFFICULTY_COLORS = {
  Easy: '#4CAF50', // Green
  Moderate: '#FFC107', // Amber
  Difficult: '#F44336', // Red
};

// App Routes
export const ROUTES = {
  HOME: '/',
  DASHBOARD: '/dashboard',
  SDG_DETAIL: '/sdg/:id',
  ANALYTICS: '/analytics',
  CHALLENGES: '/challenges',
  CHALLENGE_DETAIL: '/challenge/:id',
};

// Date Formats
export const DATE_FORMATS = {
  DISPLAY: 'MMM DD, YYYY',
  API: 'YYYY-MM-DD',
  TIMESTAMP: 'YYYY-MM-DD HH:mm:ss',
};

// Chart Colors (for various chart types)
export const CHART_COLORS = [
  '#667eea',
  '#764ba2',
  '#f093fb',
  '#4facfe',
  '#43e97b',
  '#fa709a',
  '#fee140',
  '#30cfd0',
];

// API Status
export const API_STATUS = {
  IDLE: 'idle',
  LOADING: 'loading',
  SUCCESS: 'success',
  ERROR: 'error',
};

// Pagination
export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 20,
  PAGE_SIZE_OPTIONS: [10, 20, 50, 100],
};

// Export format types
export const EXPORT_FORMATS = {
  CSV: 'csv',
  JSON: 'json',
  PDF: 'pdf',
};

// Time ranges for analytics
export const TIME_RANGES = {
  LAST_7_DAYS: 'last_7_days',
  LAST_30_DAYS: 'last_30_days',
  LAST_3_MONTHS: 'last_3_months',
  LAST_6_MONTHS: 'last_6_months',
  LAST_YEAR: 'last_year',
  ALL_TIME: 'all_time',
  CUSTOM: 'custom',
};

// Chart Types
export const CHART_TYPES = {
  BAR: 'bar',
  LINE: 'line',
  PIE: 'pie',
  DOUGHNUT: 'doughnut',
  RADAR: 'radar',
};

const constants = {
  SDG_COLORS,
  SDG_NAMES,
  DIFFICULTY_LEVELS,
  DIFFICULTY_COLORS,
  ROUTES,
  DATE_FORMATS,
  CHART_COLORS,
  API_STATUS,
  PAGINATION,
  EXPORT_FORMATS,
  TIME_RANGES,
  CHART_TYPES,
};

export default constants;
