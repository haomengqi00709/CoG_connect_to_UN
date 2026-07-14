// @author Nishitha Thatha Anil
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Card from '../components/common/Card';
import { SkeletonChallengeDetail } from '../components/common/SkeletonCard';
import Badge from '../components/common/Badge';
import Button from '../components/common/Button';
import LineChart from '../components/charts/LineChart';
import JoinButton from '../components/challenge/JoinButton';
import { challengeAPI, userChallengeAPI } from '../services/api';
import { formatNumber, formatDate } from '../utils/formatters';

/** Extract SDG number (1-17) from challengeCode e.g. "13.2.1.1004" → 13 */
const sdgNumFromChallenge = (c) =>
  c?.sdgNumbers?.[0] ?? (parseInt((c?.challengeCode || '').split('.')[0]) || null);

/**
 * Challenge Detail Page
 * Shows detailed information about a specific challenge
 */
const ChallengeDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [challenge, setChallenge] = useState(null);
  const [recentActions, setRecentActions] = useState([]);
  const [timeline, setTimeline] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchChallengeData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const fetchChallengeData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch challenge details and recent completions
      const [challengeResponse, completionsResponse, timelineResponse] = await Promise.all([
        challengeAPI.getById(id),
        userChallengeAPI.getAll({ challenge_id: id, completed: true, limit: 10 }),
        userChallengeAPI.getTimeline({ challenge_id: id, interval: 'day', limit: 30 }),
      ]);

      setChallenge(challengeResponse.data || {});
      setRecentActions(completionsResponse.data || []);
      setTimeline(timelineResponse.data || []);
    } catch (err) {
      console.error('Error fetching challenge data:', err);
      setError(err.message || 'Failed to load challenge data');
    } finally {
      setLoading(false);
    }
  };

  // Prepare completion timeline chart data
  const prepareTimelineData = () => {
    if (!timeline || timeline.length === 0) return null;

    return {
      labels: timeline.map((item) => formatDate(item.period || item.date)),
      datasets: [
        {
          label: 'Completions Over Time',
          data: timeline.map((item) => parseInt(item.actionCount) || 0),
          borderColor: 'rgb(59, 130, 246)',
          backgroundColor: 'rgba(59, 130, 246, 0.1)',
          tension: 0.3,
          fill: true,
        },
      ],
    };
  };

  if (loading) {
    return <SkeletonChallengeDetail />;
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Card className="bg-red-50 border border-red-200">
          <h2 className="text-xl font-bold text-red-800 mb-2">Error Loading Challenge</h2>
          <p className="text-red-600">{error}</p>
          <Button onClick={() => navigate('/challenges')} variant="secondary" className="mt-4">
            Back to Challenges
          </Button>
        </Card>
      </div>
    );
  }

  if (!challenge) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Card className="text-center py-12">
          <h2 className="text-xl font-bold text-gray-800 mb-2">Challenge Not Found</h2>
          <p className="text-gray-600 mb-4">The requested challenge could not be found.</p>
          <Button onClick={() => navigate('/challenges')} variant="primary">
            Back to Challenges
          </Button>
        </Card>
      </div>
    );
  }

  // The specific UN indicator this challenge is mapped to (primary SDG mapping).
  const mappings = challenge.sdgMappings || challenge.sdg_mappings || [];
  const primaryMapping = mappings.find((m) => m.isPrimary) || mappings[0];
  const indicatorNumber = primaryMapping?.indicatorNumber || primaryMapping?.indicator_number;
  const indicatorDescription =
    primaryMapping?.indicatorDescription || primaryMapping?.indicator_description;
  const indicatorSource = primaryMapping?.indicatorSource || primaryMapping?.indicator_source;

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Back Button */}
      <div className="flex items-center gap-4 mb-6">
        <Button onClick={() => navigate('/challenges')} variant="outline" size="sm">
          ← Back to Challenges
        </Button>
        {challenge.sdgId && (
          <Button onClick={() => navigate(`/sdg/${challenge.sdgId}`)} variant="outline" size="sm">
            View SDG {sdgNumFromChallenge(challenge)}: {challenge.sdgName || ''}
          </Button>
        )}
      </div>

      {/* Challenge Header */}
      <Card className="mb-8">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-sm font-mono text-gray-500 bg-gray-100 px-2 py-1 rounded">
                {challenge.challengeCode}
              </span>
              <Badge variant={challenge.difficulty}>{challenge.difficulty}</Badge>
              {challenge.sdgId && (
                <Badge variant="primary">
                  {challenge.sdgName
                    ? `SDG ${sdgNumFromChallenge(challenge)}: ${challenge.sdgName}`
                    : challenge.challengeCode}
                </Badge>
              )}
              {indicatorNumber && (
                <span
                  className="text-xs font-semibold px-2 py-1 rounded-full bg-teal-100 text-teal-800"
                  title={indicatorDescription || ''}
                >
                  📏 UN Indicator {indicatorNumber}
                  {indicatorSource === 'AI' ? ' · ✨ AI' : ''}
                </span>
              )}
            </div>

            <h1 className="text-3xl font-bold text-gray-900 mb-3">{challenge.title}</h1>

            <p className="text-lg text-gray-700 leading-relaxed">{challenge.description}</p>
          </div>

          <div className="ml-8 text-right">
            <div className="text-5xl font-bold text-blue-600">{formatNumber(challenge.points)}</div>
            <div className="text-sm text-gray-500 mt-1">points</div>
          </div>
        </div>

        {/* Tags */}
        {challenge.tags && challenge.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-6 pt-6 border-t border-gray-200">
            {challenge.tags.map((tag) => (
              <span key={tag} className="text-sm px-3 py-1 bg-blue-50 text-blue-700 rounded-full">
                {tag}
              </span>
            ))}
          </div>
        )}
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Challenge Details */}
          <Card>
            <h2 className="text-xl font-bold text-gray-900 mb-4">Challenge Details</h2>

            <dl className="space-y-4">
              {challenge.target_number && (
                <div>
                  <dt className="text-sm font-medium text-gray-500">Target</dt>
                  <dd className="text-base text-gray-900 mt-1">
                    {challenge.target_number}: {challenge.target_description}
                  </dd>
                </div>
              )}

              {indicatorNumber && (
                <div>
                  <dt className="text-sm font-medium text-gray-500">
                    UN Indicator
                    {indicatorSource === 'AI' ? ' (✨ AI-mapped)' : ''}
                    {indicatorSource === 'EDITOR' ? ' (expert-mapped)' : ''}
                  </dt>
                  <dd className="text-base text-gray-900 mt-1">
                    <span className="font-mono">{indicatorNumber}</span>
                    {indicatorDescription ? `: ${indicatorDescription}` : ''}
                  </dd>
                </div>
              )}

              <div>
                <dt className="text-sm font-medium text-gray-500">Difficulty</dt>
                <dd className="text-base text-gray-900 mt-1">{challenge.difficulty}</dd>
              </div>

              <div>
                <dt className="text-sm font-medium text-gray-500">Points Awarded</dt>
                <dd className="text-base text-gray-900 mt-1">
                  {formatNumber(challenge.points)} points per completion
                </dd>
              </div>

              {challenge.estimated_time && (
                <div>
                  <dt className="text-sm font-medium text-gray-500">Estimated Time</dt>
                  <dd className="text-base text-gray-900 mt-1">{challenge.estimated_time}</dd>
                </div>
              )}

              {challenge.resources && (
                <div>
                  <dt className="text-sm font-medium text-gray-500">Resources</dt>
                  <dd className="text-base text-gray-700 mt-1 whitespace-pre-line">
                    {challenge.resources}
                  </dd>
                </div>
              )}
            </dl>
          </Card>

          {/* Completion Timeline Chart */}
          {prepareTimelineData() && (
            <Card>
              <h2 className="text-xl font-bold text-gray-900 mb-4">Completion Timeline</h2>
              <LineChart data={prepareTimelineData()} />
              <p className="text-sm text-gray-500 mt-3">
                Number of times this challenge was completed over the last 30 days
              </p>
            </Card>
          )}

          {/* How to Complete */}
          {challenge.instructions && (
            <Card>
              <h2 className="text-xl font-bold text-gray-900 mb-4">How to Complete</h2>
              <div className="prose max-w-none">
                <p className="text-gray-700 whitespace-pre-line leading-relaxed">
                  {challenge.instructions}
                </p>
              </div>
            </Card>
          )}

          {/* Recent Completions */}
          <Card>
            <h2 className="text-xl font-bold text-gray-900 mb-4">Recent Completions</h2>

            {recentActions.length > 0 ? (
              <div className="space-y-3">
                {recentActions.map((action) => (
                  <div key={action.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <div className="text-sm font-medium text-gray-900">
                        {action.userName || 'Anonymous User'}
                      </div>
                      <div className="text-sm text-gray-500">{formatDate(action.completedAt)}</div>
                    </div>

                    {action.notes && <p className="text-sm text-gray-600 mb-2">{action.notes}</p>}

                    <div className="flex items-center justify-between text-xs text-gray-500">
                      {action.location && <span>📍 {action.location}</span>}
                      <span className="font-semibold text-blue-600">
                        +{formatNumber(action.impactValue)} impact points
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                No completions yet. Be the first to complete this challenge!
              </div>
            )}
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Statistics */}
          <Card>
            <h3 className="text-lg font-bold text-gray-900 mb-4">Statistics</h3>

            <div className="space-y-4">
              <div>
                <div className="text-sm text-gray-500">Total Completions</div>
                <div className="text-2xl font-bold text-gray-900">
                  {formatNumber(challenge.completionCount || 0)}
                </div>
              </div>

              <div>
                <div className="text-sm text-gray-500">Total Impact Generated</div>
                <div className="text-2xl font-bold text-green-600">
                  {formatNumber((challenge.completionCount || 0) * (challenge.points || 0))}
                </div>
              </div>

              {challenge.avgCompletionTime && (
                <div>
                  <div className="text-sm text-gray-500">Avg. Completion Time</div>
                  <div className="text-lg font-semibold text-gray-900">
                    {challenge.avgCompletionTime}
                  </div>
                </div>
              )}
            </div>
          </Card>

          {/* Take Action */}
          <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
            <h3 className="text-lg font-bold text-blue-900 mb-3">Ready to take action?</h3>
            <p className="text-sm text-blue-800 mb-4">
              Complete this challenge and make an impact on{' '}
              {challenge.sdgName || `SDG ${sdgNumFromChallenge(challenge)}`}!
            </p>
            <JoinButton
              challengeId={id}
              onJoinSuccess={() => {
                // Refresh challenge data to show updated status
                fetchChallengeData();
              }}
            />
          </Card>

          {/* Related SDG */}
          {challenge.sdgName && (
            <Card>
              <h3 className="text-lg font-bold text-gray-900 mb-3">Related SDG</h3>
              <div
                className="p-4 rounded-lg cursor-pointer hover:shadow-md transition-shadow"
                style={{
                  backgroundColor: challenge.sdgColor + '20',
                  borderLeft: `4px solid ${challenge.sdgColor}`,
                }}
                onClick={() => navigate(`/sdg/${challenge.sdgId}`)}
              >
                <div className="text-2xl font-bold mb-1" style={{ color: challenge.sdgColor }}>
                  SDG {sdgNumFromChallenge(challenge)}
                </div>
                <div className="text-sm font-semibold text-gray-900">{challenge.sdgName}</div>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

export default ChallengeDetail;
