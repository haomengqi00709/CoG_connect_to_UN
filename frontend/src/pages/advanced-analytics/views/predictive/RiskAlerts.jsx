// @author Nishitha Thatha Anil
import React from 'react';
import { useTheme } from '../../../../context/ThemeContext';
import { analyticsAPI } from '../../../../services/api';
import { NERD_SQL } from '../../../../utils/nerdSql';
import StatCard from '../../../../components/advanced-analytics/cards/StatCard';
import ChartCard from '../../../../components/advanced-analytics/cards/ChartCard';
import ThemedBarChart from '../../../../components/advanced-analytics/charts/ThemedBarChart';
import ThemedDoughnutChart from '../../../../components/advanced-analytics/charts/ThemedDoughnutChart';
import DataTable from '../../../../components/advanced-analytics/tables/DataTable';
import LoadingState from '../../../../components/advanced-analytics/common/LoadingState';
import ErrorState from '../../../../components/advanced-analytics/common/ErrorState';
import EmptyState from '../../../../components/advanced-analytics/common/EmptyState';
import ViewHeader from '../../../../components/advanced-analytics/common/ViewHeader';
import NerdPanel from '../../../../components/common/NerdPanel';
import useNerdStats from '../../../../hooks/useNerdStats';
import { useAnalyticsView } from '../../../../hooks/useAnalyticsView';

/**
 * Risk Alerts View
 * Churn risk + completion likelihood risk analysis
 */
