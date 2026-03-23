// @author Nishitha Thatha Anil
import React, { createContext, useContext, useState, useEffect } from 'react';

/**
 * Theme Configuration
 * Defines color schemes and styling for light and dark modes
 */
const themeConfig = {
  light: {
    // Backgrounds
    bgPrimary: 'bg-white',
    bgSecondary: 'bg-gray-50',
    bgTertiary: 'bg-gray-100',

    // Text Colors
    textPrimary: 'text-gray-900',
    textSecondary: 'text-gray-600',
    textMuted: 'text-gray-500',

    // Card Styles
    card: 'bg-white border border-gray-200 shadow-sm',
    cardHover: 'hover:shadow-lg hover:border-blue-300',

    // Glass Effect (minimal in light mode)
    glass: 'bg-gray-50/90 backdrop-blur-sm border border-gray-200',

    // Sidebar
    sidebarBg: 'bg-white border-r border-gray-200',
    sidebarItem: 'text-gray-600 hover:bg-gray-100 hover:text-gray-900',
    sidebarItemActive: 'bg-blue-50 text-blue-600 border-l-4 border-blue-600',

    // Header
    headerBg: 'bg-white border-b border-gray-200',

    // Charts
    chartBg: '#ffffff',
    chartGrid: 'rgba(0, 0, 0, 0.05)',
    chartText: '#1f2937',
    chartTooltipBg: 'rgba(255, 255, 255, 0.95)',

    // Buttons
    button: 'bg-blue-600 text-white hover:bg-blue-700',
    buttonSecondary: 'bg-gray-200 text-gray-700 hover:bg-gray-300',

    // Gradients
    primaryGradient: 'from-blue-500 to-blue-600',
    accentGradient: 'from-purple-500 to-pink-500',

    // Inline backgrounds (replaces isDark ternaries in view files)
    inlineCard: 'bg-gray-100',
    inlineCardMd: 'bg-gray-50',
    divider: 'border-gray-200',
    rowDivider: 'border-gray-100',
  },

  dark: {
    // Backgrounds
    bgPrimary: 'bg-slate-900',
    bgSecondary: 'bg-slate-800',
    bgTertiary: 'bg-slate-700',

    // Text Colors
    textPrimary: 'text-slate-100',
    textSecondary: 'text-slate-300',
    textMuted: 'text-slate-400',

    // Card Styles with Glass Morphism
    card: 'bg-white/10 backdrop-blur-md border border-white/20',
    cardHover:
      'hover:bg-white/15 hover:border-purple-400/50 hover:shadow-xl hover:shadow-purple-500/20',

    // Glass Effect (prominent in dark mode)
    glass: 'bg-white/8 backdrop-blur-lg border border-white/12',

    // Sidebar
    sidebarBg: 'bg-white/8 backdrop-blur-lg border-r border-white/12',
    sidebarItem: 'text-slate-300 hover:bg-white/10 hover:text-slate-100',
    sidebarItemActive: 'bg-white/10 text-slate-100 border-l-4 border-purple-400',

    // Header
    headerBg: 'bg-white/8 backdrop-blur-lg border-b border-white/12',

    // Charts
    chartBg: 'rgba(15, 23, 42, 0.9)',
    chartGrid: 'rgba(255, 255, 255, 0.05)',
    chartText: '#f1f5f9',
    chartTooltipBg: 'rgba(15, 23, 42, 0.95)',

    // Buttons
    button: 'bg-purple-600 text-white hover:bg-purple-700',
    buttonSecondary: 'bg-slate-700 text-slate-200 hover:bg-slate-600',

    // Gradients
    primaryGradient: 'from-purple-600 to-pink-600',
    accentGradient: 'from-blue-500 to-purple-600',

    // Inline backgrounds (replaces isDark ternaries in view files)
    inlineCard: 'bg-slate-700/50',
    inlineCardMd: 'bg-slate-800/60',
    divider: 'border-slate-700',
    rowDivider: 'border-slate-700/50',
  },
};

const ThemeContext = createContext();

/**
 * Theme Provider Component
 * Manages theme state and persistence
 */
export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState('light');

  // Initialize theme from localStorage or system preference
  useEffect(() => {
    const savedTheme = localStorage.getItem('advancedAnalyticsTheme');
    if (savedTheme) {
      setTheme(savedTheme);
    } else {
      // Check system preference
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      setTheme(prefersDark ? 'dark' : 'light');
    }
  }, []);

  // Sync Tailwind's dark-mode class on <html> whenever theme changes.
  // Required for Tailwind's class-based dark mode strategy.
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  // Toggle between light and dark
  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    localStorage.setItem('advancedAnalyticsTheme', newTheme);
  };

  // Set specific theme
  const setSpecificTheme = (newTheme) => {
    if (newTheme === 'light' || newTheme === 'dark') {
      setTheme(newTheme);
      localStorage.setItem('advancedAnalyticsTheme', newTheme);
    }
  };

  const value = {
    theme,
    isDark: theme === 'dark',
    isLight: theme === 'light',
    toggleTheme,
    setTheme: setSpecificTheme,
    colors: themeConfig[theme],
  };

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

/**
 * Hook to use theme context
 */
export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
}

export default ThemeContext;
