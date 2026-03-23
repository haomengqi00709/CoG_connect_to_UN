// @author Nishitha Thatha Anil
import React, { useState } from 'react';
import { useTheme } from '../../../../context/ThemeContext';
import { analyticsAPI } from '../../../../services/api';
import { SDG_COLORS, SDG_NAMES } from '../../../../utils/constants';
import StatCard from '../../../../components/advanced-analytics/cards/StatCard';
import ChartCard from '../../../../components/advanced-analytics/cards/ChartCard';
import ThemedAreaChart from '../../../../components/advanced-analytics/charts/ThemedAreaChart';
import ThemedLineChart from '../../../../components/advanced-analytics/charts/ThemedLineChart';
import LoadingState from '../../../../components/advanced-analytics/common/LoadingState';
import ErrorState from '../../../../components/advanced-analytics/common/ErrorState';
import EmptyState from '../../../../components/advanced-analytics/common/EmptyState';
import NerdPanel from '../../../../components/common/NerdPanel';
import useNerdStats from '../../../../hooks/useNerdStats';
import InsightStrip from '../../../../components/advanced-analytics/common/InsightStrip';
import ViewHeader from '../../../../components/advanced-analytics/common/ViewHeader';
import SectionCard from '../../../../components/advanced-analytics/common/SectionCard';
import { useAnalyticsView } from '../../../../hooks/useAnalyticsView';
import { NERD_SQL } from '../../../../utils/nerdSql';

/**
 * Impact Timeline View
 * SDG impact trends and progress over time
 */
