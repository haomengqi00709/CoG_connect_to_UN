/**
 * User Analytics + Comparative — barrel re-export.
 * Source split into domain files under controllers/analytics/:
 *   users.ts       — Section 1: activity scores, lifecycle, RFM, personas, influence
 *   comparative.ts — Section 10: percentile rankings, month-over-month
 */
export * from './analytics/users.js';
export * from './analytics/comparative.js';
