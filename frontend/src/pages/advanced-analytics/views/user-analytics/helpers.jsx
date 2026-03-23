// @author Nishitha Thatha Anil
// Pure helper functions for UserPerformanceDashboard — no React dependencies.

/** Initials from a full name or username */
export const initials = (name, username) => {
  if (name) {
    const parts = name.trim().split(/\s+/);
    return parts.length >= 2
      ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
      : parts[0].slice(0, 2).toUpperCase();
  }
  return (username || '?').slice(0, 2).toUpperCase();
};

/** Days since a date string */
export const daysSince = (dateStr) => {
  if (!dateStr) return null;
  const diff = Date.now() - new Date(dateStr).getTime();
  return Math.floor(diff / 86400000);
};

/** Tier label from points percentile */
export const tierFromPercentile = (pct) => {
  const p = parseFloat(pct) || 0;
  if (p >= 90) return { label: 'Top 10% Performer', color: 'from-amber-400 to-yellow-500' };
  if (p >= 75) return { label: 'Top 25% Performer', color: 'from-purple-400 to-purple-600' };
  if (p >= 50) return { label: 'Top 50% Performer', color: 'from-blue-400 to-blue-600' };
  return { label: 'Rising Contributor', color: 'from-green-400 to-emerald-600' };
};

/** Engagement tier colour */
export const tierColor = (tier) => {
  switch ((tier || '').toLowerCase()) {
    case 'power user':
      return {
        bg: 'bg-amber-100 dark:bg-amber-900/30',
        text: 'text-amber-700 dark:text-amber-400',
      };
    case 'active user':
      return {
        bg: 'bg-green-100 dark:bg-green-900/30',
        text: 'text-green-700 dark:text-green-400',
      };
    case 'regular user':
      return { bg: 'bg-blue-100 dark:bg-blue-900/30', text: 'text-blue-700 dark:text-blue-400' };
    case 'casual user':
      return { bg: 'bg-slate-100 dark:bg-slate-700', text: 'text-slate-600 dark:text-slate-300' };
    default:
      return { bg: 'bg-red-100 dark:bg-red-900/30', text: 'text-red-600 dark:text-red-400' };
  }
};

/** Lifecycle alert type */
export const lifecycleAlert = (stage) => {
  switch ((stage || '').toLowerCase()) {
    case 'power user':
    case 'engaged user':
      return {
        type: 'success',
        icon: '🎉',
        title: 'Great work!',
        msg: `You're classified as a ${stage}. Keep up the momentum!`,
      };
    case 'at-risk':
      return {
        type: 'warning',
        icon: '⚠️',
        title: 'Stay active!',
        msg: "You haven't been active recently. Complete a challenge to maintain your streak.",
      };
    case 'churned':
      return {
        type: 'error',
        icon: '🔔',
        title: 'Welcome back!',
        msg: "It's been a while. Jump back in with a quick challenge.",
      };
    case 'new user':
      return {
        type: 'info',
        icon: '👋',
        title: 'Welcome!',
        msg: "You're just getting started. Complete your first challenge to earn SDG points.",
      };
    default:
      return {
        type: 'info',
        icon: '💡',
        title: 'Keep going!',
        msg: 'Complete challenges to improve your rank and earn more points.',
      };
  }
};

export const SDG_COLORS = [
  '#e5243b',
  '#dda63a',
  '#4c9f38',
  '#c5192d',
  '#ff3a21',
  '#26bde2',
  '#fcc30b',
  '#a21942',
  '#fd6925',
  '#dd1367',
  '#fd9d24',
  '#bf8b2e',
  '#3f7e44',
  '#0a97d9',
  '#56c02b',
  '#00689d',
  '#19486a',
];
