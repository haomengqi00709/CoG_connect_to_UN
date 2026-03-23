// @author Nishitha Thatha Anil
import React from 'react';
import { useTheme } from '../../../../context/ThemeContext';
import { analyticsAPI } from '../../../../services/api';
import StatCard from '../../../../components/advanced-analytics/cards/StatCard';
import ChartCard from '../../../../components/advanced-analytics/cards/ChartCard';
import ThemedBarChart from '../../../../components/advanced-analytics/charts/ThemedBarChart';
import DataTable from '../../../../components/advanced-analytics/tables/DataTable';
import LoadingState from '../../../../components/advanced-analytics/common/LoadingState';
import ErrorState from '../../../../components/advanced-analytics/common/ErrorState';
import EmptyState from '../../../../components/advanced-analytics/common/EmptyState';
import InsightStrip from '../../../../components/advanced-analytics/common/InsightStrip';
import ViewHeader from '../../../../components/advanced-analytics/common/ViewHeader';
import SectionCard from '../../../../components/advanced-analytics/common/SectionCard';
import NerdPanel from '../../../../components/common/NerdPanel';
import useNerdStats from '../../../../hooks/useNerdStats';
import { useAnalyticsView } from '../../../../hooks/useAnalyticsView';
import { accent, secondary } from '../../../../utils/chartColors';

/**
 * Expert Contributions View
 * Research paper submissions, challenge creation, and verification quality by expert.
 */
