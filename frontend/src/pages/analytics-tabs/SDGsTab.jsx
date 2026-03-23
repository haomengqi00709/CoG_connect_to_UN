import React, { useState, useEffect } from 'react';
import DoughnutChart from '../../components/charts/DoughnutChart';
import BarChart from '../../components/charts/BarChart';
import LineChart from '../../components/charts/LineChart';
import SDGCarousel from '../../components/analytics/SDGCarousel';
import SDGDetailView from '../../components/analytics/SDGDetailView';
import NerdPanel from '../../components/common/NerdPanel';
import useNerdStats from '../../hooks/useNerdStats';

/**
 * SDGs Tab
 * SDG impact timeline, distribution chart, and interactive SDG detail carousel
 * @author Nishitha Thatha Anil
 */
const SDGsTab = ({ sdgStats, sdgDistribution, sdgImpactTimeline }) => {
  const { isNerdMode } = useNerdStats();
  const [selectedSDG, setSelectedSDG] = useState(sdgStats[0] || null);
  const [sdgDistChartType, setSdgDistChartType] = useState('doughnut');

  useEffect(() => {
    if (sdgStats.length > 0 && !selectedSDG) {
      setSelectedSDG(sdgStats[0]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sdgStats]);

  const getSDGDistributionChartData = () => {
    if (!sdgDistribution.length) return null;

    const topSDGs = [...sdgDistribution]
      .sort((a, b) => (b.completionCount || 0) - (a.completionCount || 0))
      .slice(0, 10);

    return {
      labels: topSDGs.map((sdg) => `SDG ${sdg.sdgNumber}: ${sdg.name}`),
      datasets: [
        {
          label: 'Completions',
          data: topSDGs.map((sdg) => sdg.completionCount || 0),
          backgroundColor: topSDGs.map((sdg) => sdg.color || '#3B82F6'),
          borderWidth: 2,
          borderColor: '#fff',
        },
      ],
    };
  };

  const getSDGImpactTimelineChartData = () => {
    if (!sdgImpactTimeline.length) return null;

    const months = [...new Set(sdgImpactTimeline.map((item) => item.month))].sort(
      (a, b) => new Date(a) - new Date(b),
    );

    const labels = months.map((month) =>
      new Date(month).toLocaleDateString('en-US', { month: 'short', year: '2-digit' }),
    );

    const sdgMap = {};
    sdgImpactTimeline.forEach((item) => {
      if (!sdgMap[item.sdgId]) {
        sdgMap[item.sdgId] = {
          sdgNumber: item.sdgNumber,
          sdgName: item.sdgName,
          sdgColor: item.sdgColor,
          data: new Array(months.length).fill(0),
        };
      }
      const monthIndex = months.indexOf(item.month);
      if (monthIndex >= 0) {
        sdgMap[item.sdgId].data[monthIndex] = parseInt(item.completions) || 0;
      }
    });

    const datasets = Object.values(sdgMap)
      .sort((a, b) => a.sdgNumber - b.sdgNumber)
      .map((sdg) => ({
        label: `SDG ${sdg.sdgNumber}: ${sdg.sdgName}`,
        data: sdg.data,
        backgroundColor: sdg.sdgColor || '#3B82F6',
        borderColor: sdg.sdgColor || '#3B82F6',
        borderWidth: 1,
        fill: true,
        tension: 0.4,
      }));

    return { labels, datasets };
  };

  const sdgDistData = getSDGDistributionChartData();
  const sdgTimelineData = getSDGImpactTimelineChartData();

  return (
    <div className="space-y-6">
      {/* SDG Impact Over Time */}
      {sdgTimelineData && (
        <div className="bg-white rounded-lg shadow-md p-6 relative">
          <h2 className="text-xl font-bold text-gray-900 mb-2">SDG Impact Over Time (12 Months)</h2>
          <p className="text-sm text-gray-600 mb-4">
            Track challenge completions across all 17 SDGs over the past 12 months
          </p>
          {isNerdMode && (
            <NerdPanel
              info={{
                title: 'SDG Impact Over Time',
                endpoint: '/api/dashboard/sdg-impact-timeline',
                params: { months: 12 },
                description:
                  'Buckets completed user_challenges by month and SDG, joined via challenge_sdg_mappings. Data fetched by parent Analytics.jsx on mount.',
                sql: `SELECT
  DATE_TRUNC('month', uc.completedAt) AS month,
  s.id            AS sdg_id,
  s.sdgNumber,
  s.name          AS sdg_name,
  s.color         AS sdg_color,
  COUNT(*)        AS completions,
  SUM(uc.quantity) AS total_impact
FROM "UserChallenge" uc
JOIN "ChallengeSdgMapping" csm ON uc.challengeId = csm.challengeId
JOIN "SDG" s ON csm.sdgId = s.id
WHERE uc.completed = true
  AND uc.completedAt >= CURRENT_DATE - make_interval(months => $1)
GROUP BY month, s.id, s.sdgNumber, s.name, s.color
ORDER BY month, s.sdgNumber`,
                sqlParams: [12],
              }}
              cacheHeader="public, max-age=300, stale-while-revalidate=3600"
            />
          )}
          <div style={{ height: '400px' }}>
            <LineChart
              data={sdgTimelineData}
              title=""
              options={{
                plugins: {
                  legend: {
                    display: true,
                    position: 'bottom',
                    labels: { boxWidth: 12, font: { size: 10 }, padding: 10 },
                  },
                },
                scales: {
                  y: {
                    stacked: true,
                    beginAtZero: true,
                    title: { display: true, text: 'Completions' },
                  },
                  x: { stacked: true },
                },
              }}
            />
          </div>
        </div>
      )}

      {/* SDG Distribution Chart */}
      {sdgDistData && (
        <div className="bg-white rounded-lg shadow-md p-6 relative">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-900">SDG Distribution (Top 10)</h2>

            <div className="flex items-center gap-2 bg-gray-100 p-1 rounded-lg">
              {[
                { value: 'doughnut', label: '🍩 Doughnut' },
                { value: 'bar', label: '📊 Bar' },
                { value: 'horizontalBar', label: '📈 H-Bar' },
                { value: 'line', label: '📉 Line' },
              ].map(({ value, label }) => (
                <button
                  key={value}
                  onClick={() => setSdgDistChartType(value)}
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-all ${
                    sdgDistChartType === value
                      ? 'bg-white text-blue-600 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          {isNerdMode && (
            <NerdPanel
              info={{
                title: 'SDG Distribution (Top 10)',
                endpoint: '/api/analytics/sdgs/distribution',
                params: {},
                description:
                  'Counts completed user_challenges per SDG (primary mapping only). Data fetched by parent Analytics.jsx on mount.',
                sql: `SELECT
  s.id,
  s.sdgNumber,
  s.name,
  s.color,
  COUNT(DISTINCT uc.id) AS completion_count,
  SUM(uc.quantity)      AS total_impact
FROM "SDG" s
LEFT JOIN "ChallengeSdgMapping" m
       ON m.sdgId = s.id AND m.isPrimary = true
LEFT JOIN "UserChallenge" uc
       ON uc.challengeId = m.challengeId AND uc.completed = true
GROUP BY s.id, s.sdgNumber, s.name, s.color
ORDER BY completion_count DESC`,
                sqlParams: [],
              }}
              cacheHeader="public, max-age=300, stale-while-revalidate=3600"
            />
          )}

          <div style={{ height: sdgDistChartType === 'doughnut' ? 'auto' : '400px' }}>
            {sdgDistChartType === 'doughnut' && (
              <DoughnutChart
                data={sdgDistData}
                title=""
                options={{
                  plugins: {
                    legend: {
                      position: 'right',
                      labels: { boxWidth: 12, padding: 15, font: { size: 11 } },
                    },
                    tooltip: {
                      callbacks: {
                        label: function (context) {
                          const value = context.parsed || 0;
                          const total = context.dataset.data.reduce((a, b) => a + b, 0);
                          const percentage = ((value / total) * 100).toFixed(1);
                          return `${context.label || ''}: ${value} (${percentage}%)`;
                        },
                      },
                    },
                  },
                }}
              />
            )}

            {sdgDistChartType === 'bar' && (
              <BarChart
                data={sdgDistData}
                title=""
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: { legend: { display: false } },
                  scales: {
                    y: {
                      beginAtZero: true,
                      title: { display: true, text: 'Number of Completions' },
                    },
                  },
                }}
              />
            )}

            {sdgDistChartType === 'horizontalBar' && (
              <BarChart
                data={sdgDistData}
                title=""
                options={{
                  indexAxis: 'y',
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: { legend: { display: false } },
                  scales: {
                    x: {
                      beginAtZero: true,
                      title: { display: true, text: 'Number of Completions' },
                    },
                  },
                }}
              />
            )}

            {sdgDistChartType === 'line' && (
              <LineChart
                data={sdgDistData}
                title=""
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: { legend: { display: false } },
                  scales: {
                    y: {
                      beginAtZero: true,
                      title: { display: true, text: 'Number of Completions' },
                    },
                  },
                }}
              />
            )}
          </div>
        </div>
      )}

      {/* SDG Carousel */}
      <div>
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Explore SDG Impact</h2>
          <p className="text-gray-600">
            Select an SDG card to view detailed breakdown including challenges, top contributors,
            and engagement metrics.
          </p>
        </div>

        <SDGCarousel sdgs={sdgStats} selectedSDG={selectedSDG} onSelectSDG={setSelectedSDG} />
        <SDGDetailView sdg={selectedSDG} />
      </div>
    </div>
  );
};

export default SDGsTab;
