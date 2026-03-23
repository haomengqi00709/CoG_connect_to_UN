// @author Nishitha Thatha Anil
/**
 * chartColors.js
 * Single source of truth for all analytics chart colors.
 * Replaces the 42+ inline isDark ternaries scattered across view files.
 */

// Multi-series palette (8 colors, cycles via modulo)
const DARK = [
  '#a78bfa',
  '#34d399',
  '#ec4899',
  '#fbbf24',
  '#60a5fa',
  '#f472b6',
  '#fb923c',
  '#f87171',
];
const LIGHT = [
  '#3b82f6',
  '#10b981',
  '#f59e0b',
  '#7c3aed',
  '#2563eb',
  '#db2777',
  '#ea580c',
  '#ef4444',
];

/** Full palette for the current theme */
export const getSeriesColors = (isDark) => (isDark ? DARK : LIGHT);

/** Single color by index (wraps around) */
export const getSeriesColor = (isDark, idx) => (isDark ? DARK : LIGHT)[idx % DARK.length];

// ── Named single-color helpers ──────────────────────────────────────────────

/** Primary accent — purple (dark) / blue (light) */
export const accent = (isDark) => (isDark ? '#a78bfa' : '#3b82f6');

/** Secondary — emerald (dark) / green (light) */
export const secondary = (isDark) => (isDark ? '#34d399' : '#10b981');

/** Tertiary — pink (dark) / amber (light) */
export const tertiary = (isDark) => (isDark ? '#ec4899' : '#f59e0b');

/** Teal — distinct from secondary */
export const teal = (isDark) => (isDark ? '#14b8a6' : '#0d9488');

/** Amber */
export const amber = (isDark) => (isDark ? '#fbbf24' : '#f59e0b');

/** Danger — rose (dark) / red (light) */
export const danger = (isDark) => (isDark ? '#f87171' : '#ef4444');

/** Orange */
export const orange = (isDark) => (isDark ? '#fb923c' : '#ea580c');

/** Purple */
export const purple = (isDark) => (isDark ? '#8b5cf6' : '#6366f1');

/** Gold */
export const gold = (isDark) => (isDark ? '#fbbf24' : '#d97706');

// ── Alpha fill variants (for area/line fill backgrounds) ────────────────────

export const accentAlpha = (isDark, a = 0.1) =>
  isDark ? `rgba(167,139,250,${a})` : `rgba(59,130,246,${a})`;

export const secondaryAlpha = (isDark, a = 0.1) =>
  isDark ? `rgba(52,211,153,${a})` : `rgba(16,185,129,${a})`;

export const tertiaryAlpha = (isDark, a = 0.1) =>
  isDark ? `rgba(236,72,153,${a})` : `rgba(245,158,11,${a})`;

export const orangeAlpha = (isDark, a = 0.1) =>
  isDark ? `rgba(251,146,60,${a})` : `rgba(234,88,12,${a})`;

export const tealAlpha = (isDark, a = 0.1) =>
  isDark ? `rgba(20,184,166,${a})` : `rgba(13,148,136,${a})`;
