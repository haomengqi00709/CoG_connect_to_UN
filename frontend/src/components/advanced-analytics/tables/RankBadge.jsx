// @author Nishitha Thatha Anil
import React from 'react';

/**
 * RankBadge Component
 * Displays rank with special styling for top 3
 */
const RankBadge = ({ rank }) => {
  const getRankStyle = () => {
    switch (rank) {
      case 1:
        return {
          bg: 'bg-gradient-to-br from-yellow-400 to-yellow-600',
          text: 'text-white',
          emoji: '🥇',
        };
      case 2:
        return {
          bg: 'bg-gradient-to-br from-gray-300 to-gray-500',
          text: 'text-white',
          emoji: '🥈',
        };
      case 3:
        return {
          bg: 'bg-gradient-to-br from-orange-400 to-orange-600',
          text: 'text-white',
          emoji: '🥉',
        };
      default:
        return {
          bg: 'bg-gray-200 dark:bg-white/10',
          text: 'text-gray-700 dark:text-gray-300',
          emoji: null,
        };
    }
  };

  const style = getRankStyle();

  return (
    <div className="flex items-center space-x-2">
      {style.emoji && <span className="text-2xl">{style.emoji}</span>}
      <div
        className={`
        w-10 h-10 rounded-full
        ${style.bg}
        ${style.text}
        flex items-center justify-center
        font-bold text-sm
        shadow-md
      `}
      >
        #{rank}
      </div>
    </div>
  );
};

export default RankBadge;