const RiskAlerts = () => {
  const { isDark } = useTheme();
  const { isNerdMode } = useNerdStats();

  const { loading, error, data, nerdStats, refetch } = useAnalyticsView(async () => {
    const t0 = Date.now();
    const [churnRes, completionRes] = await Promise.all([
      analyticsAPI.getChurnRiskPrediction(),
      analyticsAPI.getCompletionLikelihood(),
    ]);
    const elapsed = Date.now() - t0;

    return {
      data: {
        churn: churnRes.data || [],
        completion: completionRes.data || [],
      },
      nerdStats: {
        churn: { responseTime: elapsed, rowCount: (churnRes.data || []).length },
        completion: { responseTime: elapsed, rowCount: (completionRes.data || []).length },
      },
    };
  });

  if (loading) return <LoadingState message="Loading risk alerts..." />;
  if (error) return <ErrorState error={error} onRetry={refetch} />;
  if (!data || (!data.churn.length && !data.completion.length))
    return (
      <EmptyState title="No Risk Data" message="Risk alert data is not available yet." icon="⚠️" />
    );

  const { churn, completion } = data;

  // Churn risk summary
  const highChurnRisk = churn.filter((u) => u.churnRiskScore >= 70).length;
  const mediumChurnRisk = churn.filter(
    (u) => u.churnRiskScore >= 40 && u.churnRiskScore < 70,
  ).length;
  const lowChurnRisk = churn.filter((u) => u.churnRiskScore < 40).length;

  // Completion likelihood summary
  const highLikelihood = completion.filter((u) => (u.avgCompletionLikelihood || 0) >= 70).length;
  const lowLikelihood = completion.filter((u) => (u.avgCompletionLikelihood || 0) < 30).length;

  // Risk overview donut
  const riskOverviewData = {
    labels: ['High Churn Risk', 'Medium Churn Risk', 'Low Churn Risk'],
    datasets: [
      {
        data: [highChurnRisk, mediumChurnRisk, lowChurnRisk],
        backgroundColor: isDark
          ? ['#ef4444', '#f59e0b', '#34d399']
          : ['#ef4444', '#f59e0b', '#10b981'],
        borderWidth: 2,
      },
    ],
  };

  // Completion likelihood distribution
  const likelihoodBuckets = [0, 25, 50, 75];
  const likelihoodData = {
    labels: likelihoodBuckets.map((b) => `${b}–${b + 24}%`),
    datasets: [
      {
        label: 'Users',
        data: likelihoodBuckets.map(
          (b) =>
            completion.filter(
              (u) =>
                (u.avgCompletionLikelihood || 0) >= b && (u.avgCompletionLikelihood || 0) < b + 25,
            ).length,
        ),
        backgroundColor: likelihoodBuckets.map((b) =>
          b >= 75
            ? 'rgba(16,185,129,0.8)'
            : b >= 50
              ? 'rgba(245,158,11,0.8)'
              : 'rgba(239,68,68,0.8)',
        ),
        borderRadius: 6,
      },
    ],
  };

  // Build active alerts
  const alerts = [];

  // High churn risk alert
  if (highChurnRisk > 0) {
    alerts.push({
      severity: '🔴 Critical',
      type: 'Churn Risk',
      count: highChurnRisk,
      message: `${highChurnRisk} users have churn risk score ≥70`,
      action: 'Send re-engagement campaign',
    });
  }

  if (mediumChurnRisk > 0) {
    alerts.push({
      severity: '🟡 Warning',
      type: 'Churn Risk',
      count: mediumChurnRisk,
      message: `${mediumChurnRisk} users have churn risk score 40–69`,
      action: 'Monitor and send nudges',
    });
  }

  if (lowLikelihood > 0) {
    alerts.push({
      severity: '🟠 Moderate',
      type: 'Completion Risk',
      count: lowLikelihood,
      message: `${lowLikelihood} users unlikely to complete challenges`,
      action: 'Suggest easier challenges',
    });
  }

  if (highLikelihood > 0) {
    alerts.push({
      severity: '🟢 Opportunity',
      type: 'Engagement',
      count: highLikelihood,
      message: `${highLikelihood} users have high completion likelihood`,
      action: 'Offer advanced challenges',
    });
  }

  const alertColumns = [
    { key: 'severity', label: 'Severity', width: '18%' },
    { key: 'type', label: 'Type', width: '20%' },
    { key: 'count', label: 'Users', width: '12%' },
    { key: 'message', label: 'Alert', width: '30%' },
    { key: 'action', label: 'Recommended Action', width: '20%' },
  ];

  // Critical at-risk users table
  const criticalUsers = [...churn]
    .filter((u) => u.churnRiskScore >= 70)
    .sort((a, b) => b.churnRiskScore - a.churnRiskScore)
    .slice(0, 8)
    .map((u) => ({
      username: u.username || u.name || '—',
      churn_score: `${u.churnRiskScore}/100`,
      days_inactive: u.daysSinceLastActivity ?? '—',
      action: u.recommendedAction || 'Send re-engagement email',
    }));

  const criticalColumns = [
    { key: 'username', label: 'User', width: '28%' },
    { key: 'churn_score', label: 'Risk Score', width: '20%' },
    { key: 'days_inactive', label: 'Days Inactive', width: '22%' },
    { key: 'action', label: 'Action', width: '30%' },
  ];

  return (
    <div className="space-y-6">
      <ViewHeader
        title="Risk Alerts"
        subtitle="Active risk alerts and recommended intervention actions"
      />

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          icon="🔴"
          label="Critical Alerts"
          value={highChurnRisk}
          description="High churn risk users"
          color="red"
        />
        <StatCard
          icon="🟡"
          label="Warning Alerts"
          value={mediumChurnRisk + lowLikelihood}
          description="Medium risk / low completion"
          color="orange"
        />
        <StatCard
          icon="🟢"
          label="Opportunities"
          value={highLikelihood}
          description="High completion likelihood"
          color="green"
        />
        <StatCard
          icon="📊"
          label="Total Monitored"
          value={churn.length}
          description="Users in risk system"
          color="blue"
        />
      </div>

      {/* Active Alerts Table */}
      <ChartCard
        title="Active Risk Alerts"
        nerdPanel={
          isNerdMode && (
            <NerdPanel
              inline
              info={{
                title: 'Active Risk Alerts',
                description:
                  'Churn risk score per user — computed from days_since_last_activity with tiered thresholds.',
                ...NERD_SQL.churnRisk,
              }}
              responseTime={nerdStats.churn?.responseTime}
              rowCount={nerdStats.churn?.rowCount}
            />
          )
        }
      >
        <DataTable columns={alertColumns} data={alerts} emptyMessage="No active alerts" />
      </ChartCard>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard
          title="Churn Risk Distribution"
          nerdPanel={
            isNerdMode && (
              <NerdPanel
                inline
                info={{
                  title: 'Churn Risk Distribution',
                  description:
                    'Churn risk score per user — computed from days_since_last_activity with tiered thresholds.',
                  ...NERD_SQL.churnRisk,
                }}
                responseTime={nerdStats.churn?.responseTime}
                rowCount={nerdStats.churn?.rowCount}
              />
            )
          }
        >
          <ThemedDoughnutChart data={riskOverviewData} />
        </ChartCard>

        {completion.length > 0 && (
          <ChartCard
            title="Completion Likelihood Distribution"
            nerdPanel={
              isNerdMode && (
                <NerdPanel
                  inline
                  info={{
                    title: 'Completion Likelihood Distribution',
                    endpoint: '/api/analytics/predictive/completion-likelihood',
                    params: {},
                    description:
                      'Average completion rate per user — users with high rates are unlikely to churn.',
                    sql: `SELECT u.id, u.username,
  AVG(CASE WHEN uc.completed=true THEN 100.0 ELSE 0.0 END) AS avg_completion_likelihood
FROM "User" u
LEFT JOIN "UserChallenge" uc ON uc.userId=u.id
GROUP BY u.id, u.username
HAVING COUNT(uc.id) > 0
ORDER BY avg_completion_likelihood DESC`,
                    sqlParams: [],
                  }}
                  responseTime={nerdStats.completion?.responseTime}
                  rowCount={nerdStats.completion?.rowCount}
                  cacheHeader="public, max-age=300, stale-while-revalidate=3600"
                />
              )
            }
          >
            <ThemedBarChart
              data={likelihoodData}
              options={{ plugins: { legend: { display: false } } }}
            />
          </ChartCard>
        )}
      </div>

      {/* Critical Users */}
      {criticalUsers.length > 0 && (
        <ChartCard
          title="Critical At-Risk Users"
          subtitle="Immediate action required"
          nerdPanel={
            isNerdMode && (
              <NerdPanel
                inline
                info={{
                  title: 'Critical At-Risk Users',
                  description:
                    'Churn risk score per user — computed from days_since_last_activity with tiered thresholds.',
                  ...NERD_SQL.churnRisk,
                }}
                responseTime={nerdStats.churn?.responseTime}
                rowCount={nerdStats.churn?.rowCount}
              />
            )
          }
        >
          <DataTable
            columns={criticalColumns}
            data={criticalUsers}
            emptyMessage="No critical users"
          />
        </ChartCard>
      )}
    </div>
  );
};

export default RiskAlerts;