const ImpactTimeline = () => {
  const { colors, isDark } = useTheme();
  const { isNerdMode } = useNerdStats();
  const [selectedSDGs, setSelectedSDGs] = useState([1, 3, 13]); // Default selection

  const {
    loading,
    error,
    data: timelineData,
    nerdStats,
    refetch,
  } = useAnalyticsView(async () => {
    const t0 = Date.now();
    const [sdgImpact, topSDGs] = await Promise.all([
      analyticsAPI.getSDGImpactOverTime(),
      analyticsAPI.getTopSDGs(),
    ]);
    const elapsed = Date.now() - t0;
    return {
      data: {
        impact: sdgImpact.data,
        topSDGs: topSDGs.data,
      },
      nerdStats: {
        timeline: { responseTime: elapsed, rowCount: (sdgImpact.data || []).length },
        topSdgs: { responseTime: elapsed, rowCount: (topSDGs.data || []).length },
      },
    };
  });

  if (loading) return <LoadingState message="Loading impact timeline..." />;
  if (error) return <ErrorState error={error} onRetry={refetch} />;
  if (!timelineData)
    return (
      <EmptyState
        title="No Timeline Data"
        message="Impact timeline data is not available at this time."
      />
    );

  const { impact, topSDGs } = timelineData;

  // Prepare stacked area chart for all SDGs
  const allSDGsAreaData = {
    labels: impact?.timeline?.map((item) => item.date) || [],
    datasets:
      topSDGs?.slice(0, 5).map((sdg, idx) => ({
        label: `SDG ${sdg.sdgNumber}: ${SDG_NAMES[sdg.sdgNumber] || sdg.name || ''}`,
        data:
          impact?.timeline?.map((t) => {
            const sdgData = t.sdgs?.find((s) => s.sdgNumber === sdg.sdgNumber);
            return sdgData?.contributions || 0;
          }) || [],
        backgroundColor: isDark
          ? `${SDG_COLORS[sdg.sdgNumber]}99`
          : `${SDG_COLORS[sdg.sdgNumber]}99`,
        borderColor: SDG_COLORS[sdg.sdgNumber] || '#3b82f6',
      })) || [],
  };

  // Prepare line chart for selected SDGs
  const selectedSDGsLineData = {
    labels: impact?.timeline?.map((item) => item.date) || [],
    datasets: selectedSDGs.map((sdgNum, idx) => {
      return {
        label: `SDG ${sdgNum}: ${SDG_NAMES[sdgNum] || ''}`,
        data:
          impact?.timeline?.map((t) => {
            const sdgData = t.sdgs?.find((s) => s.sdgNumber === sdgNum);
            return sdgData?.contributions || 0;
          }) || [],
        borderColor: SDG_COLORS[sdgNum] || '#3b82f6',
        backgroundColor: 'transparent',
        tension: 0.4,
      };
    }),
  };

  // Calculate growth statistics with safe validation
  const latestImpact = impact?.timeline?.[impact.timeline.length - 1];
  const earliestImpact = impact?.timeline?.[0];

  const totalGrowth =
    latestImpact && earliestImpact && earliestImpact.totalContributions > 0
      ? ((latestImpact.totalContributions - earliestImpact.totalContributions) /
          earliestImpact.totalContributions) *
        100
      : 0;

  const safeGrowth = isFinite(totalGrowth) ? totalGrowth : 0;

  const timelineLength = impact?.timeline?.length || 0;
  const selectedSDGNames = selectedSDGs.map((n) => `SDG ${n}`).join(', ');

  return (
    <div className="space-y-6">
      <ViewHeader
        title="Impact Timeline"
        subtitle="SDG impact trends and cumulative progress over time"
      />

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          label="Total Impact"
          value={(latestImpact?.totalContributions || 0).toLocaleString()}
          icon="✨"
          description="Current contributions"
        />
        <StatCard
          label="Growth Rate"
          value={`${safeGrowth.toFixed(1)}%`}
          icon="📈"
          trend={safeGrowth > 0 ? 'up' : safeGrowth < 0 ? 'down' : 'neutral'}
          description="All-time growth"
        />
        <StatCard
          label="Most Active Period"
          value={impact?.peakPeriod?.month ? String(impact.peakPeriod.month) : 'N/A'}
          icon="🏆"
          description={`${(impact?.peakPeriod?.contributions || 0).toLocaleString()} contributions`}
        />
        <StatCard
          label="Tracking Since"
          value={earliestImpact?.date ? String(earliestImpact.date).substring(0, 10) : 'N/A'}
          icon="📅"
          description="Start date"
        />
      </div>

      {/* Charts Row 1 */}
      <ChartCard
        title="Cumulative Impact by SDG (Top 5)"
        subtitle="How the top 5 SDGs have grown over time — stacked area shows both individual trends and total platform impact"
        nerdPanel={
          isNerdMode && (
            <NerdPanel
              inline
              info={{
                title: 'Cumulative Impact by SDG (Top 5)',
                endpoint: '/api/analytics/sdg/impact-timeline',
                params: {},
                description: 'Monthly cumulative impact per SDG, top 5 by total impact shown.',
                sql: `SELECT DATE_TRUNC('month', uc.completedAt) AS month,
  s.sdgNumber, s.name AS sdg_name, s.color,
  COUNT(*) AS completions
FROM "UserChallenge" uc
JOIN "ChallengeSdgMapping" csm ON uc.challengeId=csm.challengeId
JOIN "SDG" s ON csm.sdgId=s.id
WHERE uc.completed=true
  AND uc.completedAt >= NOW() - make_interval(months => $1)
GROUP BY month, s.sdgNumber, s.name, s.color
ORDER BY month, s.sdgNumber`,
                sqlParams: [],
              }}
              responseTime={nerdStats.timeline?.responseTime}
              rowCount={nerdStats.timeline?.rowCount}
              cacheHeader="public, max-age=600, stale-while-revalidate=7200"
            />
          )
        }
        footer={
          <InsightStrip
            items={[
              {
                icon: '📈',
                label: 'All-time growth:',
                value: `${safeGrowth.toFixed(1)}% from start to latest period`,
                signal: safeGrowth > 0 ? 'positive' : 'negative',
              },
              {
                icon: '📅',
                label: 'Periods tracked:',
                value: `${timelineLength} data points`,
                signal: 'info',
              },
              {
                icon: '🏆',
                label: 'Peak period:',
                value: impact?.peakPeriod?.month
                  ? `${impact.peakPeriod.month} — ${(impact.peakPeriod.contributions || 0).toLocaleString()} contributions`
                  : 'N/A',
                signal: 'positive',
              },
              {
                icon: '💡',
                label: 'Tip:',
                value:
                  'Identify months with drops and check if any challenges ended — fill gaps proactively',
                signal: 'info',
              },
            ]}
          />
        }
      >
        <ThemedAreaChart data={allSDGsAreaData} />
      </ChartCard>

      {/* SDG Selector */}
      <SectionCard title="Select SDGs to Compare">
        <div className="flex flex-wrap gap-2">
          {Array.from({ length: 17 }, (_, i) => i + 1).map((num) => (
            <button
              key={num}
              onClick={() => {
                if (selectedSDGs.includes(num)) {
                  setSelectedSDGs(selectedSDGs.filter((s) => s !== num));
                } else if (selectedSDGs.length < 5) {
                  setSelectedSDGs([...selectedSDGs, num]);
                }
              }}
              className={`
                px-4 py-2 rounded-lg font-medium transition-all
                ${
                  selectedSDGs.includes(num)
                    ? 'text-white'
                    : isDark
                      ? 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }
              `}
              style={selectedSDGs.includes(num) ? { backgroundColor: SDG_COLORS[num] } : {}}
            >
              SDG {num}: {SDG_NAMES[num]}
            </button>
          ))}
        </div>
        <p className={`text-sm ${colors.textMuted} mt-2`}>
          Select up to 5 SDGs to compare (Currently: {selectedSDGs.length})
        </p>
      </SectionCard>

      {/* Charts Row 2 */}
      <ChartCard
        title="Selected SDGs Comparison"
        subtitle="Side-by-side trend lines for chosen goals — use this to validate whether campaigns for specific SDGs are driving measurable growth"
        nerdPanel={
          isNerdMode && (
            <NerdPanel
              inline
              info={{
                title: 'Selected SDGs Comparison',
                description:
                  'Top SDGs by total completions — used to populate the SDG selector comparison chart.',
                ...NERD_SQL.topSdgs,
              }}
              responseTime={nerdStats.topSdgs?.responseTime}
              rowCount={nerdStats.topSdgs?.rowCount}
            />
          )
        }
        footer={
          <InsightStrip
            items={[
              { icon: '🔍', label: 'Comparing:', value: selectedSDGNames, signal: 'info' },
              {
                icon: '💡',
                label: 'Insight:',
                value:
                  'Diverging lines after a launch date confirm campaign impact on specific SDGs',
                signal: 'info',
              },
              {
                icon: '📊',
                label: 'Tip:',
                value: 'Swap in low-performing SDGs to spot which need new challenge content',
                signal: 'neutral',
              },
            ]}
          />
        }
      >
        <ThemedLineChart data={selectedSDGsLineData} />
      </ChartCard>

      {/* Impact Milestones */}
      <SectionCard title="Impact Milestones">
        <div className="space-y-4">
          {impact?.milestones?.map((milestone) => (
            <div
              key={`${milestone.title}-${milestone.date}`}
              className={`flex items-start space-x-4 p-4 rounded-lg ${colors.inlineCard}`}
            >
              <div className="text-2xl">🎯</div>
              <div>
                <div className={`font-semibold ${colors.textPrimary}`}>{milestone.title}</div>
                <div className={`text-sm ${colors.textSecondary}`}>
                  {milestone.date} - {milestone.description}
                </div>
              </div>
            </div>
          )) || <p className={colors.textMuted}>No milestones recorded yet.</p>}
        </div>
      </SectionCard>
    </div>
  );
};

export default ImpactTimeline;
