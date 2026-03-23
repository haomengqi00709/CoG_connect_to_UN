// @author Nishitha Thatha Anil
import React from 'react';
import { useTheme } from '../../../../context/ThemeContext';
import { analyticsAPI } from '../../../../services/api';
import StatCard from '../../../../components/advanced-analytics/cards/StatCard';
import ChartCard from '../../../../components/advanced-analytics/cards/ChartCard';
import ThemedBarChart from '../../../../components/advanced-analytics/charts/ThemedBarChart';
import ThemedDoughnutChart from '../../../../components/advanced-analytics/charts/ThemedDoughnutChart';
import DataTable from '../../../../components/advanced-analytics/tables/DataTable';
import LoadingState from '../../../../components/advanced-analytics/common/LoadingState';
import ErrorState from '../../../../components/advanced-analytics/common/ErrorState';
import EmptyState from '../../../../components/advanced-analytics/common/EmptyState';
import InsightStrip from '../../../../components/advanced-analytics/common/InsightStrip';
import ViewHeader from '../../../../components/advanced-analytics/common/ViewHeader';
import NerdPanel from '../../../../components/common/NerdPanel';
import useNerdStats from '../../../../hooks/useNerdStats';
import { useAnalyticsView } from '../../../../hooks/useAnalyticsView';
import { accent, secondary } from '../../../../utils/chartColors';
import { NERD_SQL } from '../../../../utils/nerdSql';

/**
 * Cohort Analysis View
 * Cohort retention analysis using /analytics/community/cohort-retention
 */
