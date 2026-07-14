// @author Nishitha Thatha Anil
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Card from '../components/common/Card';
import SkeletonCard from '../components/common/SkeletonCard';
import Badge from '../components/common/Badge';
import Button from '../components/common/Button';
import LineChart from '../components/charts/LineChart';
import ProgressBar from '../components/charts/ProgressBar';
import { sdgAPI, userChallengeAPI } from '../services/api';
import { formatNumber, formatDate } from '../utils/formatters';

/**
 * SDG Detail Page
 * Shows detailed information about a specific SDG including challenges and stats
 */
const SDGDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [sdg, setSdg] = useState(null);
  const [challenges, setChallenges] = useState([]);
  const [recentActions, setRecentActions] = useState([]);
  const [timeline, setTimeline] = useState([]);
  const [targetProgress, setTargetProgress] = useState([]);
  const [indicatorProgress, setIndicatorProgress] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchSDGData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const fetchSDGData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch SDG details, challenges, recent completions, stats, timeline, and target progress in parallel
      const [
        detailsResponse,
        challengesResponse,
        actionsResponse,
        statsResponse,
        timelineResponse,
        targetProgressResponse,
        indicatorProgressResponse,
      ] = await Promise.all([
        sdgAPI.getDetails(id),
        sdgAPI.getChallenges(id),
        sdgAPI.getActions(id, { limit: 5 }),
        sdgAPI.getStats(id, 'month'),
        userChallengeAPI.getTimeline({ sdg_id: id, interval: 'day', limit: 30 }),
        sdgAPI.getTargetProgress(id),
        sdgAPI.getIndicatorProgress(id),
      ]);

      setSdg(detailsResponse.data || {});
      setChallenges(challengesResponse.data || []);
      setRecentActions(actionsResponse.data || []);
      setStats(statsResponse.data || {});
      setTimeline(timelineResponse.data || []);
      setTargetProgress(targetProgressResponse.data || []);
      setIndicatorProgress(indicatorProgressResponse.data || []);
    } catch (err) {
      console.error('Error fetching SDG data:', err);
      setError(err.message || 'Failed to load SDG data');
    } finally {
      setLoading(false);
    }
  };

  // Prepare timeline chart data
  const prepareTimelineData = () => {
    if (!timeline || timeline.length === 0) return null;

    return {
      labels: timeline.map((item) => formatDate(item.period || item.date)),
      datasets: [
        {
          label: 'Actions Over Time',
          data: timeline.map((item) => parseInt(item.actionCount) || 0),
          borderColor: sdg?.color || 'rgb(59, 130, 246)',
          backgroundColor: sdg?.color ? `${sdg.color}33` : 'rgba(59, 130, 246, 0.1)',
          tension: 0.3,
          fill: true,
        },
      ],
    };
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="container mx-auto px-4 py-8 max-w-6xl">
          <div className="h-5 w-28 bg-gray-200 rounded animate-skeleton mb-6" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <SkeletonCard lines={4} height="h-14" />
              <SkeletonCard lines={5} />
            </div>
            <div className="space-y-6">
              <SkeletonCard lines={3} />
              <SkeletonCard lines={4} />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Card className="bg-red-50 border border-red-200">
          <h2 className="text-xl font-bold text-red-800 mb-2">Error Loading SDG</h2>
          <p className="text-red-600">{error}</p>
          <Button onClick={() => navigate('/dashboard')} variant="secondary" className="mt-4">
            Back to Dashboard
          </Button>
        </Card>
      </div>
    );
  }

  if (!sdg) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Card className="text-center py-12">
          <h2 className="text-xl font-bold text-gray-800 mb-2">SDG Not Found</h2>
          <p className="text-gray-600 mb-4">The requested SDG could not be found.</p>
          <Button onClick={() => navigate('/dashboard')} variant="primary">
            Back to Dashboard
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Back Button */}
      <Button onClick={() => navigate('/dashboard')} variant="outline" size="sm" className="mb-6">
        ← Back to Dashboard
      </Button>

      {/* SDG Header */}
      <div
        className="rounded-lg p-8 mb-8 text-white"
        style={{ backgroundColor: sdg.color || '#666' }}
      >
        <div className="flex items-start justify-between">
          <div>
            <div className="text-6xl font-bold mb-4">{sdg.sdgNumber || sdg.id}</div>
            <h1 className="text-3xl font-bold mb-2">{sdg.name}</h1>
            <p className="text-lg opacity-90">{sdg.description}</p>
          </div>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <Card>
          <div className="text-sm text-gray-500">Challenges</div>
          <div className="text-3xl font-bold text-gray-900 mt-1">
            {formatNumber(sdg.totalChallenges || 0)}
          </div>
        </Card>
        <Card>
          <div className="text-sm text-gray-500">Actions Completed</div>
          <div className="text-3xl font-bold text-gray-900 mt-1">
            {formatNumber(sdg.totalActions || 0)}
          </div>
        </Card>
        <Card>
          <div className="text-sm text-gray-500">Total Impact</div>
          <div className="text-3xl font-bold text-gray-900 mt-1">
            {formatNumber(sdg.totalImpact || 0)}
          </div>
        </Card>
        <Card>
          <div className="text-sm text-gray-500">This Month</div>
          <div className="text-3xl font-bold text-gray-900 mt-1">
            {formatNumber(stats?.actionsThisPeriod ?? stats?.actions_this_period ?? 0)}
          </div>
        </Card>
      </div>

      {/* Timeline Chart */}
      {prepareTimelineData() && (
        <Card className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Activity Timeline</h2>
          <LineChart data={prepareTimelineData()} />
          <p className="text-sm text-gray-500 mt-3">
            Actions completed for this SDG over the last 30 days
          </p>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Challenges List */}
        <div className="lg:col-span-2">
          <Card>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Challenges</h2>

            {challenges.length > 0 ? (
              <div className="space-y-4">
                {challenges.map((challenge) => (
                  <div
                    key={challenge.challengeId || challenge.id}
                    className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer"
                    onClick={() => navigate(`/challenge/${challenge.challengeId || challenge.id}`)}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-xs font-mono text-gray-500">
                            {challenge.challengeCode}
                          </span>
                          <Badge variant={challenge.difficulty}>{challenge.difficulty}</Badge>
                        </div>
                        <h3 className="text-lg font-semibold text-gray-900">{challenge.title}</h3>
                        <p className="text-sm text-gray-600 mt-1">{challenge.description}</p>
                      </div>
                      <div className="ml-4 text-right">
                        <div className="text-2xl font-bold" style={{ color: sdg.color }}>
                          {challenge.points}
                        </div>
                        <div className="text-xs text-gray-500">points</div>
                      </div>
                    </div>

                    {challenge.tags && challenge.tags.length > 0 && (
                      <div className="flex flex-wrap gap-2 mt-3">
                        {challenge.tags.map((tag) => (
                          <span
                            key={tag}
                            className="text-xs px-2 py-1 bg-gray-100 text-gray-700 rounded"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                No challenges available for this SDG yet.
              </div>
            )}
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Recent Actions */}
          <Card>
            <h3 className="text-lg font-bold text-gray-900 mb-4">Recent Actions</h3>

            {recentActions.length > 0 ? (
              <div className="space-y-3">
                {recentActions.map((action) => (
                  <div
                    key={action.id}
                    className="border-b border-gray-200 last:border-0 pb-3 last:pb-0"
                  >
                    <div className="text-sm font-medium text-gray-900">{action.challengeTitle}</div>
                    <div className="text-xs text-gray-500 mt-1">
                      {formatDate(action.completedAt)}
                    </div>
                    {action.location && (
                      <div className="text-xs text-gray-600 mt-1">📍 {action.location}</div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-sm text-gray-500 text-center py-4">No recent actions</div>
            )}
          </Card>

          {/* Target Progress */}
          {targetProgress && targetProgress.length > 0 && (
            <Card>
              <h3 className="text-lg font-bold text-gray-900 mb-4">Target Progress</h3>
              <div className="space-y-4">
                {targetProgress.map((target) => (
                  <div key={target.targetId ?? target.target_id}>
                    <div className="mb-2">
                      <div className="text-sm font-semibold text-gray-900">
                        Target {target.targetNumber ?? target.target_number}
                      </div>
                      <div className="text-xs text-gray-600 mt-1">
                        {target.targetDescription ?? target.target_description}
                      </div>
                      <div className="flex justify-between text-xs text-gray-500 mt-1">
                        <span>
                          {formatNumber(target.actionCount ?? target.action_count ?? 0)} actions
                        </span>
                        <span>
                          {formatNumber(target.challengeCount ?? target.challenge_count ?? 0)}{' '}
                          challenges
                        </span>
                      </div>
                    </div>
                    <ProgressBar
                      percentage={target.progressPercentage ?? target.progress_percentage ?? 0}
                      color={sdg?.color || '#3b82f6'}
                      showPercentage={true}
                    />
                  </div>
                ))}
              </div>
              <div className="mt-4 pt-4 border-t border-gray-200">
                <p className="text-xs text-gray-500">
                  Progress is calculated based on action completion rate. Target achievement =
                  (actions completed / challenges available) × 10
                </p>
              </div>
            </Card>
          )}

          {/* Indicator Progress — how many challenges/actions map to each specific UN indicator */}
          {indicatorProgress && indicatorProgress.length > 0 && (
            <Card>
              <h3 className="text-lg font-bold text-gray-900 mb-1">Indicator Progress</h3>
              <p className="text-xs text-gray-500 mb-4">
                Actions mapped to specific UN indicators — the measurable unit each challenge
                contributes to.
              </p>
              <div className="space-y-3">
                {[...indicatorProgress]
                  .sort(
                    (a, b) =>
                      Number(b.challengeCount ?? b.challenge_count ?? 0) -
                      Number(a.challengeCount ?? a.challenge_count ?? 0),
                  )
                  .map((ind) => {
                    const challenges = Number(ind.challengeCount ?? ind.challenge_count ?? 0);
                    const completions = Number(ind.completionCount ?? ind.completion_count ?? 0);
                    const mapped = challenges > 0;
                    return (
                      <div
                        key={ind.indicatorId ?? ind.indicator_id}
                        className={`flex items-start gap-3 ${mapped ? '' : 'opacity-50'}`}
                      >
                        <span
                          className="font-mono text-xs px-2 py-1 rounded shrink-0"
                          style={{
                            backgroundColor: `${sdg?.color || '#3b82f6'}20`,
                            color: sdg?.color || '#3b82f6',
                          }}
                        >
                          {ind.indicatorNumber ?? ind.indicator_number}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="text-xs text-gray-700 leading-snug">
                            {ind.indicatorDescription ?? ind.indicator_description}
                          </div>
                          <div className="text-xs text-gray-500 mt-1">
                            {mapped
                              ? `${formatNumber(challenges)} challenge${challenges === 1 ? '' : 's'} · ${formatNumber(completions)} completions`
                              : 'No challenge mapped yet'}
                          </div>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

export default SDGDetail;
