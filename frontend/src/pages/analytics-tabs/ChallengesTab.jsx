import React from 'react';
import BarChart from '../../components/charts/BarChart';
import ScatterChart from '../../components/charts/ScatterChart';
import NerdPanel from '../../components/common/NerdPanel';
import useNerdStats from '../../hooks/useNerdStats';

/**
 * Challenges Tab
 * Cost-effectiveness scatter plot, top challenges bar chart, and performance list
 * @author Nishitha Thatha Anil
 */
const ChallengesTab = ({ topChallenges, costEffectiveness }) => {
  const { isNerdMode } = useNerdStats();

  const getTopChallengesChartData = () => {
    if (!topChallenges.length) return null;

    return {
      labels: topChallenges.map((c) =>
        c.title.length > 30 ? c.title.substring(0, 30) + '...' : c.title,
      ),
      datasets: [
        {
          label: 'Completions',
          data: topChallenges.map((c) => c.completionCount),
          backgroundColor: 'rgba(59, 130, 246, 0.8)',
          borderColor: 'rgb(59, 130, 246)',
          borderWidth: 1,
        },
      ],
    };
  };

  const getCostEffectivenessChartData = () => {
    if (!costEffectiveness.length) return null;

    const validChallenges = costEffectiveness.filter(
      (c) => c.estimatedCost > 0 && c.completions > 0,
    );

    if (!validChallenges.length) return null;

    const maxImpact = Math.max(...validChallenges.map((c) => parseFloat(c.totalImpact) || 1));

    return {
      datasets: [
        {
          label: 'Challenges',
          data: validChallenges.map((challenge) => ({
            x: parseFloat(challenge.estimatedCost),
            y: parseInt(challenge.completions),
            r: Math.max(5, ((parseFloat(challenge.totalImpact) || 0) / maxImpact) * 30),
            title: challenge.title,
            points: challenge.points,
            totalImpact: challenge.totalImpact,
            pointsPerDollar: challenge.pointsPerDollar,
            completionsPerDollar: challenge.completionsPerDollar,
          })),
          backgroundColor: 'rgba(59, 130, 246, 0.6)',
          borderColor: 'rgb(59, 130, 246)',
          borderWidth: 2,
        },
      ],
    };
  };

  const topChallengesData = getTopChallengesChartData();
  const costEffData = getCostEffectivenessChartData();

  return (
    <div className="space-y-6">
      {/* Cost-Effectiveness Scatter Plot */}
      {costEffData && (
        <div className="bg-white rounded-lg shadow-md p-6 relative">
          <h2 className="text-xl font-bold text-gray-900 mb-2">
            Challenge Cost-Effectiveness Analysis
          </h2>
          <p className="text-sm text-gray-600 mb-4">
            Scatter plot showing relationship between challenge cost (X-axis) and completions
            (Y-axis). Bubble size represents total impact value. Identifies best ROI challenges.
          </p>
          {isNerdMode && (
            <NerdPanel
              info={{
                title: 'Cost-Effectiveness Analysis',
                endpoint: '/api/analytics/challenges/cost-effectiveness',
                params: {},
                description:
                  'Joins challenges with completed user_challenges to calculate completions_per_dollar and points_per_dollar ROI metrics. Data fetched by parent Analytics.jsx on mount.',
                sql: `SELECT
  c.id,
  c.title,
  c.estimatedCost,
  c.points,
  COUNT(uc.id) FILTER (WHERE uc.completed = true)  AS completions,
  SUM(uc.quantity)                                  AS total_impact,
  ROUND(
    c.points::numeric / NULLIF(c.estimatedCost, 0), 2
  )                                                 AS points_per_dollar,
  ROUND(
    COUNT(uc.id) FILTER (WHERE uc.completed = true)::numeric
    / NULLIF(c.estimatedCost, 0), 2
  )                                                 AS completions_per_dollar
FROM "Challenge" c
LEFT JOIN "UserChallenge" uc ON c.id = uc.challengeId
WHERE c.estimated_cost IS NOT NULL
  AND c.estimatedCost > 0
GROUP BY c.id, c.title, c.estimated_cost, c.points
ORDER BY completions_per_dollar DESC NULLS LAST`,
                sqlParams: [],
              }}
              cacheHeader="public, max-age=300, stale-while-revalidate=3600"
            />
          )}
          <div style={{ height: '500px' }}>
            <ScatterChart
              data={costEffData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: { display: false },
                  tooltip: {
                    callbacks: {
                      title: function (context) {
                        return context[0].raw.title || 'Challenge';
                      },
                      label: function (context) {
                        const d = context.raw;
                        return [
                          `Cost: $${d.x.toLocaleString()}`,
                          `Completions: ${d.y}`,
                          `Impact: ${d.totalImpact || 0}`,
                          `Points: ${d.points}`,
                          `ROI: ${d.completionsPerDollar || 0} completions/$`,
                        ];
                      },
                    },
                  },
                },
                scales: {
                  x: {
                    type: 'linear',
                    position: 'bottom',
                    beginAtZero: true,
                    title: {
                      display: true,
                      text: 'Estimated Cost ($)',
                      font: { size: 14, weight: 'bold' },
                    },
                    ticks: {
                      callback: function (value) {
                        return '$' + value.toLocaleString();
                      },
                    },
                  },
                  y: {
                    beginAtZero: true,
                    title: {
                      display: true,
                      text: 'Number of Completions',
                      font: { size: 14, weight: 'bold' },
                    },
                  },
                },
              }}
            />
          </div>
          <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div className="p-3 bg-green-50 rounded">
              <div className="text-xs text-green-600 font-medium">High ROI</div>
              <div className="text-sm text-gray-600 mt-1">Low cost, high completions</div>
            </div>
            <div className="p-3 bg-blue-50 rounded">
              <div className="text-xs text-blue-600 font-medium">Premium Value</div>
              <div className="text-sm text-gray-600 mt-1">High cost, high completions</div>
            </div>
            <div className="p-3 bg-yellow-50 rounded">
              <div className="text-xs text-yellow-600 font-medium">Budget Friendly</div>
              <div className="text-sm text-gray-600 mt-1">Low cost, moderate completions</div>
            </div>
            <div className="p-3 bg-red-50 rounded">
              <div className="text-xs text-red-600 font-medium">Review Needed</div>
              <div className="text-sm text-gray-600 mt-1">High cost, low completions</div>
            </div>
          </div>
        </div>
      )}

      {/* Top Challenges Bar Chart */}
      {topChallengesData && (
        <div className="bg-white rounded-lg shadow-md p-6 relative">
          <h2 className="text-xl font-bold text-gray-900 mb-2">Top 10 Challenges by Completions</h2>
          <p className="text-sm text-gray-600 mb-4">
            Most completed active challenges ranked by total completion count
          </p>
          {isNerdMode && (
            <NerdPanel
              info={{
                title: 'Top 10 Challenges',
                endpoint: '/api/analytics/challenges/top',
                params: { limit: 10 },
                description:
                  'Reads from vw_challenge_performance view, ordered by completion_count. Data fetched by parent Analytics.jsx on mount.',
                sql: `-- Backing view (vw_challenge_performance)
SELECT
  c.id,
  c.title,
  c.difficulty,
  c.points,
  c.estimatedCost,
  c.isActive,
  COUNT(uc.id)            AS completion_count,
  COUNT(DISTINCT uc.userId) AS unique_participants,
  AVG(uc.quantity)        AS avg_quantity
FROM "Challenge" c
LEFT JOIN "UserChallenge" uc
       ON uc.challengeId = c.id AND uc.completed = true
GROUP BY c.id, c.title, c.difficulty, c.points, c.estimated_cost, c.isActive
ORDER BY completion_count DESC
LIMIT $1`,
                sqlParams: [10],
              }}
              cacheHeader="public, max-age=300, stale-while-revalidate=3600"
            />
          )}
          <BarChart data={topChallengesData} title="" />
        </div>
      )}

      {/* Challenges List */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-xl font-bold text-gray-900">Challenge Performance</h2>
          <p className="text-sm text-gray-600 mt-1">Challenges ranked by completion count</p>
        </div>
        <div className="divide-y divide-gray-200">
          {topChallenges.length > 0 ? (
            topChallenges.map((challenge, index) => (
              <div key={challenge.id} className="p-6 hover:bg-gray-50 transition-colors">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white font-bold shadow-md">
                        #{index + 1}
                      </div>
                      <h3 className="text-lg font-semibold text-gray-900">{challenge.title}</h3>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-sm">
                      <span
                        className={`px-3 py-1 rounded-full font-medium ${
                          challenge.difficulty === 'VERY_EASY'
                            ? 'bg-green-100 text-green-700'
                            : challenge.difficulty === 'EASY'
                              ? 'bg-blue-100 text-blue-700'
                              : challenge.difficulty === 'MEDIUM'
                                ? 'bg-yellow-100 text-yellow-700'
                                : challenge.difficulty === 'HARD'
                                  ? 'bg-orange-100 text-orange-700'
                                  : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {challenge.difficulty?.replace('_', ' ')}
                      </span>
                      <span className="text-gray-600">
                        <span className="font-semibold text-blue-600">
                          {challenge.completionCount}
                        </span>{' '}
                        completions
                      </span>
                      <span className="text-gray-600">
                        <span className="font-semibold text-green-600">
                          {challenge.uniqueParticipants}
                        </span>{' '}
                        participants
                      </span>
                      <span className="text-gray-600">
                        <span className="font-semibold text-purple-600">{challenge.points}</span>{' '}
                        points
                      </span>
                    </div>
                    {challenge.avgQuantity && (
                      <p className="text-sm text-gray-500 mt-2">
                        Avg quantity:{' '}
                        <span className="font-medium">
                          {parseFloat(challenge.avgQuantity).toFixed(2)}
                        </span>
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="p-12 text-center text-gray-500">No challenge data available</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ChallengesTab;
