// @author Nishitha Thatha Anil
import React, { useState } from 'react';
import { useTheme } from '../../../../context/ThemeContext';
import { analyticsAPI } from '../../../../services/api';
import StatCard from '../../../../components/advanced-analytics/cards/StatCard';
import ChartCard from '../../../../components/advanced-analytics/cards/ChartCard';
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

/**
 * Admin Tools View
 * Moderation queue, flagged content, and analytics view management.
 * Access is controlled by the backend — render normally here.
 */
const AdminTools = () => {
  const { colors, isDark } = useTheme();
  const { isNerdMode } = useNerdStats();

  // Refresh views state
  const [refreshStatus, setRefreshStatus] = useState(null); // null | 'loading' | 'success' | 'error'
  const [refreshMessage, setRefreshMessage] = useState('');

  const {
    loading,
    error,
    data,
    nerdStats,
    refetch: fetchData,
  } = useAnalyticsView(async () => {
    const t0 = Date.now();
    const res = await analyticsAPI.getModerationMetrics();
    const elapsed = Date.now() - t0;
    const payload = res.data || {};
    return {
      data: payload,
      nerdStats: {
        moderation: {
          responseTime: elapsed,
          rowCount: Array.isArray(payload.items) ? payload.items.length : 1,
        },
      },
    };
  });

  const handleRefreshViews = async () => {
    setRefreshStatus('loading');
    setRefreshMessage('');
    try {
      const res = await analyticsAPI.refreshAnalyticsViews();
      setRefreshStatus('success');
      setRefreshMessage(res.data?.message || 'Analytics views refreshed successfully.');
    } catch (err) {
      setRefreshStatus('error');
      setRefreshMessage(
        err?.response?.data?.message || err?.message || 'Failed to refresh analytics views.',
      );
    }
  };

  if (loading) return <LoadingState message="Loading moderation metrics..." />;
  if (error) return <ErrorState error={error} onRetry={fetchData} />;
  if (!data)
    return (
      <EmptyState
        title="No Moderation Data"
        message="Moderation metrics are not available at this time."
        icon="🛡️"
      />
    );

  // Unpack moderation metrics — support various backend shapes
  const flaggedPosts = data.flaggedPosts ?? data.flagged ?? 0;
  const hiddenContent = data.hiddenContent ?? data.hidden ?? 0;
  const pendingVerifications = data.pendingVerifications ?? data.pending ?? 0;
  const resolvedToday = data.resolvedToday ?? data.resolved ?? 0;
  const items = Array.isArray(data.items)
    ? data.items
    : Array.isArray(data.moderationItems)
      ? data.moderationItems
      : [];

  // DataTable columns
  const columns = [
    { key: 'type', label: 'Type', width: '14%' },
    { key: 'contentPreview', label: 'Content Preview', width: '32%' },
    { key: 'reportedBy', label: 'Reported By', width: '16%' },
    { key: 'reason', label: 'Reason', width: '20%' },
    { key: 'status', label: 'Status', width: '10%' },
    { key: 'reportedAt', label: 'Reported', width: '8%' },
  ];

  const tableRows = items.map((item) => ({
    type: item.type || item.contentType || '—',
    contentPreview: (item.contentPreview || item.content || item.title || '—').substring(0, 50),
    reportedBy: item.reportedBy || item.reporter || '—',
    reason: item.reason || item.flagReason || '—',
    status:
      item.status === 'FLAGGED' || item.status === 'flagged'
        ? '🚩 Flagged'
        : item.status === 'HIDDEN' || item.status === 'hidden'
          ? '🚫 Hidden'
          : item.status === 'PENDING' || item.status === 'pending'
            ? '⏳ Pending'
            : item.status || '—',
    reportedAt: item.reportedAt
      ? new Date(item.reportedAt).toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
        })
      : '—',
  }));

  const refreshButtonClass = [
    'px-4 py-2 rounded-lg font-medium text-sm transition-all',
    refreshStatus === 'loading'
      ? 'opacity-60 cursor-not-allowed'
      : 'cursor-pointer hover:opacity-90',
    isDark
      ? 'bg-violet-600 hover:bg-violet-500 text-white'
      : 'bg-violet-600 hover:bg-violet-700 text-white',
  ].join(' ');

  return (
    <div className="space-y-6">
      <ViewHeader title="Admin Tools" subtitle="Moderation queue and analytics view management" />

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          icon="🚩"
          label="Flagged Posts"
          value={Number(flaggedPosts).toLocaleString()}
          description="Awaiting review"
          color="red"
        />
        <StatCard
          icon="🚫"
          label="Hidden Content"
          value={Number(hiddenContent).toLocaleString()}
          description="Currently suppressed"
          color="orange"
        />
        <StatCard
          icon="⏳"
          label="Pending Verifications"
          value={Number(pendingVerifications).toLocaleString()}
          description="Awaiting expert review"
          color="yellow"
        />
        <StatCard
          icon="✅"
          label="Resolved Today"
          value={Number(resolvedToday).toLocaleString()}
          description="Actions taken today"
          color="green"
        />
      </div>

      {/* Refresh Analytics Views Panel */}
      <SectionCard title="Analytics View Management">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className={`font-medium ${colors.textPrimary} mb-1`}>
              Refresh Materialized Views
            </div>
            <div className={`text-sm ${colors.textSecondary} max-w-xl`}>
              Manually trigger a refresh of all analytics materialized views. This re-runs
              aggregation queries and ensures charts reflect the latest platform data. Typically
              runs automatically on a schedule — use this only when you need immediate updates.
            </div>
          </div>
          <div className="flex flex-col items-start md:items-end gap-2 shrink-0">
            <button
              className={refreshButtonClass}
              onClick={handleRefreshViews}
              disabled={refreshStatus === 'loading'}
            >
              {refreshStatus === 'loading' ? (
                <span className="flex items-center gap-2">
                  <svg
                    className="animate-spin h-4 w-4"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                  </svg>
                  Refreshing…
                </span>
              ) : (
                '⟳ Refresh Analytics Views'
              )}
            </button>
            {refreshStatus === 'success' && (
              <span className="text-sm text-emerald-500 font-medium">✓ {refreshMessage}</span>
            )}
            {refreshStatus === 'error' && (
              <span className="text-sm text-red-500 font-medium">✕ {refreshMessage}</span>
            )}
          </div>
        </div>
      </SectionCard>

      {/* Moderation Queue Table */}
      <ChartCard
        title="Moderation Queue"
        subtitle="Flagged posts and hidden content awaiting admin action"
        height="auto"
        nerdPanel={
          isNerdMode && (
            <NerdPanel
              inline
              info={{
                title: 'Moderation Metrics',
                endpoint: '/api/analytics/admin/moderation-metrics',
                params: {},
                description:
                  'Count of flagged, hidden, and pending-verification items across posts and challenges.',
                sql: `SELECT
  (SELECT COUNT(*) FROM "Post" WHERE "isFlagged" = true AND "isHidden" = false) AS flagged_posts,
  (SELECT COUNT(*) FROM "Post" WHERE "isHidden" = true) AS hidden_content,
  (SELECT COUNT(*) FROM "UserChallenge" WHERE "verificationStatus" = 'PENDING_VERIFICATION') AS pending_verifications`,
                sqlParams: [],
              }}
              responseTime={nerdStats.moderation?.responseTime}
              rowCount={nerdStats.moderation?.rowCount}
            />
          )
        }
        footer={
          <InsightStrip
            items={[
              {
                icon: '🚩',
                label: 'Flagged:',
                value: `${Number(flaggedPosts).toLocaleString()} posts need review`,
                signal: Number(flaggedPosts) > 0 ? 'negative' : 'positive',
              },
              {
                icon: '⏳',
                label: 'Pending:',
                value: `${Number(pendingVerifications).toLocaleString()} verifications awaiting experts`,
                signal: Number(pendingVerifications) > 10 ? 'negative' : 'neutral',
              },
              {
                icon: '💡',
                label: 'Tip:',
                value: 'Set up automated alerts when flagged posts exceed a threshold',
                signal: 'info',
              },
            ]}
          />
        }
      >
        {tableRows.length > 0 ? (
          <DataTable columns={columns} data={tableRows} emptyMessage="No moderation items found" />
        ) : (
          <div className={`py-10 text-center ${colors.textMuted}`}>
            <div className="text-4xl mb-3">✅</div>
            <div className={`font-medium ${colors.textSecondary}`}>Moderation queue is clear</div>
            <div className={`text-sm mt-1 ${colors.textMuted}`}>
              No flagged or hidden items require attention right now
            </div>
          </div>
        )}
      </ChartCard>

      {/* Admin info cards */}
      <SectionCard title="Quick Actions Guide">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {
              icon: '🔍',
              title: 'Review Flagged Content',
              body: 'Navigate to flagged posts, assess community reports, and hide or restore content as appropriate.',
            },
            {
              icon: '📊',
              title: 'Schedule View Refresh',
              body: 'Analytics views are auto-refreshed every hour. Use manual refresh only for urgent data accuracy needs.',
            },
            {
              icon: '📋',
              title: 'Verification Backlog',
              body: 'Assign pending verifications to available experts using the Verification Quality view.',
            },
          ].map(({ icon, title, body }) => (
            <div key={title} className={`p-4 rounded-lg ${colors.inlineCard}`}>
              <div className="text-2xl mb-2">{icon}</div>
              <div className={`font-semibold ${colors.textPrimary} mb-1`}>{title}</div>
              <div className={`text-sm ${colors.textSecondary}`}>{body}</div>
            </div>
          ))}
        </div>
      </SectionCard>
    </div>
  );
};

export default AdminTools;
