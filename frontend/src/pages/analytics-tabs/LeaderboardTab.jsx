import React from 'react';
import NerdPanel from '../../components/common/NerdPanel';
import useNerdStats from '../../hooks/useNerdStats';

/**
 * Leaderboard Tab
 * Top contributors ranked by total SDG points
 * @author Nishitha Thatha Anil
 */
const LeaderboardTab = ({ leaderboard }) => {
  const { isNerdMode } = useNerdStats();

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden relative">
      <div className="p-6 border-b border-gray-200">
        <h2 className="text-xl font-bold text-gray-900">Top Contributors</h2>
        <p className="text-sm text-gray-600 mt-1">Users ranked by total SDG points earned</p>
      </div>
      {isNerdMode && (
        <div className="px-6 pt-4">
          <NerdPanel
            info={{
              title: 'User Leaderboard',
              endpoint: '/api/dashboard/leaderboard',
              params: { limit: 10 },
              description:
                'Reads from vw_user_leaderboard view which aggregates sdg_points, challenge completions, and SDGs contributed per user. Data fetched by parent Analytics.jsx on mount.',
              sql: `-- Backing view (vw_user_leaderboard)
SELECT
  u.id,
  u.name,
  u.username,
  u.sdgPoints            AS total_points,
  u.userType,
  COUNT(uc.id)            AS challenges_completed,
  COUNT(DISTINCT m.sdgId) AS sdgs_contributed,
  RANK() OVER (ORDER BY u.sdgPoints DESC) AS rank
FROM "User" u
LEFT JOIN "UserChallenge" uc
       ON uc.userId = u.id AND uc.completed = true
LEFT JOIN "ChallengeSdgMapping" m
       ON m.challengeId = uc.challengeId AND m.isPrimary = true
GROUP BY u.id, u.name, u.username, u.sdgPoints, u.userType
ORDER BY total_points DESC
LIMIT $1`,
              sqlParams: [10],
            }}
            cacheHeader="public, max-age=60, stale-while-revalidate=300"
          />
        </div>
      )}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Rank
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                User
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Points
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Challenges
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                SDGs
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {leaderboard.length > 0 ? (
              leaderboard.map((user, index) => (
                <tr
                  key={user.username}
                  className={`${index < 3 ? 'bg-yellow-50' : ''} hover:bg-gray-50 transition-colors`}
                >
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      {index === 0 && <span className="text-2xl mr-2">🥇</span>}
                      {index === 1 && <span className="text-2xl mr-2">🥈</span>}
                      {index === 2 && <span className="text-2xl mr-2">🥉</span>}
                      <span className="text-lg font-medium text-gray-900">#{user.rank}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{user.name}</div>
                      <div className="text-sm text-gray-500">@{user.username}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-lg font-bold text-blue-600">
                      {user.totalPoints?.toLocaleString()}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-sm text-gray-900">{user.uniqueChallengesCompleted}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
                      {user.sdgsContributedTo} SDGs
                    </span>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5" className="px-6 py-8 text-center text-gray-500">
                  No leaderboard data available
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default LeaderboardTab;
