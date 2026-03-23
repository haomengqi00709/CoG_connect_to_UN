// @author Nishitha Thatha Anil
import React from 'react';
import { useTheme } from '../../../../context/ThemeContext';
import { analyticsAPI } from '../../../../services/api';
import StatCard from '../../../../components/advanced-analytics/cards/StatCard';
import ChartCard from '../../../../components/advanced-analytics/cards/ChartCard';
import ThemedDoughnutChart from '../../../../components/advanced-analytics/charts/ThemedDoughnutChart';
import ThemedBarChart from '../../../../components/advanced-analytics/charts/ThemedBarChart';
import LoadingState from '../../../../components/advanced-analytics/common/LoadingState';
import ErrorState from '../../../../components/advanced-analytics/common/ErrorState';
import EmptyState from '../../../../components/advanced-analytics/common/EmptyState';
import NerdPanel from '../../../../components/common/NerdPanel';
import useNerdStats from '../../../../hooks/useNerdStats';
import ViewHeader from '../../../../components/advanced-analytics/common/ViewHeader';
import { accent } from '../../../../utils/chartColors';
import { useAnalyticsView } from '../../../../hooks/useAnalyticsView';

/**
 * Performance Summary View
 * Platform-wide performance metrics and trends
 */
const PerformanceSummary = () => {
  const { colors, isDark } = useTheme();
  const { isNerdMode } = useNerdStats();

  const {
    loading,
    error,
    data: performanceData,
    nerdStats,
    refetch,
  } = useAnalyticsView(async () => {
    const t0 = Date.now();
    const [completionRate, verificationStatus, avgCompletionTime] = await Promise.all([
      analyticsAPI.getChallengeCompletionRate(),
      analyticsAPI.getVerificationStatusBreakdown(),
      analyticsAPI.getAverageCompletionTime(),
    ]);
    const elapsed = Date.now() - t0;
    return {
      data: {
        completionRate: completionRate.data,
        verificationStatus: verificationStatus.data,
        avgCompletionTime: avgCompletionTime.data,
      },
      nerdStats: {
        completionRate: { responseTime: elapsed, rowCount: (completionRate.data || []).length },
        verification: { responseTime: elapsed, rowCount: (verificationStatus.data || []).length },
        completionTime: { responseTime: elapsed, rowCount: (avgCompletionTime.data || []).length },
      },
    };
  });

  if (loading) return <LoadingState message="Loading performance metrics..." />;
  if (error) return <ErrorState error={error} onRetry={refetch} />;
  if (!performanceData)
    return (
      <EmptyState
        title="No Performance Data"
        message="Performance metrics are not available at this time."
      />
    );

  const { completionRate, verificationStatus, avgCompletionTime } = performanceData;

  // completionRate: flat array [{id, title, difficulty, completion_rate_pct, ...}]
  const completionRows = Array.isArray(completionRate) ? completionRate : [];
  const overallRate = completionRows.length
    ? (
        completionRows.reduce((s, r) => s + (parseFloat(r.completionRatePct) || 0), 0) /
        completionRows.length
      ).toFixed(1)
    : 0;

  // verificationStatus: flat array [{id, title, verified, pending_verification, in_progress, verification_rate_pct}]
  const verificationRows = Array.isArray(verificationStatus) ? verificationStatus : [];
  const totalVerified = verificationRows.reduce((s, r) => s + (parseInt(r.verified) || 0), 0);
  const totalPending = verificationRows.reduce(
    (s, r) => s + (parseInt(r.pendingVerification) || 0),
    0,
  );
  const totalInProgress = verificationRows.reduce((s, r) => s + (parseInt(r.inProgress) || 0), 0);
  const totalSubmissions = totalVerified + totalPending + totalInProgress;
  const verifiedPct =
    totalSubmissions > 0 ? ((totalVerified / totalSubmissions) * 100).toFixed(1) : 0;

  // avgCompletionTime: flat array [{id, title, avg_hours_to_complete, ...}]
  const avgTimeRows = Array.isArray(avgCompletionTime) ? avgCompletionTime : [];
  const overallAvgHours = avgTimeRows.length
    ? avgTimeRows.reduce((s, r) => s + (parseFloat(r.avgHoursToComplete) || 0), 0) /
      avgTimeRows.length
    : 0;
  const top10AvgTime = avgTimeRows.slice(0, 10);

  // Completion rate bar chart — top challenges by completion rate
  const completionRateChartData = {
    labels: completionRows
      .slice(0, 10)
      .map((r) => r.title?.substring(0, 20) || `Challenge ${r.id}`),
    datasets: [
      {
        label: 'Completion Rate (%)',
        data: completionRows.slice(0, 10).map((r) => parseFloat(r.completionRatePct) || 0),
        backgroundColor: accent(isDark),
        borderRadius: 4,
      },
    ],
  };

  // Verification status doughnut
  const verificationChartData = {
    labels: ['Verified', 'Pending Verification', 'In Progress'],
    datasets: [
      {
        data: [totalVerified, totalPending, totalInProgress],
        backgroundColor: isDark
          ? ['#34d399', '#fbbf24', '#a78bfa']
          : ['#10b981', '#f59e0b', '#3b82f6'],
      },
    ],
  };

  // Avg completion time bar chart
  const avgTimeChartData = {
    labels: top10AvgTime.map((r) => r.title?.substring(0, 20) || `Challenge ${r.id}`),
    datasets: [
      {
        label: 'Avg Hours',
        data: top10AvgTime.map((r) => parseFloat(r.avgHoursToComplete) || 0),
        backgroundColor: accent(isDark),
      },
    ],
  };

  return (
    <div className="space-y-6">
      <ViewHeader
        title="Performance Summary"
        subtitle="Platform-wide performance metrics and completion trends"
      />

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard label="Overall Completion Rate" value={`${overallRate}%`} icon="✅" />
        <StatCard
          label="Avg Completion Time"
          value={`${(overallAvgHours / 24).toFixed(1)} days`}
          icon="⏱️"
        />
        <StatCard
          label="Verified Completions"
          value={totalVerified}
          icon="🎯"
          description={`${verifiedPct}% of submissions`}
        />
        <StatCard
          label="Total Submissions"
          value={totalSubmissions}
          icon="📊"
          description="All time"
        />
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard
          title="Completion Rate by Challenge"
          nerdPanel={
            isNerdMode && (
              <NerdPanel
                inline
                info={{
                  title: 'Completion Rate by Challenge',
                  endpoint: '/api/analytics/performance/completion-rate',
                  params: {},
                  description:
                    'Per-challenge completion rates — completions divided by total joined.',
                  sql: `SELECT c.id, c.title, c.difficulty,
  COUNT(uc.id) AS total_joined,
  COUNT(uc.id) FILTER (WHERE uc.completed=true) AS completed,
  ROUND(COUNT(uc.id) FILTER (WHERE uc.completed=true)::numeric
    / NULLIF(COUNT(uc.id),0)*100, 1) AS completion_rate_pct
FROM "Challenge" c
LEFT JOIN "UserChallenge" uc ON uc.challengeId=c.id
WHERE c.isActive = true
GROUP BY c.id, c.title, c.difficulty
ORDER BY completion_rate_pct DESC`,
                  sqlParams: [],
                }}
                responseTime={nerdStats.completionRate?.responseTime}
                rowCount={nerdStats.completionRate?.rowCount}
                cacheHeader="public, max-age=300, stale-while-revalidate=3600"
              />
            )
          }
        >
          <ThemedBarChart
            data={completionRateChartData}
            options={{
              indexAxis: 'y',
              scales: {
                x: {
                  beginAtZero: true,
                  max: 100,
                  ticks: { callback: (v) => `${v}%` },
                },
              },
            }}
          />
        </ChartCard>

        <ChartCard
          title="Verification Status Distribution"
          nerdPanel={
            isNerdMode && (
              <NerdPanel
                inline
                info={{
                  title: 'Verification Status Distribution',
                  endpoint: '/api/analytics/performance/verification-status',
                  params: {},
                  description:
                    'Distribution of verification statuses across all completed user_challenges.',
                  sql: `SELECT verification_status,
  COUNT(*) AS count
FROM "UserChallenge"
WHERE completed = true
GROUP BY verification_status
ORDER BY count DESC`,
                  sqlParams: [],
                }}
                responseTime={nerdStats.verification?.responseTime}
                rowCount={nerdStats.verification?.rowCount}
                cacheHeader="public, max-age=300, stale-while-revalidate=3600"
              />
            )
          }
        >
          <ThemedDoughnutChart data={verificationChartData} />
        </ChartCard>
      </div>

      {/* Charts Row 2 */}
      <ChartCard
        title="Average Completion Time by Challenge"
        nerdPanel={
          isNerdMode && (
            <NerdPanel
              inline
              info={{
                title: 'Average Completion Time by Challenge',
                endpoint: '/api/analytics/performance/avg-completion-time',
                params: {},
                description: 'Average hours from joined_at to completed_at per challenge.',
                sql: `SELECT c.id, c.title,
  ROUND(AVG(EXTRACT(EPOCH FROM (uc.completedAt - uc.joined_at))/3600), 1)
    AS avg_hours_to_complete
FROM "Challenge" c
JOIN "UserChallenge" uc ON uc.challengeId=c.id AND uc.completed=true
  AND uc.joinedAt IS NOT NULL AND uc.completedAt IS NOT NULL
GROUP BY c.id, c.title
ORDER BY avg_hours_to_complete ASC LIMIT $1`,
                sqlParams: [20],
              }}
              responseTime={nerdStats.completionTime?.responseTime}
              rowCount={nerdStats.completionTime?.rowCount}
              cacheHeader="public, max-age=300, stale-while-revalidate=3600"
            />
          )
        }
      >
        <ThemedBarChart
          data={avgTimeChartData}
          options={{
            indexAxis: 'y',
            scales: {
              x: {
                beginAtZero: true,
                title: {
                  display: true,
                  text: 'Hours',
                  color: isDark ? colors.textPrimary : '#6b7280',
                },
              },
            },
          }}
        />
      </ChartCard>
    </div>
  );
};

export default PerformanceSummary;
