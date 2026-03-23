// @author Nishitha Thatha Anil
/**
 * Utility functions for data formatting
 */

// Format number with commas (e.g., 1234567 -> 1,234,567)
// Strips floating-point precision artifacts (e.g. 2860.30000000000004 → 2860.3)
// before formatting by clamping to 12 significant digits.
export const formatNumber = (num) => {
  if (num === null || num === undefined) return '0';
  const n = parseFloat(parseFloat(num).toPrecision(12));
  return n.toLocaleString();
};

// Format large numbers with K, M, B suffixes (e.g., 1500 -> 1.5K)
export const formatCompactNumber = (num) => {
  if (num === null || num === undefined) return '0';
  const n = parseFloat(parseFloat(num).toPrecision(12));
  if (n >= 1000000000) return (n / 1000000000).toFixed(1) + 'B';
  if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M';
  if (n >= 1000) return (n / 1000).toFixed(1) + 'K';
  return n.toString();
};

// Format date to readable string
export const formatDate = (date, format = 'medium') => {
  if (!date) return '';

  const d = new Date(date);

  if (format === 'short') {
    // MM/DD/YYYY
    return d.toLocaleDateString('en-US');
  } else if (format === 'medium') {
    // Jan 15, 2026
    return d.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } else if (format === 'long') {
    // January 15, 2026
    return d.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  } else if (format === 'time') {
    // 3:45 PM
    return d.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    });
  } else if (format === 'datetime') {
    // Jan 15, 2026 3:45 PM
    return d.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  }

  return d.toLocaleDateString('en-US');
};

// Format relative time (e.g., "2 hours ago", "3 days ago")
export const formatRelativeTime = (date) => {
  if (!date) return '';

  const now = new Date();
  const then = new Date(date);
  const diffMs = now - then;
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHour = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHour / 24);
  const diffWeek = Math.floor(diffDay / 7);
  const diffMonth = Math.floor(diffDay / 30);
  const diffYear = Math.floor(diffDay / 365);

  if (diffYear > 0) return `${diffYear} year${diffYear > 1 ? 's' : ''} ago`;
  if (diffMonth > 0) return `${diffMonth} month${diffMonth > 1 ? 's' : ''} ago`;
  if (diffWeek > 0) return `${diffWeek} week${diffWeek > 1 ? 's' : ''} ago`;
  if (diffDay > 0) return `${diffDay} day${diffDay > 1 ? 's' : ''} ago`;
  if (diffHour > 0) return `${diffHour} hour${diffHour > 1 ? 's' : ''} ago`;
  if (diffMin > 0) return `${diffMin} minute${diffMin > 1 ? 's' : ''} ago`;
  return 'Just now';
};

// Format percentage
export const formatPercentage = (value, decimals = 1) => {
  if (value === null || value === undefined) return '0%';
  return `${value.toFixed(decimals)}%`;
};

// Parse SDG code (e.g., "13.2.2.13005" -> {sdg: 13, target: 2, indicator: 2, challenge: 13005})
export const parseSDGCode = (code) => {
  if (!code) return null;

  const parts = code.split('.');
  if (parts.length !== 4) return null;

  return {
    sdg: parseInt(parts[0]),
    target: parseInt(parts[1]),
    indicator: parseInt(parts[2]),
    challenge: parseInt(parts[3]),
    full: code,
  };
};

// Format SDG code for display
export const formatSDGCode = (code) => {
  if (!code) return '';
  return code.replace(/\./g, ' › ');
};

// Truncate text with ellipsis
export const truncateText = (text, maxLength = 100) => {
  if (!text) return '';
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
};

// Calculate percentage
export const calculatePercentage = (value, total) => {
  if (!total || total === 0) return 0;
  return (value / total) * 100;
};

// Group array by key
export const groupBy = (array, key) => {
  return array.reduce((result, item) => {
    const groupKey = item[key];
    if (!result[groupKey]) {
      result[groupKey] = [];
    }
    result[groupKey].push(item);
    return result;
  }, {});
};

// Sort array by key
export const sortBy = (array, key, order = 'asc') => {
  return [...array].sort((a, b) => {
    if (order === 'asc') {
      return a[key] > b[key] ? 1 : -1;
    }
    return a[key] < b[key] ? 1 : -1;
  });
};

// Debounce function (for search inputs)
export const debounce = (func, wait = 300) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};

// Export data as CSV
export const exportToCSV = (data, filename = 'export.csv') => {
  if (!data || data.length === 0) return;

  // Get headers from first object
  const headers = Object.keys(data[0]);
  const csvHeaders = headers.join(',');

  // Convert data to CSV rows
  const csvRows = data.map((row) =>
    headers.map((header) => JSON.stringify(row[header] || '')).join(','),
  );

  // Combine headers and rows
  const csv = [csvHeaders, ...csvRows].join('\n');

  // Create download link
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  window.URL.revokeObjectURL(url);
};

const formatters = {
  formatNumber,
  formatCompactNumber,
  formatDate,
  formatRelativeTime,
  formatPercentage,
  parseSDGCode,
  formatSDGCode,
  truncateText,
  calculatePercentage,
  groupBy,
  sortBy,
  debounce,
  exportToCSV,
};

export default formatters;
