import React, { useState, useEffect, useRef, useMemo } from 'react';
import { dashboardAPI } from '../../services/api';
import SkeletonCard from '../../components/common/SkeletonCard';
import BarChart from '../../components/charts/BarChart';
import DoughnutChart from '../../components/charts/DoughnutChart';
import NerdPanel from '../../components/common/NerdPanel';
import useNerdStats from '../../hooks/useNerdStats';

/**
 * Performance Analytics Tab
 * Group B: Performance & Completion Metrics
 * Author: Nishitha Thatha Anil
 */
const PerformanceTab = () => {
  const { isNerdMode } = useNerdStats();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [completionRate, setCompletionRate] = useState([]);
  const [verificationStatus, setVerificationStatus] = useState([]);
  const [avgCompletionTime, setAvgCompletionTime] = useState([]);
  const [nerdStats, setNerdStats] = useState({});

  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    fetchPerformanceData();
    return () => {
      mountedRef.current = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchPerformanceData = async () => {
    try {
      setLoading(true);
      setError(null);

      const t0 = Date.now();
      const [completionRes, verificationRes, avgTimeRes] = await Promise.all([
        dashboardAPI.getCompletionRates({ limit: 15 }),
        dashboardAPI.getVerificationStatus(),
        dashboardAPI.getAvgCompletionTime({ limit: 10 }),
      ]);
      const elapsed = Date.now() - t0;

      if (!mountedRef.current) return;
      if (completionRes.success) setCompletionRate(completionRes.data || []);
      if (verificationRes.success) setVerificationStatus(verificationRes.data || []);
      if (avgTimeRes.success) setAvgCompletionTime(avgTimeRes.data || []);

      setNerdStats({
        completionRate: { responseTime: elapsed, rowCount: (completionRes.data || []).length },
        verificationStatus: {
          responseTime: elapsed,
          rowCount: (verificationRes.data || []).length,
        },
        avgCompletionTime: { responseTime: elapsed, rowCount: (avgTimeRes.data || []).length },
      });
    } catch (err) {
      if (!mountedRef.current) return;
      console.error('Error fetching performance data:', err);
      setError(err.message);
    } finally {
      if (mountedRef.current) setLoading(false);
    }
  };

  const completionRateChartData = useMemo(() => {
    if (!completionRate.length) return null;

    return {
      labels: completionRate.map(
        (c) => c.title.substring(0, 30) + (c.title.length > 30 ? '...' : ''),
      ),
      datasets: [
        {
          label: 'Completion Rate (%)',
          data: completionRate.map((c) => parseFloat(c.completionRatePct)),
          backgroundColor: completionRate.map((c) => {
            const rate = parseFloat(c.completionRatePct);
            if (rate >= 75) return 'rgba(34, 197, 94, 0.8)';
            if (rate >= 50) return 'rgba(59, 130, 246, 0.8)';
            if (rate >= 25) return 'rgba(251, 191, 36, 0.8)';
            return 'rgba(239, 68, 68, 0.8)';
          }),
          borderColor: 'rgb(59, 130, 246)',
          borderWidth: 1,
        },
      ],
    };
  }, [completionRate]);

  const verificationStatusChartData = useMemo(() => {
    if (!verificationStatus.length) return null;

    const statusColors = {
      VERIFIED: 'rgba(34, 197, 94, 0.8)',
      PENDING: 'rgba(251, 191, 36, 0.8)',
      NOT_REQUIRED: 'rgba(156, 163, 175, 0.8)',
    };

    const statusLabels = {
      VERIFIED: 'Verified',
      PENDING: 'Pending Review',
      NOT_REQUIRED: 'Not Required',
    };

    return {
      labels: verificationStatus.map(
        (s) => statusLabels[s.verificationStatus] || s.verificationStatus,
      ),
      datasets: [
        {
          data: verificationStatus.map((s) => parseInt(s.count)),
          backgroundColor: verificationStatus.map(
            (s) => statusColors[s.verificationStatus] || 'rgba(156, 163, 175, 0.8)',
          ),
          borderColor: '#fff',
          borderWidth: 2,
        },
      ],
    };
  }, [verificationStatus]);

  const avgCompletionTimeChartData = useMemo(() => {
    if (!avgCompletionTime.length) return null;

    // Get top 10 challenges
    const top10 = avgCompletionTime.slice(0, 10);

    return {
      labels: top10.map((c) => c.title.substring(0, 25) + (c.title.length > 25 ? '...' : '')),
      datasets: [
        {
          label: 'Actual Time (hours)',
          data: top10.map((c) => parseFloat(c.avgCompletionHours) || 0),
          backgroundColor: 'rgba(59, 130, 246, 0.8)',
          borderColor: 'rgb(59, 130, 246)',
          borderWidth: 1,
        },
        {
          label: 'Estimated Time (hours)',
          data: top10.map((c) => parseFloat(c.estimatedHours) || 0),
          backgroundColor: 'rgba(168, 85, 247, 0.8)',
          borderColor: 'rgb(168, 85, 247)',
          borderWidth: 1,
        },
      ],
    };
  }, [avgCompletionTime]);

  if (loading) {
    return (
      <div className="space-y-6">
        <SkeletonCard lines={4} height="h-48" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <SkeletonCard lines={3} height="h-40" />
          <SkeletonCard lines={3} height="h-40" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6">
        <p className="text-red-600">Error: {error}</p>
        <button
          onClick={fetchPerformanceData}
          className="mt-4 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Challenge Completion Rate - B1 */}
      {completionRateChartData && (
        <div className="bg-white rounded-lg shadow-md p-6 relative">
          <h2 className="text-xl font-bold text-gray-900 mb-2">Challenge Completion Rate</h2>
          <p className="text-sm text-gray-600 mb-4">
            Percentage of users who complete challenges after joining them. Only showing challenges
            with 3+ participants.
          </p>
          {isNerdMode && (
            <NerdPanel
              info={{
                title: 'Challenge Completion Rate',
                endpoint: '/api/dashboard/completion-rates',
                params: { limit: 15 },
                description:
                  'Completion rate = completed / total participants, for challenges with 3+ participants.',
                sql: `SELECT
  c.id,
  c.title,
  COUNT(uc.id)                                          AS total_participants,
  COUNT(uc.id) FILTER (WHERE uc.completed = true)       AS completed_count,
  ROUND(
    COUNT(uc.id) FILTER (WHERE uc.completed = true)
    * 100.0 / NULLIF(COUNT(uc.id), 0), 1
  )                                                     AS completion_rate_pct
FROM "Challenge" c
JOIN "UserChallenge" uc ON uc.challengeId = c.id
WHERE c.isActive = true
GROUP BY c.id, c.title
HAVING COUNT(uc.id) >= 3
ORDER BY completion_rate_pct DESC
LIMIT $1`,
                sqlParams: [15],
              }}
              responseTime={nerdStats.completionRate?.responseTime}
              rowCount={nerdStats.completionRate?.rowCount}
              cacheHeader="public, max-age=300, stale-while-revalidate=3600"
            />
          )}
          <div style={{ height: '400px' }}>
            <BarChart
              data={completionRateChartData}
              title=""
              options={{
                indexAxis: 'y',
                scales: {
                  x: {
                    max: 100,
                    ticks: {
                      callback: function (value) {
                        return value + '%';
                      },
                    },
                  },
                },
              }}
            />
          </div>
          <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div className="p-3 bg-green-50 rounded">
              <div className="text-xs text-green-600 font-medium">High (75%+)</div>
              <div className="text-2xl font-bold text-green-700">
                {completionRate.filter((c) => parseFloat(c.completionRatePct) >= 75).length}
              </div>
            </div>
            <div className="p-3 bg-blue-50 rounded">
              <div className="text-xs text-blue-600 font-medium">Good (50-74%)</div>
              <div className="text-2xl font-bold text-blue-700">
                {
                  completionRate.filter((c) => {
                    const rate = parseFloat(c.completionRatePct);
                    return rate >= 50 && rate < 75;
                  }).length
                }
              </div>
            </div>
            <div className="p-3 bg-yellow-50 rounded">
              <div className="text-xs text-yellow-600 font-medium">Fair (25-49%)</div>
              <div className="text-2xl font-bold text-yellow-700">
                {
                  completionRate.filter((c) => {
                    const rate = parseFloat(c.completionRatePct);
                    return rate >= 25 && rate < 50;
                  }).length
                }
              </div>
            </div>
            <div className="p-3 bg-red-50 rounded">
              <div className="text-xs text-red-600 font-medium">Low (&lt;25%)</div>
              <div className="text-2xl font-bold text-red-700">
                {completionRate.filter((c) => parseFloat(c.completionRatePct) < 25).length}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Grid: Verification Status + Average Completion Time */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Verification Status Breakdown - B3 */}
        {verificationStatusChartData && (
          <div className="bg-white rounded-lg shadow-md p-6 relative">
            <h2 className="text-xl font-bold text-gray-900 mb-2">Verification Status Breakdown</h2>
            <p className="text-sm text-gray-600 mb-4">
              Distribution of challenge completions by verification status
            </p>
            {isNerdMode && (
              <NerdPanel
                info={{
                  title: 'Verification Status Breakdown',
                  endpoint: '/api/dashboard/verification-status',
                  params: {},
                  description:
                    'Groups completed user_challenges by their verification_status field.',
                  sql: `SELECT
  verification_status,
  COUNT(*) AS count,
  ROUND(COUNT(*) * 100.0 / SUM(COUNT(*)) OVER (), 1) AS percentage
FROM "UserChallenge"
WHERE completed = true
GROUP BY verification_status
ORDER BY count DESC`,
                  sqlParams: [],
                }}
                responseTime={nerdStats.verificationStatus?.responseTime}
                rowCount={nerdStats.verificationStatus?.rowCount}
                cacheHeader="public, max-age=300, stale-while-revalidate=3600"
              />
            )}
            <div style={{ height: '300px' }}>
              <DoughnutChart data={verificationStatusChartData} title="" />
            </div>
            <div className="mt-4 space-y-2">
              {verificationStatus.map((status) => {
                const statusLabels = {
                  VERIFIED: 'Verified',
                  PENDING: 'Pending Review',
                  NOT_REQUIRED: 'Not Required',
                };
                const total = verificationStatus.reduce((sum, s) => sum + parseInt(s.count), 0);
                const percentage =
                  total > 0 ? ((parseInt(status.count) / total) * 100).toFixed(1) : 0;
                return (
                  <div key={status.verificationStatus} className="flex justify-between text-sm">
                    <span className="text-gray-700">{statusLabels[status.verificationStatus]}</span>
                    <span className="font-semibold">
                      {status.count} ({percentage}%)
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Average Completion Time vs Estimate - B4 */}
        {avgCompletionTimeChartData && (
          <div className="bg-white rounded-lg shadow-md p-6 relative">
            <h2 className="text-xl font-bold text-gray-900 mb-2">
              Actual vs Estimated Time (Top 10)
            </h2>
            <p className="text-sm text-gray-600 mb-4">
              Compare actual completion time against estimated time for top 10 challenges
            </p>
            {isNerdMode && (
              <NerdPanel
                info={{
                  title: 'Avg Completion Time vs Estimate',
                  endpoint: '/api/dashboard/avg-completion-time',
                  params: { limit: 10 },
                  description:
                    'Compares AVG hours between completed_at and started_at against the challenge estimated_hours.',
                  sql: `SELECT
  c.title,
  c.estimatedHours,
  ROUND(
    AVG(
      EXTRACT(EPOCH FROM (uc.completedAt - uc.started_at)) / 3600
    )::numeric, 2
  ) AS avg_completion_hours,
  COUNT(*) AS sample_size
FROM "Challenge" c
JOIN "UserChallenge" uc
  ON uc.challengeId = c.id
 AND uc.completed = true
 AND uc.started_at IS NOT NULL
GROUP BY c.id, c.title, c.estimated_hours
HAVING COUNT(*) >= 2
ORDER BY sample_size DESC
LIMIT $1`,
                  sqlParams: [10],
                }}
                responseTime={nerdStats.avgCompletionTime?.responseTime}
                rowCount={nerdStats.avgCompletionTime?.rowCount}
                cacheHeader="public, max-age=300, stale-while-revalidate=3600"
              />
            )}
            <div style={{ height: '300px' }}>
              <BarChart
                data={avgCompletionTimeChartData}
                title=""
                options={{
                  plugins: {
                    legend: {
                      position: 'top',
                    },
                  },
                  scales: {
                    y: {
                      beginAtZero: true,
                      title: {
                        display: true,
                        text: 'Hours',
                      },
                    },
                  },
                }}
              />
            </div>
            <div className="mt-4">
              <p className="text-xs text-gray-500">
                Blue = Actual time taken by users | Purple = Original estimated time
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PerformanceTab;