const ExpertContributions = () => {
  const { colors, isDark } = useTheme();
  const { isNerdMode } = useNerdStats();

  const {
    loading,
    error,
    data,
    nerdStats,
    refetch: fetchData,
  } = useAnalyticsView(async () => {
    const t0 = Date.now();
    const res = await analyticsAPI.getExpertContributions();
    const elapsed = Date.now() - t0;
    const rows = Array.isArray(res.data) ? res.data : [];
    return {
      data: rows,
      nerdStats: {
        experts: { responseTime: elapsed, rowCount: rows.length },
      },
    };
  });

  if (loading) return <LoadingState message="Loading expert contributions..." />;
  if (error) return <ErrorState error={error} onRetry={fetchData} />;
  if (!data || data.length === 0)
    return (
      <EmptyState
        title="No Expert Data"
        message="Expert contribution data is not available yet."
        icon="🔬"
      />
    );

  // Aggregate totals
  const totalExperts = data.length;
  const totalPapersApproved = data.reduce((s, e) => s + (parseInt(e.papersApproved) || 0), 0);
  const totalVerifications = data.reduce(
    (s, e) => s + (parseInt(e.verificationsPerformed) || 0),
    0,
  );
  const avgReviewHours =
    data.length > 0
      ? (data.reduce((s, e) => s + (parseFloat(e.avgReviewHours) || 0), 0) / data.length).toFixed(1)
      : '0.0';

  // Top 10 experts by papers approved for bar chart
  const top10 = [...data]
    .sort((a, b) => (parseInt(b.papersApproved) || 0) - (parseInt(a.papersApproved) || 0))
    .slice(0, 10);

  const topExpertsBarData = {
    labels: top10.map((e) => e.username || e.name || `Expert ${e.id}`),
    datasets: [
      {
        label: 'Papers Approved',
        data: top10.map((e) => parseInt(e.papersApproved) || 0),
        backgroundColor: accent(isDark),
        borderRadius: 5,
      },
      {
        label: 'Papers Submitted',
        data: top10.map((e) => parseInt(e.papersSubmitted) || 0),
        backgroundColor: secondary(isDark),
        borderRadius: 5,
      },
    ],
  };

  // DataTable columns & rows
  const columns = [
    { key: 'username', label: 'Username', width: '18%' },
    { key: 'userType', label: 'Type', width: '12%' },
    { key: 'papersSubmitted', label: 'Submitted', width: '12%' },
    { key: 'papersApproved', label: 'Approved', width: '12%' },
    { key: 'avgReviewHours', label: 'Avg Review (h)', width: '14%' },
    { key: 'challengesCreated', label: 'Challenges', width: '12%' },
    { key: 'verificationsPerformed', label: 'Verifications', width: '14%' },
  ];

  const tableRows = data.map((e) => ({
    username: e.username || e.name || `Expert ${e.id}`,
    userType: e.userType || '—',
    papersSubmitted: parseInt(e.papersSubmitted) || 0,
    papersApproved: parseInt(e.papersApproved) || 0,
    avgReviewHours: e.avgReviewHours != null ? parseFloat(e.avgReviewHours).toFixed(1) : '—',
    challengesCreated: parseInt(e.challengesCreated) || 0,
    verificationsPerformed: parseInt(e.verificationsPerformed) || 0,
  }));

  const approvalRate =
    data.reduce((s, e) => s + (parseInt(e.papersSubmitted) || 0), 0) > 0
      ? (
          (totalPapersApproved / data.reduce((s, e) => s + (parseInt(e.papersSubmitted) || 0), 0)) *
          100
        ).toFixed(1)
      : '0.0';

  return (
    <div className="space-y-6">
      <ViewHeader
        title="Expert Contributions"
        subtitle="Research paper submissions, challenge creation, and verification quality by expert"
      />

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          icon="🔬"
          label="Total Experts"
          value={totalExperts}
          description="Active contributor accounts"
          color="blue"
        />
        <StatCard
          icon="📄"
          label="Papers Approved"
          value={totalPapersApproved}
          description={`${approvalRate}% approval rate`}
          color="green"
        />
        <StatCard
          icon="✅"
          label="Verifications Performed"
          value={totalVerifications}
          description="Peer verifications completed"
          color="purple"
        />
        <StatCard
          icon="⏱️"
          label="Avg Review Time"
          value={`${avgReviewHours}h`}
          description="Mean hours per paper"
          color="orange"
        />
      </div>

      {/* Bar chart: top experts by papers */}
      <ChartCard
        title="Top 10 Experts — Papers Submitted vs Approved"
        subtitle="Highlights the most prolific research contributors and their approval success rate"
        nerdPanel={
          isNerdMode && (
            <NerdPanel
              inline
              info={{
                title: 'Expert Contributions',
                endpoint: '/api/analytics/expert/contributions',
                params: {},
                description:
                  'Per-expert paper counts, average review hours, challenge creation, and verifications performed.',
                sql: `SELECT u.id, u.username, u."userType",
  COUNT(DISTINCT rp.id) FILTER (WHERE rp.status = 'PENDING' OR rp.status = 'APPROVED') AS papers_submitted,
  COUNT(DISTINCT rp.id) FILTER (WHERE rp.status = 'APPROVED') AS papers_approved,
  ROUND(AVG(EXTRACT(EPOCH FROM (rp."reviewedAt" - rp."submittedAt"))/3600)::numeric, 1) AS avg_review_hours,
  COUNT(DISTINCT c.id) AS challenges_created,
  COUNT(DISTINCT uc.id) FILTER (WHERE uc."verificationStatus" = 'VERIFIED') AS verifications_performed
FROM "User" u
LEFT JOIN "ResearchPaper" rp ON rp."authorId" = u.id
LEFT JOIN "Challenge" c ON c."createdById" = u.id
LEFT JOIN "UserChallenge" uc ON uc."verifiedById" = u.id
WHERE u."userType" IN ('EXPERT', 'ANALYST', 'ADMIN')
GROUP BY u.id, u.username, u."userType"
ORDER BY papers_approved DESC`,
                sqlParams: [],
              }}
              responseTime={nerdStats.experts?.responseTime}
              rowCount={nerdStats.experts?.rowCount}
            />
          )
        }
        footer={
          <InsightStrip
            items={[
              {
                icon: '📄',
                label: 'Approval rate:',
                value: `${approvalRate}% of submitted papers get approved`,
                signal: Number(approvalRate) >= 70 ? 'positive' : 'neutral',
              },
              {
                icon: '⏱️',
                label: 'Avg review time:',
                value: `${avgReviewHours}h per paper`,
                signal: parseFloat(avgReviewHours) <= 24 ? 'positive' : 'neutral',
              },
              {
                icon: '💡',
                label: 'Tip:',
                value:
                  'Recognise top reviewers with a leaderboard to incentivise faster turnaround',
                signal: 'info',
              },
            ]}
          />
        }
      >
        <ThemedBarChart
          data={topExpertsBarData}
          options={{
            indexAxis: 'y',
            scales: { x: { beginAtZero: true } },
          }}
        />
      </ChartCard>

      {/* Full data table */}
      <ChartCard title="All Expert Contributions" height="auto">
        <DataTable
          columns={columns}
          data={tableRows}
          emptyMessage="No expert contribution data available"
        />
      </ChartCard>

      {/* Quick stats grid */}
      <SectionCard title="Quick Stats">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            {
              label: 'Most Verifications',
              value:
                [...data].sort(
                  (a, b) =>
                    (parseInt(b.verificationsPerformed) || 0) -
                    (parseInt(a.verificationsPerformed) || 0),
                )[0]?.username || '—',
            },
            {
              label: 'Top Reviewer',
              value:
                [...data].sort(
                  (a, b) => (parseInt(b.papersApproved) || 0) - (parseInt(a.papersApproved) || 0),
                )[0]?.username || '—',
            },
            {
              label: 'Most Challenges Created',
              value:
                [...data].sort(
                  (a, b) =>
                    (parseInt(b.challengesCreated) || 0) - (parseInt(a.challengesCreated) || 0),
                )[0]?.username || '—',
            },
            {
              label: 'Active Challenges',
              value: data
                .reduce((s, e) => s + (parseInt(e.activeChallenges) || 0), 0)
                .toLocaleString(),
            },
          ].map(({ label, value }) => (
            <div key={label} className={`p-4 rounded-lg ${colors.inlineCard} text-center`}>
              <div className={`text-lg font-semibold ${colors.textPrimary} truncate`}>{value}</div>
              <div className={`text-xs ${colors.textMuted} mt-1`}>{label}</div>
            </div>
          ))}
        </div>
      </SectionCard>
    </div>
  );
};

export default ExpertContributions;
