// @author Nishitha Thatha Anil
import React, { useState } from 'react';
import { useTheme } from '../../../../context/ThemeContext';
import { analyticsAPI } from '../../../../services/api';
import { SDG_NAMES } from '../../../../utils/constants';
import StatCard from '../../../../components/advanced-analytics/cards/StatCard';
import ChartCard from '../../../../components/advanced-analytics/cards/ChartCard';
import ThemedBarChart from '../../../../components/advanced-analytics/charts/ThemedBarChart';
import ThemedDoughnutChart from '../../../../components/advanced-analytics/charts/ThemedDoughnutChart';
import LoadingState from '../../../../components/advanced-analytics/common/LoadingState';
import ErrorState from '../../../../components/advanced-analytics/common/ErrorState';
import EmptyState from '../../../../components/advanced-analytics/common/EmptyState';
import NerdPanel from '../../../../components/common/NerdPanel';
import useNerdStats from '../../../../hooks/useNerdStats';
import InsightStrip from '../../../../components/advanced-analytics/common/InsightStrip';
import ViewHeader from '../../../../components/advanced-analytics/common/ViewHeader';
import SectionCard from '../../../../components/advanced-analytics/common/SectionCard';
import { useAnalyticsView } from '../../../../hooks/useAnalyticsView';

/**
 * Target Achievement View
 * SDG target-level progress tracking and achievement monitoring
 */