const CohortAnalysis = () => {
  const { isDark } = useTheme();
  const { isNerdMode } = useNerdStats();

  const {
    loading,
    error,
    data,
    nerdStats,
    refetch: fetchData,
  } = useAnalyticsView(async () => {
    const t0 = Date.now();
    const [cohortRes, rfmRes] = await Promise.all([
      analyticsAPI.getCohortRetention(),
      analyticsAPI.getUserRFMSegments(),
    ]);
    const elapsed = Date.now() - t0;
    return {
      data: {
        cohort: cohortRes.data || [],
        rfm: rfmRes.data || [],
      },
      nerdStats: {
        cohort: { responseTime: elapsed, rowCount: (cohortRes.data || []).length },
        rfm: { responseTime: elapsed, rowCount: (rfmRes.data || []).length },
      },
    };
  });

  if (loading) return <LoadingState message="Loading cohort analysis..." />;
  if (error) return <ErrorState error={error} onRetry={fetchData} />;

  const { cohort, rfm } = data || { cohort: [], rfm: [] };

  if (!cohort.length && !rfm.length)
    return (
      <EmptyState
        title="No Cohort Data"
        message="Cohort analysis data is not available yet."
        icon="👥"
      />
    );

  // RFM segment distribution — backend returns `segment_name` not `rfm_segment`
  const rfmSegments = {};
  rfm.forEach((u) => {
    const seg = u.segmentName || u.rfmSegment || 'Unknown';
    rfmSegments[seg] = (rfmSegments[seg] || 0) + 1;
  });

  const rfmChartData = {
    labels: Object.keys(rfmSegments).map((s) => s.replace(/_/g, ' ')),
    datasets: [
      {
        data: Object.values(rfmSegments),
        backgroundColor: isDark
          ? ['#a78bfa', '#34d399', '#fb923c', '#60a5fa', '#f472b6', '#fbbf24', '#f87171']
          : ['#7c3aed', '#059669', '#d97706', '#2563eb', '#db2777', '#b45309', '#dc2626'],
        borderWidth: 2,
      },
    ],
  };

  // Cohort retention — backend returns cohort_size, active_users, retention_pct, months_since_join
  // Group by cohort_month, take month 0 (or first entry) for cohort size
  const cohortMonths = [
    ...new Set(
      cohort
        .map((c) => (c.cohortMonth ? new Date(c.cohortMonth).toISOString().slice(0, 7) : null))
        .filter(Boolean),
    ),
  ]
    .sort()
    .slice(-6);

  const getCohortSize = (m) => {
    const rows = cohort.filter(
      (c) => c.cohortMonth && new Date(c.cohortMonth).toISOString().slice(0, 7) === m,
    );
    return parseInt(rows[0]?.cohortSize) || 0;
  };
  const getCohortActive = (m) => {
    const rows = cohort.filter(
      (c) => c.cohortMonth && new Date(c.cohortMonth).toISOString().slice(0, 7) === m,
    );
    return rows.reduce((s, c) => s + (parseInt(c.activeUsers) || 0), 0);
  };

  const retentionBarData = {
    labels: cohortMonths,
    datasets: [
      {
        label: 'Cohort Size',
        data: cohortMonths.map((m) => getCohortSize(m)),
        backgroundColor: accent(isDark),
        borderRadius: 6,
      },
      {
        label: 'Active Users',
        data: cohortMonths.map((m) => getCohortActive(m)),
        backgroundColor: secondary(isDark),
        borderRadius: 6,
      },
    ],
  };

  // RFM stats — backend uses `segment_name`
  const avgRecency = rfm.length
    ? (rfm.reduce((s, u) => s + (parseFloat(u.recencyDays) || 0), 0) / rfm.length).toFixed(0)
    : 0;
  const avgFrequency = rfm.length
    ? (rfm.reduce((s, u) => s + (parseFloat(u.frequency) || 0), 0) / rfm.length).toFixed(1)
    : 0;
  const champions = rfm.filter((u) =>
    ['Champions', 'champions'].includes(u.segmentName || u.rfmSegment || ''),
  ).length;

  // RFM table
  const rfmColumns = [
    { key: 'username', label: 'User', width: '25%' },
    { key: 'rfm_segment', label: 'Segment', width: '20%' },
    { key: 'recency_days', label: 'Recency (days)', width: '18%' },
    { key: 'frequency', label: 'Frequency', width: '15%' },
    { key: 'monetary', label: 'Monetary', width: '22%' },
  ];

  const topRFM = [...rfm]
    .sort((a, b) => (parseFloat(b.frequency) || 0) - (parseFloat(a.frequency) || 0))
    .slice(0, 10)
    .map((u) => ({
      username: u.username || u.name || '—',
      rfm_segment: u.segmentName || u.rfmSegment || '—',
      recency_days: u.recencyDays != null ? Math.round(u.recencyDays) : '—',
      frequency: parseFloat(u.frequency) || 0,
      monetary: u.monetary != null ? `${u.monetary} pts` : '—',
    }));

  // Cohort table
  const cohortColumns = [
    { key: 'cohort_month', label: 'Cohort', width: '20%' },
    { key: 'users_in_cohort', label: 'Cohort Size', width: '18%' },
    { key: 'retained_users', label: 'Retained', width: '18%' },
    { key: 'retention_rate', label: 'Retention Rate', width: '20%' },
    { key: 'avg_completions', label: 'Avg Completions', width: '24%' },
  ];

  const cohortTableData = cohortMonths.map((m) => {
    const size = getCohortSize(m);
    const active = getCohortActive(m);
    const rate = size > 0 ? ((active / size) * 100).toFixed(1) : '0.0';
    const rows = cohort.filter(
      (c) => c.cohortMonth && new Date(c.cohortMonth).toISOString().slice(0, 7) === m,
    );
    const avgRetPct = rows.length
      ? (rows.reduce((s, c) => s + parseFloat(c.retentionPct || 0), 0) / rows.length).toFixed(1)
      : rate;
    return {
      cohort_month: m,
      users_in_cohort: size,
      retained_users: active,
      retention_rate: `${avgRetPct}%`,
      avg_completions:
        rows[0]?.avgCompletions != null ? parseFloat(rows[0].avgCompletions).toFixed(1) : '—',
    };
  });

  // Cohort insight values
  const championPct = rfm.length ? ((champions / rfm.length) * 100).toFixed(0) : 0;
  const atRiskRFM = rfm.filter((u) =>
    ['At-Risk Loyal', 'Churning High-Value', 'Lost Users'].includes(
      u.segmentName || u.rfmSegment || '',
    ),
  ).length;
  const bestCohortRetention = cohortTableData.length
    ? cohortTableData.reduce((best, c) => {
        const rate = parseFloat(c.retentionRate) || 0;
        return rate > (parseFloat(best.retentionRate) || 0) ? c : best;
      }, cohortTableData[0])
    : null;

  return (
    <div className="space-y-6">
      <ViewHeader
        title="Cohort Analysis"
        subtitle="RFM segmentation and cohort retention behavior analysis"
      />

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          icon="👥"
          label="Users Analyzed"
          value={rfm.length}
          description="RFM segments"
          color="blue"
        />
        <StatCard
          icon="🏆"
          label="Champions"
          value={champions}
          trendValue={rfm.length ? `${championPct}%` : '0%'}
          description="Top segment"
          color="green"
        />
        <StatCard
          icon="📅"
          label="Avg Recency"
          value={`${avgRecency}d`}
          description="Days since last activity"
          color="orange"
        />
        <StatCard
          icon="🔄"
          label="Avg Frequency"
          value={avgFrequency}
          description="Avg completions"
          color="purple"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard
          title="RFM Segment Distribution"
          subtitle="Recency–Frequency–Monetary segmentation — identifies your most and least valuable user groups"
          nerdPanel={
            isNerdMode && (
              <NerdPanel
                inline
                info={{
                  title: 'RFM Segment Distribution',
                  description:
                    'RFM segmentation — segment_name assigned by recency, frequency, and monetary (sdg_points) thresholds.',
                  ...NERD_SQL.rfmSegments,
                }}
                responseTime={nerdStats.rfm?.responseTime}
                rowCount={nerdStats.rfm?.rowCount}
              />
            )
          }
          footer={
            <InsightStrip
              items={[
                {
                  icon: '🏆',
                  label: 'Champions:',
                  value: `${champions} users (${championPct}%) — high value, keep engaged`,
                  signal: Number(championPct) >= 15 ? 'positive' : 'neutral',
                },
                {
                  icon: '⚠️',
                  label: 'At-risk segments:',
                  value: `${atRiskRFM} users need immediate re-engagement`,
                  signal: atRiskRFM > 0 ? 'negative' : 'positive',
                },
                {
                  icon: '💡',
                  label: 'Priority:',
                  value: 'Focus retention efforts on "At Risk" and "Cannot Lose" segments',
                  signal: 'info',
                },
              ]}
            />
          }
        >
          <ThemedDoughnutChart data={rfmChartData} />
        </ChartCard>

        {cohortMonths.length > 0 && (
          <ChartCard
            title="Cohort Retention by Month"
            subtitle="How many users from each signup cohort are still active — reveals onboarding effectiveness over time"
            nerdPanel={
              isNerdMode && (
                <NerdPanel
                  inline
                  info={{
                    title: 'Cohort Retention by Month',
                    description:
                      'Monthly cohort retention — users from each signup cohort still active after first month.',
                    ...NERD_SQL.cohortRetention,
                  }}
                  responseTime={nerdStats.cohort?.responseTime}
                  rowCount={nerdStats.cohort?.rowCount}
                />
              )
            }
            footer={
              <InsightStrip
                items={[
                  {
                    icon: '📅',
                    label: 'Cohorts tracked:',
                    value: `${cohortMonths.length} months`,
                    signal: 'info',
                  },
                  ...(bestCohortRetention
                    ? [
                        {
                          icon: '🏆',
                          label: 'Best cohort:',
                          value: `${bestCohortRetention.cohortMonth} — ${bestCohortRetention.retentionRate} retention`,
                          signal: 'positive',
                        },
                      ]
                    : []),
                  {
                    icon: '💡',
                    label: 'Insight:',
                    value: 'Use best-cohort onboarding patterns for new signups',
                    signal: 'info',
                  },
                ]}
              />
            }
          >
            <ThemedBarChart data={retentionBarData} />
          </ChartCard>
        )}
      </div>

      {/* Cohort table */}
      {cohortTableData.length > 0 && (
        <ChartCard
          title="Monthly Cohort Retention"
          height="auto"
          nerdPanel={
            isNerdMode && (
              <NerdPanel
                inline
                info={{
                  title: 'Monthly Cohort Retention',
                  description:
                    'Monthly cohort retention — users from each signup cohort still active after first month.',
                  ...NERD_SQL.cohortRetention,
                }}
                responseTime={nerdStats.cohort?.responseTime}
                rowCount={nerdStats.cohort?.rowCount}
              />
            )
          }
        >
          <DataTable columns={cohortColumns} data={cohortTableData} emptyMessage="No cohort data" />
        </ChartCard>
      )}

      {/* RFM Top Users */}
      {topRFM.length > 0 && (
        <ChartCard
          title="Top Users by RFM"
          height="auto"
          nerdPanel={
            isNerdMode && (
              <NerdPanel
                inline
                info={{
                  title: 'Top Users by RFM',
                  description:
                    'RFM segmentation — segment_name assigned by recency, frequency, and monetary (sdg_points) thresholds.',
                  ...NERD_SQL.rfmSegments,
                }}
                responseTime={nerdStats.rfm?.responseTime}
                rowCount={nerdStats.rfm?.rowCount}
              />
            )
          }
        >
          <DataTable columns={rfmColumns} data={topRFM} emptyMessage="No RFM data" />
        </ChartCard>
      )}
    </div>
  );
};

export default CohortAnalysis;
