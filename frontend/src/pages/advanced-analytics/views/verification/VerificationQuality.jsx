// @author Nishitha Thatha Anil
import React from 'react';
import { useTheme } from '../../../../context/ThemeContext';
import { analyticsAPI } from '../../../../services/api';
import { accent } from '../../../../utils/chartColors';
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
 * Verification & Quality Analytics View
 */
const VerificationQuality = () => {
  const { isDark } = useTheme();
  const { isNerdMode } = useNerdStats();

  const { loading, error, data, nerdStats, refetch } = useAnalyticsView(async () => {
    const t0 = Date.now();
    const [perfRes, qualityRes] = await Promise.all([
      analyticsAPI.getVerificationPerformance(),
      analyticsAPI.getDataQualityMetrics(),
    ]);
    const elapsed = Date.now() - t0;

    return {
      data: {
        performance: perfRes.data || [],
        quality: qualityRes.data || {},
      },
      nerdStats: {
        performance: { responseTime: elapsed, rowCount: (perfRes.data || []).length },
        quality: { responseTime: elapsed, rowCount: (qualityRes.data || []).length },
      },
    };
  });

  if (loading) return <LoadingState message="Loading verification analytics..." />;
  if (error) return <ErrorState error={error} onRetry={refetch} />;
  if (!data)
    return (
      <EmptyState
        title="No Verification Data"
        message="Verification data is not available yet."
        icon="✅"
      />
    );

  const { performance, quality } = data;

  // performance rows from getVerificationPerformance:
  // { verified_by, verifier_username, user_type, total_verifications, successful_completions,
  //   avg_days_to_verify, first_verification, latest_verification,
  //   unique_challenges_verified, active_months, avg_verifications_per_month }

  const topExperts = [...performance]
    .sort((a, b) => (parseInt(b.totalVerifications) || 0) - (parseInt(a.totalVerifications) || 0))
    .slice(0, 8);

  const expertBarData = topExperts.length
    ? {
        labels: topExperts.map((e) => e.verifierUsername || `Verifier ${e.verifiedBy || ''}`),
        datasets: [
          {
            label: 'Verifications Done',
            data: topExperts.map((e) => parseInt(e.totalVerifications) || 0),
            backgroundColor: accent(isDark),
            borderRadius: 6,
          },
        ],
      }
    : null;

  // quality rows from getDataQualityMetrics (UNION of user_challenges + posts rows):
  // { table_name, total_rows, completed_rows, missing_completed_at, unverified_completions,
  //   has_location, has_impact_description, has_quantity,
  //   location_completeness_pct, description_completeness_pct }
  const qualityRows = Array.isArray(quality) ? quality : [];
  const ucQuality = qualityRows.find((q) => q.tableName === 'user_challenges') || {};
  const totalCompletions = parseInt(ucQuality.completedRows) || 0;
  const verifiedCount = totalCompletions - (parseInt(ucQuality.unverifiedCompletions) || 0);
  const withLocation = parseInt(ucQuality.hasLocation) || 0;
  const withNotes = parseInt(ucQuality.hasImpactDescription) || 0;
  const withQuantity = parseInt(ucQuality.hasQuantity) || 0;

  const verificationRate = totalCompletions
    ? ((verifiedCount / totalCompletions) * 100).toFixed(1)
    : 0;
  const locationRate = totalCompletions ? ((withLocation / totalCompletions) * 100).toFixed(1) : 0;

  // Verification status doughnut
  const verificationStatusData = {
    labels: ['Verified', 'Unverified'],
    datasets: [
      {
        data: [verifiedCount, totalCompletions - verifiedCount],
        backgroundColor: isDark ? ['#34d399', '#f87171'] : ['#10b981', '#ef4444'],
        borderWidth: 2,
      },
    ],
  };

  // Data quality chart
  const dataQualityData = {
    labels: ['With Location', 'With Notes', 'With Quantity', 'Verified'],
    datasets: [
      {
        label: 'Completions',
        data: [withLocation, withNotes, withQuantity, verifiedCount],
        backgroundColor: isDark
          ? ['#60a5fa', '#a78bfa', '#fbbf24', '#34d399']
          : ['#2563eb', '#7c3aed', '#d97706', '#10b981'],
        borderRadius: 6,
      },
    ],
  };

  // Expert performance table
  const expertColumns = [
    { key: 'expert', label: 'Expert', width: '30%' },
    { key: 'verifications', label: 'Verifications', width: '20%' },
    { key: 'avg_days', label: 'Avg Days', width: '20%' },
    { key: 'challenges', label: 'Challenges', width: '15%' },
    { key: 'per_month', label: 'Per Month', width: '15%' },
  ];

  const expertTableData = topExperts.map((e) => ({
    expert: e.verifierUsername || `Verifier ${e.verifiedBy || ''}`,
    verifications: parseInt(e.totalVerifications) || 0,
    avg_days: e.avgDaysToVerify != null ? parseFloat(e.avgDaysToVerify).toFixed(1) : '—',
    challenges: parseInt(e.uniqueChallengesVerified) || 0,
    per_month:
      e.avgVerificationsPerMonth != null ? parseFloat(e.avgVerificationsPerMonth).toFixed(1) : '—',
  }));

  return (
    <div className="space-y-6">
      <ViewHeader
        title="Verification & Quality"
        subtitle="Expert verification performance and data quality metrics"
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          icon="✅"
          label="Verified Completions"
          value={verifiedCount}
          trendValue={`${verificationRate}%`}
          description="Of all completions"
          color="green"
        />
        <StatCard
          icon="📍"
          label="With Location"
          value={withLocation}
          trendValue={`${locationRate}%`}
          description="Have GPS coordinates"
          color="blue"
        />
        <StatCard
          icon="📝"
          label="With Notes"
          value={withNotes}
          description="Have impact description"
          color="purple"
        />
        <StatCard
          icon="👨‍🔬"
          label="Active Verifiers"
          value={topExperts.length}
          description="Users who verified"
          color="orange"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {totalCompletions > 0 && (
          <ChartCard
            title="Verification Status Distribution"
            nerdPanel={
              isNerdMode && (
                <NerdPanel
                  inline
                  info={{
                    title: 'Verification Status Distribution',
                    endpoint: '/api/analytics/verification/data-quality',
                    params: {},
                    description:
                      'Data quality metrics from user_challenges — verified vs unverified completion counts.',
                    sql: `SELECT 'user_challenges' AS table_name,
  COUNT(*) AS total_rows,
  COUNT(*) FILTER (WHERE completed=true) AS completed_rows,
  COUNT(*) FILTER (WHERE completed=true AND completed_at IS NULL) AS missing_completed_at,
  COUNT(*) FILTER (WHERE completed=true AND verification_status != 'verified') AS unverified_completions,
  COUNT(*) FILTER (WHERE location IS NOT NULL AND location != '') AS has_location,
  COUNT(*) FILTER (WHERE impact_description IS NOT NULL AND impact_description != '') AS has_impact_description,
  COUNT(*) FILTER (WHERE quantity IS NOT NULL AND quantity > 0) AS has_quantity
FROM "UserChallenge"`,
                    sqlParams: [],
                  }}
                  responseTime={nerdStats.quality?.responseTime}
                  rowCount={nerdStats.quality?.rowCount}
                  cacheHeader="public, max-age=300, stale-while-revalidate=3600"
                />
              )
            }
          >
            <ThemedDoughnutChart data={verificationStatusData} />
          </ChartCard>
        )}

        <ChartCard
          title="Data Quality Metrics"
          subtitle="Completions with enrichment data"
          nerdPanel={
            isNerdMode && (
              <NerdPanel
                inline
                info={{
                  title: 'Data Quality Metrics',
                  endpoint: '/api/analytics/verification/data-quality',
                  params: {},
                  description:
                    'Data quality metrics from user_challenges — verified vs unverified completion counts.',
                  sql: `SELECT 'user_challenges' AS table_name,
  COUNT(*) AS total_rows,
  COUNT(*) FILTER (WHERE completed=true) AS completed_rows,
  COUNT(*) FILTER (WHERE completed=true AND completed_at IS NULL) AS missing_completed_at,
  COUNT(*) FILTER (WHERE completed=true AND verification_status != 'verified') AS unverified_completions,
  COUNT(*) FILTER (WHERE location IS NOT NULL AND location != '') AS has_location,
  COUNT(*) FILTER (WHERE impact_description IS NOT NULL AND impact_description != '') AS has_impact_description,
  COUNT(*) FILTER (WHERE quantity IS NOT NULL AND quantity > 0) AS has_quantity
FROM "UserChallenge"`,
                  sqlParams: [],
                }}
                responseTime={nerdStats.quality?.responseTime}
                rowCount={nerdStats.quality?.rowCount}
                cacheHeader="public, max-age=300, stale-while-revalidate=3600"
              />
            )
          }
        >
          <ThemedBarChart
            data={dataQualityData}
            options={{ plugins: { legend: { display: false } } }}
          />
        </ChartCard>
      </div>

      {expertBarData && (
        <ChartCard
          title="Top Verifier Performance"
          subtitle="Sorted by total verifications"
          nerdPanel={
            isNerdMode && (
              <NerdPanel
                inline
                info={{
                  title: 'Top Verifier Performance',
                  endpoint: '/api/analytics/verification/performance',
                  params: {},
                  description:
                    'Per-verifier totals — verifications done, avg days to verify, unique challenges handled.',
                  sql: `SELECT uc.verified_by, u.username AS verifier_username, u.userType,
  COUNT(uc.id) AS total_verifications,
  COUNT(uc.id) FILTER (WHERE uc.completed=true) AS successful_completions,
  AVG(EXTRACT(DAY FROM (uc.updatedAt - uc.completedAt)))
    FILTER (WHERE uc.verificationStatus='verified') AS avg_days_to_verify,
  MIN(uc.updatedAt) AS first_verification,
  MAX(uc.updatedAt) AS latest_verification,
  COUNT(DISTINCT uc.challengeId) AS unique_challenges_verified
FROM "UserChallenge" uc
JOIN "User" u ON u.id=uc.verified_by
WHERE uc.verified_by IS NOT NULL
GROUP BY uc.verified_by, u.username, u.userType
ORDER BY total_verifications DESC`,
                  sqlParams: [],
                }}
                responseTime={nerdStats.performance?.responseTime}
                rowCount={nerdStats.performance?.rowCount}
                cacheHeader="public, max-age=300, stale-while-revalidate=3600"
              />
            )
          }
        >
          <ThemedBarChart
            data={expertBarData}
            options={{ plugins: { legend: { display: false } } }}
          />
        </ChartCard>
      )}

      {expertTableData.length > 0 && (
        <ChartCard
          title="Expert Verification Details"
          height="auto"
          nerdPanel={
            isNerdMode && (
              <NerdPanel
                inline
                info={{
                  title: 'Expert Verification Details',
                  endpoint: '/api/analytics/verification/performance',
                  params: {},
                  description:
                    'Per-verifier totals — verifications done, avg days to verify, unique challenges handled.',
                  sql: `SELECT uc.verified_by, u.username AS verifier_username, u.userType,
  COUNT(uc.id) AS total_verifications,
  COUNT(uc.id) FILTER (WHERE uc.completed=true) AS successful_completions,
  AVG(EXTRACT(DAY FROM (uc.updatedAt - uc.completedAt)))
    FILTER (WHERE uc.verificationStatus='verified') AS avg_days_to_verify,
  MIN(uc.updatedAt) AS first_verification,
  MAX(uc.updatedAt) AS latest_verification,
  COUNT(DISTINCT uc.challengeId) AS unique_challenges_verified
FROM "UserChallenge" uc
JOIN "User" u ON u.id=uc.verified_by
WHERE uc.verified_by IS NOT NULL
GROUP BY uc.verified_by, u.username, u.userType
ORDER BY total_verifications DESC`,
                  sqlParams: [],
                }}
                responseTime={nerdStats.performance?.responseTime}
                rowCount={nerdStats.performance?.rowCount}
                cacheHeader="public, max-age=300, stale-while-revalidate=3600"
              />
            )
          }
        >
          <DataTable columns={expertColumns} data={expertTableData} emptyMessage="No expert data" />
        </ChartCard>
      )}
    </div>
  );
};

export default VerificationQuality;