const TargetAchievement = () => {
  const { colors, isDark } = useTheme();
  const { isNerdMode } = useNerdStats();
  const [selectedSDG, setSelectedSDG] = useState(null); // null = all SDGs
  const [selectedStatus, setSelectedStatus] = useState('all'); // all, achieved, on-track, in-progress, not-started

  const {
    loading,
    error,
    data: targetData,
    nerdStats,
    refetch,
  } = useAnalyticsView(async () => {
    const t0 = Date.now();
    const response = await analyticsAPI.getSDGTargetAchievement();
    const elapsed = Date.now() - t0;
    return {
      data: response.data,
      nerdStats: {
        achievement: { responseTime: elapsed, rowCount: (response.data || []).length },
      },
    };
  });

  if (loading) return <LoadingState message="Loading target achievement data..." />;
  if (error) return <ErrorState error={error} onRetry={refetch} />;
  if (!targetData || targetData.length === 0)
    return (
      <EmptyState
        title="No Target Data"
        message="Target achievement data is not available at this time."
      />
    );

  // Filter targets based on selected SDG and status
  const filteredTargets = targetData.filter((target) => {
    const sdgMatch = selectedSDG === null || target.sdgNumber === selectedSDG;
    const statusMatch =
      selectedStatus === 'all' || target.status.toLowerCase().replace(' ', '-') === selectedStatus;
    return sdgMatch && statusMatch;
  });

  // Calculate statistics
  const totalTargets = targetData.length;
  const achievedTargets = targetData.filter((t) => t.status === 'Achieved').length;
  const onTrackTargets = targetData.filter((t) => t.status === 'On Track').length;
  const inProgressTargets = targetData.filter((t) => t.status === 'In Progress').length;
  const notStartedTargets = targetData.filter((t) => t.status === 'Not Started').length;
  const avgProgress =
    totalTargets > 0
      ? targetData.reduce((sum, t) => sum + (t.progressPercentage || 0), 0) / totalTargets
      : 0;

  // Status distribution for doughnut chart
  const statusDistributionData = {
    labels: ['Achieved', 'On Track', 'In Progress', 'Not Started'],
    datasets: [
      {
        data: [achievedTargets, onTrackTargets, inProgressTargets, notStartedTargets],
        backgroundColor: isDark
          ? ['#10b981', '#14b8a6', '#f59e0b', '#6b7280']
          : ['#22c55e', '#14b8a6', '#f59e0b', '#94a3b8'],
      },
    ],
  };

  // Top performing SDGs (by achieved targets)
  const sdgPerformance = {};
  targetData.forEach((target) => {
    if (!sdgPerformance[target.sdgNumber]) {
      sdgPerformance[target.sdgNumber] = {
        sdgNumber: target.sdgNumber,
        sdgName: target.sdgName,
        total: 0,
        achieved: 0,
      };
    }
    sdgPerformance[target.sdgNumber].total++;
    if (target.status === 'Achieved') {
      sdgPerformance[target.sdgNumber].achieved++;
    }
  });

  const topPerformingSDGs = Object.values(sdgPerformance)
    .sort((a, b) => b.achieved - a.achieved)
    .slice(0, 10);

  const topSDGsBarData = {
    labels: topPerformingSDGs.map(
      (s) => `SDG ${s.sdgNumber}: ${SDG_NAMES[s.sdgNumber] || s.sdgName || ''}`,
    ),
    datasets: [
      {
        label: 'Targets Achieved',
        data: topPerformingSDGs.map((s) => s.achieved),
        backgroundColor: isDark ? '#10b981' : '#22c55e',
      },
    ],
  };

  // Status badge color helper
  const getStatusBadge = (status) => {
    const statusLower = status.toLowerCase();
    let bgColor, textColor;

    if (statusLower === 'achieved') {
      bgColor = isDark ? 'bg-green-500/20' : 'bg-green-100';
      textColor = isDark ? 'text-green-300' : 'text-green-700';
    } else if (statusLower === 'on track') {
      bgColor = isDark ? 'bg-teal-500/20' : 'bg-teal-100';
      textColor = isDark ? 'text-teal-300' : 'text-teal-700';
    } else if (statusLower === 'in progress') {
      bgColor = isDark ? 'bg-amber-500/20' : 'bg-amber-100';
      textColor = isDark ? 'text-amber-300' : 'text-amber-700';
    } else if (statusLower === 'started') {
      bgColor = isDark ? 'bg-blue-500/20' : 'bg-blue-100';
      textColor = isDark ? 'text-blue-300' : 'text-blue-700';
    } else {
      bgColor = isDark ? 'bg-gray-500/20' : 'bg-gray-100';
      textColor = isDark ? 'text-gray-300' : 'text-gray-700';
    }

    return (
      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${bgColor} ${textColor}`}>
        {status}
      </span>
    );
  };

  // Progress bar helper
  const getProgressBar = (percentage) => {
    let barColor;
    if (percentage >= 75) {
      barColor = isDark ? 'bg-green-500' : 'bg-green-600';
    } else if (percentage >= 50) {
      barColor = isDark ? 'bg-teal-500' : 'bg-teal-600';
    } else if (percentage >= 25) {
      barColor = isDark ? 'bg-amber-500' : 'bg-amber-600';
    } else {
      barColor = isDark ? 'bg-gray-500' : 'bg-gray-600';
    }

    return (
      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5">
        <div
          className={`${barColor} h-2.5 rounded-full transition-all duration-300`}
          style={{ width: `${percentage}%` }}
        ></div>
      </div>
    );
  };

  const achievementRate =
    totalTargets > 0 ? ((achievedTargets / totalTargets) * 100).toFixed(1) : 0;
  const activeTargets = onTrackTargets + inProgressTargets;
  const topPerformer = topPerformingSDGs[0];

  return (
    <div className="space-y-6">
      <ViewHeader
        title="Target Achievement"
        subtitle="SDG target-level progress tracking and achievement monitoring"
      />

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          label="Total Targets"
          value={totalTargets.toLocaleString()}
          icon="🎯"
          description="SDG targets tracked"
        />
        <StatCard
          label="Targets Achieved"
          value={achievedTargets.toLocaleString()}
          icon="✅"
          description={`${achievementRate}% achievement rate`}
        />
        <StatCard
          label="On Track"
          value={onTrackTargets.toLocaleString()}
          icon="📈"
          description={`${inProgressTargets} in progress`}
        />
        <StatCard
          label="Average Progress"
          value={`${avgProgress.toFixed(1)}%`}
          icon="📊"
          description="Across all targets"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard
          title="Status Distribution"
          subtitle="Breakdown of all tracked SDG targets by progress status — shows the overall health of platform impact delivery"
          nerdPanel={
            isNerdMode && (
              <NerdPanel
                inline
                info={{
                  title: 'Status Distribution',
                  endpoint: '/api/analytics/sdg/target-achievement',
                  params: {},
                  description:
                    'Per-SDG achieved vs total challenge targets — achievement_pct = achieved/total×100.',
                  sql: `SELECT s.sdgNumber, s.name,
  COUNT(c.id) AS total_targets,
  COUNT(c.id) FILTER (
    WHERE EXISTS (
      SELECT 1 FROM "UserChallenge" uc
      WHERE uc.challengeId=c.id AND uc.completed=true
    )
  ) AS achieved_targets,
  ROUND(COUNT(c.id) FILTER (
    WHERE EXISTS (
      SELECT 1 FROM "UserChallenge" uc
      WHERE uc.challengeId=c.id AND uc.completed=true
    )
  )::numeric / NULLIF(COUNT(c.id),0)*100, 1) AS achievement_pct
FROM "SDG" s
LEFT JOIN "ChallengeSdgMapping" m ON m.sdgId=s.id AND m.is_primary=true
LEFT JOIN "Challenge" c ON c.id=m.challengeId AND c.isActive=true
GROUP BY s.sdgNumber, s.name
ORDER BY achievement_pct DESC NULLS LAST`,
                  sqlParams: [],
                }}
                responseTime={nerdStats.achievement?.responseTime}
                rowCount={nerdStats.achievement?.rowCount}
                cacheHeader="public, max-age=600, stale-while-revalidate=7200"
              />
            )
          }
          footer={
            <InsightStrip
              items={[
                {
                  icon: '✅',
                  label: 'Achievement rate:',
                  value: `${achievementRate}% of targets fully achieved`,
                  signal: Number(achievementRate) >= 30 ? 'positive' : 'neutral',
                },
                {
                  icon: '📈',
                  label: 'Active pipeline:',
                  value: `${activeTargets} targets on-track or in-progress`,
                  signal: 'positive',
                },
                {
                  icon: '⚠️',
                  label: 'Not started:',
                  value: `${notStartedTargets} targets — create challenges to activate them`,
                  signal: notStartedTargets > 0 ? 'negative' : 'positive',
                },
              ]}
            />
          }
        >
          <ThemedDoughnutChart
            data={statusDistributionData}
            options={{ plugins: { legend: { position: 'bottom' } } }}
          />
        </ChartCard>

        <ChartCard
          title="Top 10 SDGs by Achieved Targets"
          subtitle="Which goals have the most fully-achieved targets — highlights where platform efforts have had the most measurable impact"
          nerdPanel={
            isNerdMode && (
              <NerdPanel
                inline
                info={{
                  title: 'Top 10 SDGs by Achieved Targets',
                  endpoint: '/api/analytics/sdg/target-achievement',
                  params: {},
                  description: 'SDGs ranked by number of challenges with at least one completion.',
                  sql: `SELECT s.sdgNumber, s.name,
  COUNT(c.id) AS total_targets,
  COUNT(c.id) FILTER (
    WHERE EXISTS (
      SELECT 1 FROM "UserChallenge" uc
      WHERE uc.challengeId=c.id AND uc.completed=true
    )
  ) AS achieved_targets,
  ROUND(COUNT(c.id) FILTER (
    WHERE EXISTS (
      SELECT 1 FROM "UserChallenge" uc
      WHERE uc.challengeId=c.id AND uc.completed=true
    )
  )::numeric / NULLIF(COUNT(c.id),0)*100, 1) AS achievement_pct
FROM "SDG" s
LEFT JOIN "ChallengeSdgMapping" m ON m.sdgId=s.id AND m.is_primary=true
LEFT JOIN "Challenge" c ON c.id=m.challengeId AND c.isActive=true
GROUP BY s.sdgNumber, s.name
ORDER BY achievement_pct DESC NULLS LAST`,
                  sqlParams: [],
                }}
                responseTime={nerdStats.achievement?.responseTime}
                rowCount={nerdStats.achievement?.rowCount}
                cacheHeader="public, max-age=600, stale-while-revalidate=7200"
              />
            )
          }
          footer={
            <InsightStrip
              items={[
                ...(topPerformer
                  ? [
                      {
                        icon: '🏆',
                        label: 'Top performer:',
                        value: `SDG ${topPerformer.sdgNumber} — ${topPerformer.achieved} targets achieved out of ${topPerformer.total}`,
                        signal: 'positive',
                      },
                    ]
                  : []),
                {
                  icon: '📊',
                  label: 'Avg progress:',
                  value: `${avgProgress.toFixed(1)}% across all ${totalTargets} targets`,
                  signal: Number(avgProgress) >= 50 ? 'positive' : 'neutral',
                },
                {
                  icon: '💡',
                  label: 'Tip:',
                  value: 'SDGs with 0 achieved targets need dedicated multi-challenge campaigns',
                  signal: 'info',
                },
              ]}
            />
          }
        >
          <ThemedBarChart
            data={topSDGsBarData}
            options={{ indexAxis: 'y', scales: { x: { beginAtZero: true } } }}
          />
        </ChartCard>
      </div>

      {/* Filters */}
      <SectionCard title="Filter Targets">
        <div className="flex flex-wrap gap-4">
          {/* SDG Filter */}
          <div>
            <label className={`block text-sm font-medium ${colors.textSecondary} mb-2`}>
              Filter by SDG
            </label>
            <select
              value={selectedSDG || 'all'}
              onChange={(e) =>
                setSelectedSDG(e.target.value === 'all' ? null : parseInt(e.target.value))
              }
              className={`px-4 py-2 rounded-lg ${isDark ? 'bg-slate-700 text-white' : 'bg-gray-100 text-gray-900'}`}
            >
              <option value="all">All SDGs</option>
              {Array.from({ length: 17 }, (_, i) => i + 1).map((num) => (
                <option key={num} value={num}>
                  SDG {num}: {SDG_NAMES[num]}
                </option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div>
            <label className={`block text-sm font-medium ${colors.textSecondary} mb-2`}>
              Filter by Status
            </label>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className={`px-4 py-2 rounded-lg ${isDark ? 'bg-slate-700 text-white' : 'bg-gray-100 text-gray-900'}`}
            >
              <option value="all">All Statuses</option>
              <option value="achieved">Achieved</option>
              <option value="on-track">On Track</option>
              <option value="in-progress">In Progress</option>
              <option value="not-started">Not Started</option>
            </select>
          </div>
        </div>
        <p className={`text-sm ${colors.textMuted} mt-3`}>
          Showing {filteredTargets.length} of {totalTargets} targets
        </p>
      </SectionCard>

      {/* Target Details Table */}
      <SectionCard title="Target Details">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className={`border-b ${isDark ? 'border-slate-700' : 'border-gray-200'}`}>
                <th className={`text-left py-3 px-4 ${colors.textPrimary}`}>SDG</th>
                <th className={`text-left py-3 px-4 ${colors.textPrimary}`}>Target</th>
                <th className={`text-left py-3 px-4 ${colors.textPrimary}`}>Description</th>
                <th className={`text-center py-3 px-4 ${colors.textPrimary}`}>Progress</th>
                <th className={`text-center py-3 px-4 ${colors.textPrimary}`}>Status</th>
                <th className={`text-right py-3 px-4 ${colors.textPrimary}`}>Completions</th>
              </tr>
            </thead>
            <tbody>
              {filteredTargets.length > 0 ? (
                filteredTargets.map((target) => (
                  <tr
                    key={`${target.sdgNumber}-${target.targetNumber}`}
                    className={`border-b ${isDark ? 'border-slate-700/50' : 'border-gray-100'} hover:${isDark ? 'bg-slate-700/30' : 'bg-gray-50'}`}
                  >
                    <td className={`py-3 px-4 font-semibold ${colors.textPrimary}`}>
                      <div className="flex items-center space-x-2">
                        <div
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: target.sdgColor || '#ccc' }}
                        ></div>
                        <span>
                          SDG {target.sdgNumber}:{' '}
                          {SDG_NAMES[target.sdgNumber] || target.sdgName || ''}
                        </span>
                      </div>
                    </td>
                    <td className={`py-3 px-4 font-mono text-sm ${colors.textPrimary}`}>
                      {target.targetNumber}
                    </td>
                    <td className={`py-3 px-4 text-sm ${colors.textSecondary}`}>
                      {target.targetDescription && target.targetDescription.length > 80
                        ? `${String(target.targetDescription).substring(0, 80)}...`
                        : target.targetDescription || 'N/A'}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex flex-col items-center space-y-1">
                        <div className="w-full max-w-[150px]">
                          {getProgressBar(target.progressPercentage || 0)}
                        </div>
                        <span className={`text-xs ${colors.textMuted}`}>
                          {(target.progressPercentage || 0).toFixed(0)}%
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-center">{getStatusBadge(target.status)}</td>
                    <td className={`py-3 px-4 text-right ${colors.textPrimary}`}>
                      {(target.totalCompletions || 0).toLocaleString()}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className={`py-8 text-center ${colors.textMuted}`}>
                    No targets match the selected filters
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </SectionCard>

      {/* Info Box */}
      <SectionCard>
        <div className="flex items-start space-x-4">
          <div className="text-3xl">💡</div>
          <div>
            <h4 className={`font-semibold ${colors.textPrimary} mb-2`}>
              Understanding Target Achievement
            </h4>
            <p className={`text-sm ${colors.textSecondary} mb-3`}>
              Each SDG has specific targets that define measurable outcomes. This view tracks
              progress towards those targets based on challenge completions and user contributions.
            </p>
            <ul className={`text-sm ${colors.textSecondary} space-y-1 list-disc list-inside`}>
              <li>
                <strong>Achieved:</strong> Target has received 100+ completions per associated
                challenge
              </li>
              <li>
                <strong>On Track:</strong> Target has received 50+ completions per challenge
              </li>
              <li>
                <strong>In Progress:</strong> Target has received 20+ completions per challenge
              </li>
              <li>
                <strong>Not Started:</strong> Target has no associated challenges or minimal
                activity
              </li>
            </ul>
          </div>
        </div>
      </SectionCard>
    </div>
  );
};

export default TargetAchievement;
