// @author Nishitha Thatha Anil
import React from 'react';
import { useTheme } from '../../../../context/ThemeContext';
import { analyticsAPI } from '../../../../services/api';
import AlertBanner from '../../../../components/advanced-analytics/cards/AlertBanner';
import LoadingState from '../../../../components/advanced-analytics/common/LoadingState';
import ErrorState from '../../../../components/advanced-analytics/common/ErrorState';
import EmptyState from '../../../../components/advanced-analytics/common/EmptyState';
import ViewHeader from '../../../../components/advanced-analytics/common/ViewHeader';
import SectionCard from '../../../../components/advanced-analytics/common/SectionCard';
import { useAnalyticsView } from '../../../../hooks/useAnalyticsView';

/**
 * Alerts View
 * Real-time alerts and platform notifications
 */
const Alerts = () => {
  const { colors } = useTheme();

  const {
    loading,
    error,
    data: alerts,
    refetch,
  } = useAnalyticsView(async () => {
    // Generate alerts from various analytics data
    const [completionRate, socialEngagement, userGrowth] = await Promise.all([
      analyticsAPI.getChallengeCompletionRate(),
      analyticsAPI.getSocialEngagementTrends(),
      analyticsAPI.getUserGrowthTimeline(),
    ]);

    const generatedAlerts = [];

    // Check completion rate trends
    if (completionRate.data?.trend === 'down' && completionRate.data?.trendValue < -5) {
      generatedAlerts.push({
        id: 1,
        type: 'warning',
        title: 'Declining Completion Rates',
        message: `Challenge completion rates have decreased by ${Math.abs(completionRate.data.trendValue).toFixed(1)}% recently. Consider reviewing challenge difficulty.`,
        timestamp: new Date().toISOString(),
        badge: 'High Priority',
      });
    }

    // Check social engagement
    if (socialEngagement.data?.recentTrend === 'down') {
      generatedAlerts.push({
        id: 2,
        type: 'info',
        title: 'Social Engagement Drop',
        message:
          'Social engagement metrics show a declining trend. Community interaction may need attention.',
        timestamp: new Date().toISOString(),
      });
    }

    // Check user growth
    if (userGrowth.data?.growthRate < 5) {
      generatedAlerts.push({
        id: 3,
        type: 'info',
        title: 'Low User Growth',
        message: `User growth rate is ${userGrowth.data?.growthRate?.toFixed(1)}%. Consider marketing initiatives.`,
        timestamp: new Date().toISOString(),
      });
    }

    // Add positive alerts
    if (completionRate.data?.overallRate > 70) {
      generatedAlerts.push({
        id: 4,
        type: 'success',
        title: 'Excellent Completion Rate',
        message: `Platform maintains a strong ${completionRate.data.overallRate.toFixed(1)}% completion rate. Great work!`,
        timestamp: new Date().toISOString(),
      });
    }

    // Default informational alerts
    if (generatedAlerts.length === 0) {
      generatedAlerts.push({
        id: 5,
        type: 'success',
        title: 'All Systems Normal',
        message: 'Platform metrics are within expected ranges. No immediate action required.',
        timestamp: new Date().toISOString(),
      });
    }

    return { data: generatedAlerts, nerdStats: {} };
  });

  if (loading) return <LoadingState message="Loading alerts..." />;
  if (error) return <ErrorState error={error} onRetry={refetch} />;
  if (!alerts || alerts.length === 0)
    return <EmptyState title="No Alerts" message="No platform alerts at this time." icon="🔔" />;

  return (
    <div className="space-y-6">
      <ViewHeader
        title="Platform Alerts"
        subtitle="Real-time notifications and system status updates"
      />

      {/* Alert Count Summary */}
      <SectionCard>
        <div className="flex items-center justify-between">
          <div>
            <h3 className={`text-lg font-semibold ${colors.textPrimary} mb-1`}>Active Alerts</h3>
            <p className={colors.textSecondary}>
              {alerts.length} {alerts.length === 1 ? 'alert' : 'alerts'} requiring attention
            </p>
          </div>
          <div className="text-4xl">🔔</div>
        </div>
      </SectionCard>

      {/* Alerts List */}
      <div className="space-y-4">
        {alerts.map((alert) => (
          <AlertBanner
            key={alert.id}
            type={alert.type}
            title={alert.title}
            message={alert.message}
            badge={alert.badge}
          />
        ))}
      </div>

      {/* Last Updated */}
      <div className={`text-sm ${colors.textMuted} text-center`}>
        Last updated: {new Date().toLocaleString()}
      </div>
    </div>
  );
};

export default Alerts;
