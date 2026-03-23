// @author Nishitha Thatha Anil
import React from 'react';
import { useTheme } from '../../../context/ThemeContext';
import RankBadge from './RankBadge';
import ProgressBar from './ProgressBar';

/**
 * LeaderboardTable Component
 * Displays top contributors with rank, stats, and progress
 */
const LeaderboardTable = ({ data = [] }) => {
  const { colors, isDark } = useTheme();

  if (!data || data.length === 0) {
    return (
      <div className={`text-center py-12 ${colors.textMuted}`}>No leaderboard data available</div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className={`${isDark ? 'bg-white/5' : 'bg-gray-50'}`}>
            <th
              className={`px-6 py-4 text-left text-xs font-semibold ${colors.textMuted} uppercase tracking-wider`}
            >
              Rank
            </th>
            <th
              className={`px-6 py-4 text-left text-xs font-semibold ${colors.textMuted} uppercase tracking-wider`}
            >
              User
            </th>
            <th
              className={`px-6 py-4 text-left text-xs font-semibold ${colors.textMuted} uppercase tracking-wider`}
            >
              SDG Points
            </th>
            <th
              className={`px-6 py-4 text-left text-xs font-semibold ${colors.textMuted} uppercase tracking-wider`}
            >
              Challenges
            </th>
            <th
              className={`px-6 py-4 text-left text-xs font-semibold ${colors.textMuted} uppercase tracking-wider`}
            >
              Completion Rate
            </th>
            <th
              className={`px-6 py-4 text-left text-xs font-semibold ${colors.textMuted} uppercase tracking-wider`}
            >
              Status
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200 dark:divide-white/10">
          {data.map((user, index) => {
            const rank = user.rank || index + 1;
            const isTopThree = rank <= 3;

            return (
              <tr
                key={user.id || index}
                className={`
                  ${isTopThree ? (isDark ? 'bg-yellow-500/5' : 'bg-yellow-50') : ''}
                  hover:${isDark ? 'bg-white/5' : 'bg-gray-50'}
                  transition-colors duration-150
                `}
              >
                {/* Rank */}
                <td className="px-6 py-4 whitespace-nowrap">
                  <RankBadge rank={rank} />
                </td>

                {/* User */}
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center space-x-3">
                    {/* Avatar */}
                    <div
                      className={`
                      w-10 h-10 rounded-full
                      bg-gradient-to-br ${colors.primaryGradient}
                      flex items-center justify-center
                      text-white font-semibold text-sm
                    `}
                    >
                      {user.name?.charAt(0).toUpperCase() || 'U'}
                    </div>
                    {/* Name & Username */}
                    <div>
                      <div className={`text-sm font-semibold ${colors.textPrimary}`}>
                        {user.name || 'Unknown User'}
                      </div>
                      <div className={`text-xs ${colors.textMuted}`}>
                        @{user.username || 'user'}
                      </div>
                    </div>
                  </div>
                </td>

                {/* SDG Points */}
                <td className="px-6 py-4 whitespace-nowrap">
                  <span
                    className={`text-lg font-bold ${isDark ? 'text-blue-400' : 'text-blue-600'}`}
                  >
                    {(user.totalPoints || user.sdgPoints || 0).toLocaleString()}
                  </span>
                </td>

                {/* Challenges */}
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`text-sm ${colors.textPrimary}`}>
                    {user.challengesCompleted || user.completedChallenges || 0}
                  </span>
                </td>

                {/* Completion Rate */}
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="w-32">
                    <ProgressBar
                      percentage={user.completion_rate || 85}
                      color={
                        user.completion_rate >= 90
                          ? 'green'
                          : user.completion_rate >= 70
                            ? 'blue'
                            : 'orange'
                      }
                      showLabel={false}
                    />
                    <div className={`text-xs ${colors.textMuted} mt-1`}>
                      {user.completion_rate || 85}%
                    </div>
                  </div>
                </td>

                {/* Status */}
                <td className="px-6 py-4 whitespace-nowrap">
                  <span
                    className={`
                    px-3 py-1 rounded-full text-xs font-semibold
                    ${
                      rank === 1
                        ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-500/20 dark:text-yellow-300'
                        : rank === 2
                          ? 'bg-gray-100 text-gray-800 dark:bg-gray-500/20 dark:text-gray-300'
                          : rank === 3
                            ? 'bg-orange-100 text-orange-800 dark:bg-orange-500/20 dark:text-orange-300'
                            : 'bg-blue-100 text-blue-800 dark:bg-blue-500/20 dark:text-blue-300'
                    }
                  `}
                  >
                    {rank === 1
                      ? 'Champion'
                      : rank === 2
                        ? 'Expert'
                        : rank === 3
                          ? 'Rising Star'
                          : 'Active'}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default LeaderboardTable;
