// @author Nishitha Thatha Anil
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { adminAPI } from '../../services/api';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import './AdminAnalytics.css';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
);

const AdminAnalytics = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Overview Data
  const [platformStats, setPlatformStats] = useState(null);
  const [growthMetrics, setGrowthMetrics] = useState(null);

  // User Analytics Data
  const [userTrends, setUserTrends] = useState(null);
  const [userEngagement, setUserEngagement] = useState(null);

  // Challenge Analytics Data
  const [challengePerformance, setChallengePerformance] = useState(null);
  const [difficultyDistribution, setDifficultyDistribution] = useState(null);

  // Action Analytics Data
  const [actionTimeline, setActionTimeline] = useState(null);
  const [locationData, setLocationData] = useState(null);
  const [verificationStats, setVerificationStats] = useState(null);

  // SDG Analytics Data
  const [sdgDistribution, setSdgDistribution] = useState(null);

  useEffect(() => {
    fetchAnalyticsData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]);

  const fetchAnalyticsData = async () => {
    try {
      setLoading(true);
      setError(null);

      if (activeTab === 'overview') {
        await fetchOverviewData();
      } else if (activeTab === 'users') {
        await fetchUserData();
      } else if (activeTab === 'challenges') {
        await fetchChallengeData();
      } else if (activeTab === 'actions') {
        await fetchActionData();
      } else if (activeTab === 'sdgs') {
        await fetchSDGData();
      }
    } catch (err) {
      console.error('Error fetching analytics:', err);
      setError('Failed to load analytics data');
    } finally {
      setLoading(false);
    }
  };

  const fetchOverviewData = async () => {
    const [statsRes, reportRes] = await Promise.all([
      adminAPI.getDashboard(),
      adminAPI.getAnalyticsReport(),
    ]);

    if (statsRes.success) {
      setPlatformStats(statsRes.data.stats);
    }

    if (reportRes.success) {
      setGrowthMetrics(reportRes.data.monthlyActions);
    }
  };

  const fetchUserData = async () => {
    const [usersRes, reportRes] = await Promise.all([
      adminAPI.getUsers({ limit: 1000 }),
      adminAPI.getAnalyticsReport(),
    ]);

    if (usersRes.success) {
      setUserEngagement(usersRes.data);
    }

    if (reportRes.success) {
      setUserTrends(reportRes.data.topUsers);
    }
  };

  const fetchChallengeData = async () => {
    const challengesRes = await adminAPI.getChallenges();

    if (challengesRes.success) {
      const challenges = challengesRes.data;

      // Normalize completion_count to integers
      const normalizedChallenges = challenges.map((c) => ({
        ...c,
        completionCount: parseInt(c.completionCount) || 0,
        uniqueUsers: parseInt(c.uniqueUsers) || 0,
        avgImpact: parseFloat(c.avgImpact) || 0,
      }));

      setChallengePerformance(normalizedChallenges);

      // Calculate difficulty distribution - actual database values
      const distribution = {
        VERY_EASY: normalizedChallenges.filter((c) => c.difficulty === 'VERY_EASY').length,
        EASY: normalizedChallenges.filter((c) => c.difficulty === 'EASY').length,
        MEDIUM: normalizedChallenges.filter((c) => c.difficulty === 'MEDIUM').length,
        HARD: normalizedChallenges.filter((c) => c.difficulty === 'HARD').length,
        VERY_HARD: normalizedChallenges.filter((c) => c.difficulty === 'VERY_HARD').length,
      };
      setDifficultyDistribution(distribution);
    }
  };

  const fetchActionData = async () => {
    const [actionsRes, reportRes] = await Promise.all([
      adminAPI.getUserChallenges({ limit: 1000 }),
      adminAPI.getAnalyticsReport(),
    ]);

    if (actionsRes.success) {
      const actions = actionsRes.data;
      // Mock verification stats (would need backend support)
      setVerificationStats({
        verified: Math.floor(actions.length * 0.7),
        pending: Math.floor(actions.length * 0.2),
        rejected: Math.floor(actions.length * 0.1),
      });
    }

    if (reportRes.success) {
      setActionTimeline(reportRes.data.monthlyActions);
      setLocationData(reportRes.data.actionsByLocation);
    }
  };

  const fetchSDGData = async () => {
    const reportRes = await adminAPI.getAnalyticsReport();

    if (reportRes.success) {
      setSdgDistribution(reportRes.data.actionsBySDG);
    }
  };

  const exportToCSV = () => {
    const timestamp = new Date().toISOString().split('T')[0];
    let csvContent = '';
    let filename = `admin-analytics-${activeTab}-${timestamp}.csv`;

    if (activeTab === 'overview') {
      csvContent = [
        ['Platform Overview'],
        [],
        ['Platform Statistics'],
        ['Metric', 'Value'],
        ['Total Users', platformStats?.total_users || 0],
        ['Active Users', platformStats?.activeUsers || 0],
        ['Total Challenges', platformStats?.total_challenges || 0],
        ['Total SDGs', platformStats?.total_sdgs || 0],
        ['Total Actions', platformStats?.totalActions || 0],
        ['Actions This Week', platformStats?.actions_this_week || 0],
        ['Actions This Month', platformStats?.actions_this_month || 0],
        ['Total Impact', platformStats?.total_impact || 0],
        [],
        ['Monthly Growth'],
        ['Month', 'Actions', 'Unique Users', 'Total Impact'],
        ...(growthMetrics || []).map((m) => [
          new Date(m.month).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
          m.actionCount,
          m.uniqueUsers,
          m.totalImpact || 0,
        ]),
      ];
    } else if (activeTab === 'users') {
      csvContent = [
        ['User Analytics'],
        [],
        ['User Summary'],
        ['Total Users', userEngagement?.total || 0],
        ['Active This Week', platformStats?.activeUsers || 0],
        [
          'Avg. Actions/User',
          userEngagement?.total > 0
            ? (platformStats?.totalActions / userEngagement.total).toFixed(1)
            : 0,
        ],
        [],
        ['Top Contributors'],
        ['Username', 'Total Points'],
        ...(userTrends || []).map((u) => [u.username, u.totalPoints]),
        [],
        ['User Details'],
        ['Username', 'Email', 'Country', 'Actions', 'Points', 'Joined'],
        ...(userEngagement?.data || [])
          .slice(0, 100)
          .map((user) => [
            user.username,
            user.email,
            user.country || 'N/A',
            user.actionCount || 0,
            user.totalPointsEarned || 0,
            new Date(user.createdAt).toLocaleDateString(),
          ]),
      ];
    } else if (activeTab === 'challenges') {
      const totalCompletions =
        challengePerformance?.reduce((sum, c) => sum + c.completionCount, 0) || 0;
      csvContent = [
        ['Challenge Analytics'],
        [],
        ['Challenge Summary'],
        ['Total Challenges', challengePerformance?.length || 0],
        ['Total Completions', totalCompletions],
        [
          'Avg. Completions/Challenge',
          challengePerformance?.length > 0
            ? (totalCompletions / challengePerformance.length).toFixed(1)
            : 0,
        ],
        [],
        ['Difficulty Distribution'],
        ['Difficulty', 'Count'],
        ['Very Easy', difficultyDistribution?.VERY_EASY || 0],
        ['Easy', difficultyDistribution?.EASY || 0],
        ['Medium', difficultyDistribution?.MEDIUM || 0],
        ['Hard', difficultyDistribution?.HARD || 0],
        ['Very Hard', difficultyDistribution?.VERY_HARD || 0],
        [],
        ['Challenge Performance Details'],
        ['Title', 'Difficulty', 'Points', 'Completions', 'Unique Users', 'Avg. Impact'],
        ...(challengePerformance || [])
          .sort((a, b) => b.completionCount - a.completionCount)
          .map((c) => [
            c.title,
            c.difficulty?.replace(/_/g, ' '),
            c.points,
            c.completionCount,
            c.uniqueUsers,
            c.avgImpact ? Number(c.avgImpact).toFixed(2) : 'N/A',
          ]),
      ];
    } else if (activeTab === 'actions') {
      csvContent = [
        ['Action Analytics'],
        [],
        ['Action Summary'],
        ['Total Actions', platformStats?.totalActions || 0],
        ['This Week', platformStats?.actionsThisWeek || 0],
        ['This Month', platformStats?.actionsThisMonth || 0],
        [],
        ['Verification Status'],
        ['Status', 'Count'],
        ['Verified', verificationStats?.verified || 0],
        ['Pending', verificationStats?.pending || 0],
        ['Rejected', verificationStats?.rejected || 0],
        [],
        ['Monthly Timeline'],
        ['Month', 'Actions'],
        ...(actionTimeline || []).map((m) => [
          new Date(m.month).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
          m.actionCount,
        ]),
        [],
        ['Top Locations'],
        ['Location', 'Actions', 'Unique Users', 'Coordinates'],
        ...(locationData || []).map((loc) => [
          loc.location,
          loc.actionCount,
          loc.uniqueUsers,
          loc.latitude && loc.longitude
            ? `${Number(loc.latitude).toFixed(4)}, ${Number(loc.longitude).toFixed(4)}`
            : 'N/A',
        ]),
      ];
    } else if (activeTab === 'sdgs') {
      csvContent = [
        ['SDG Analytics'],
        [],
        ['SDG Performance'],
        ['SDG Number', 'Name', 'Actions', 'Unique Users', 'Total Impact'],
        ...(sdgDistribution || [])
          .sort((a, b) => b.actionCount - a.actionCount)
          .map((sdg) => [
            `SDG ${sdg.sdgNumber}`,
            sdg.name,
            sdg.actionCount,
            sdg.uniqueUsers,
            sdg.total_impact ? Number(sdg.total_impact).toFixed(2) : 'N/A',
          ]),
      ];
    }

    // Convert to CSV string
    const csvString = csvContent.map((row) => row.map((cell) => `"${cell}"`).join(',')).join('\n');

    // Create blob and download
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);

    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const renderOverviewTab = () => (
    <div className="analytics-content">
      <h2 className="section-title">Platform Overview</h2>

      {/* Key Metrics */}
      <div className="metrics-grid">
        <div className="metric-card">
          <div className="metric-icon">👥</div>
          <div className="metric-value">{platformStats?.total_users || 0}</div>
          <div className="metric-label">Total Users</div>
          <div className="metric-change positive">+{platformStats?.activeUsers || 0} active</div>
        </div>

        <div className="metric-card">
          <div className="metric-icon">🎯</div>
          <div className="metric-value">{platformStats?.total_challenges || 0}</div>
          <div className="metric-label">Total Challenges</div>
          <div className="metric-change">{platformStats?.total_sdgs || 0} SDGs</div>
        </div>

        <div className="metric-card">
          <div className="metric-icon">✅</div>
          <div className="metric-value">{platformStats?.totalActions || 0}</div>
          <div className="metric-label">Total Actions</div>
          <div className="metric-change positive">
            +{platformStats?.actions_this_week || 0} this week
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-icon">📈</div>
          <div className="metric-value">
            {Number(platformStats?.total_impact || 0).toLocaleString()}
          </div>
          <div className="metric-label">Total Impact</div>
          <div className="metric-change positive">
            +{platformStats?.actions_this_month || 0} this month
          </div>
        </div>
      </div>

      {/* Growth Chart */}
      {growthMetrics && growthMetrics.length > 0 && (
        <div className="chart-container">
          <h3>Platform Growth Trend</h3>
          <Line
            data={{
              labels: growthMetrics.map((m) =>
                new Date(m.month).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
              ),
              datasets: [
                {
                  label: 'Actions',
                  data: growthMetrics.map((m) => m.actionCount),
                  borderColor: 'rgb(59, 130, 246)',
                  backgroundColor: 'rgba(59, 130, 246, 0.1)',
                  tension: 0.4,
                },
                {
                  label: 'Unique Users',
                  data: growthMetrics.map((m) => m.uniqueUsers),
                  borderColor: 'rgb(16, 185, 129)',
                  backgroundColor: 'rgba(16, 185, 129, 0.1)',
                  tension: 0.4,
                },
              ],
            }}
            options={{
              responsive: true,
              plugins: {
                legend: {
                  position: 'top',
                },
              },
              scales: {
                y: {
                  beginAtZero: true,
                },
              },
            }}
          />
        </div>
      )}
    </div>
  );

  const renderUsersTab = () => (
    <div className="analytics-content">
      <h2 className="section-title">User Analytics</h2>

      {/* User Stats */}
      <div className="stats-row">
        <div className="stat-box">
          <div className="stat-label">Total Users</div>
          <div className="stat-value">{userEngagement?.total || 0}</div>
        </div>
        <div className="stat-box">
          <div className="stat-label">Active This Week</div>
          <div className="stat-value">{platformStats?.activeUsers || 0}</div>
        </div>
        <div className="stat-box">
          <div className="stat-label">Avg. Actions/User</div>
          <div className="stat-value">
            {userEngagement?.total > 0
              ? (platformStats?.totalActions / userEngagement.total).toFixed(1)
              : 0}
          </div>
        </div>
      </div>

      {/* Top Contributors */}
      {userTrends && userTrends.length > 0 && (
        <div className="chart-container">
          <h3>Top 10 Contributors</h3>
          <Bar
            data={{
              labels: userTrends.map((u) => u.username),
              datasets: [
                {
                  label: 'Total Points',
                  data: userTrends.map((u) => u.totalPoints),
                  backgroundColor: 'rgba(59, 130, 246, 0.6)',
                },
              ],
            }}
            options={{
              responsive: true,
              plugins: {
                legend: {
                  display: false,
                },
              },
              scales: {
                y: {
                  beginAtZero: true,
                },
              },
            }}
          />
        </div>
      )}

      {/* User Table */}
      {userEngagement && userEngagement.data && (
        <div className="data-table-container">
          <h3>Recent Users ({userEngagement.data.length})</h3>
          <table className="data-table">
            <thead>
              <tr>
                <th>Username</th>
                <th>Email</th>
                <th>Country</th>
                <th>Actions</th>
                <th>Points</th>
                <th>Joined</th>
              </tr>
            </thead>
            <tbody>
              {userEngagement.data.slice(0, 20).map((user) => (
                <tr key={user.id}>
                  <td>{user.username}</td>
                  <td>{user.email}</td>
                  <td>{user.country || 'N/A'}</td>
                  <td>{user.actionCount || 0}</td>
                  <td>{user.totalPointsEarned || 0}</td>
                  <td>{new Date(user.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );

  const renderChallengesTab = () => (
    <div className="analytics-content">
      <h2 className="section-title">Challenge Analytics</h2>

      {/* Challenge Stats */}
      <div className="stats-row">
        <div className="stat-box">
          <div className="stat-label">Total Challenges</div>
          <div className="stat-value">{challengePerformance?.length || 0}</div>
        </div>
        <div className="stat-box">
          <div className="stat-label">Total Completions</div>
          <div className="stat-value">
            {challengePerformance?.reduce((sum, c) => sum + (c.completionCount || 0), 0) || 0}
          </div>
        </div>
        <div className="stat-box">
          <div className="stat-label">Avg. Completions/Challenge</div>
          <div className="stat-value">
            {challengePerformance?.length > 0
              ? (
                  challengePerformance.reduce((sum, c) => sum + (c.completionCount || 0), 0) /
                  challengePerformance.length
                ).toFixed(1)
              : 0}
          </div>
        </div>
      </div>

      {/* Difficulty Distribution */}
      {difficultyDistribution && (
        <div className="chart-container half-width">
          <h3>Challenge Difficulty Distribution</h3>
          <Doughnut
            data={{
              labels: ['Very Easy', 'Easy', 'Medium', 'Hard', 'Very Hard'],
              datasets: [
                {
                  data: [
                    difficultyDistribution.VERY_EASY || 0,
                    difficultyDistribution.EASY || 0,
                    difficultyDistribution.MEDIUM || 0,
                    difficultyDistribution.HARD || 0,
                    difficultyDistribution.VERY_HARD || 0,
                  ],
                  backgroundColor: [
                    'rgba(16, 185, 129, 0.8)', // Green - Very Easy
                    'rgba(59, 130, 246, 0.8)', // Blue - Easy
                    'rgba(251, 191, 36, 0.8)', // Yellow - Medium
                    'rgba(249, 115, 22, 0.8)', // Orange - Hard
                    'rgba(239, 68, 68, 0.8)', // Red - Very Hard
                  ],
                  borderColor: '#fff',
                  borderWidth: 2,
                },
              ],
            }}
            options={{
              responsive: true,
              maintainAspectRatio: true,
              plugins: {
                legend: {
                  position: 'bottom',
                  labels: {
                    padding: 15,
                    font: {
                      size: 12,
                    },
                  },
                },
                tooltip: {
                  callbacks: {
                    label: function (context) {
                      const label = context.label || '';
                      const value = context.parsed || 0;
                      const total = context.dataset.data.reduce((a, b) => a + b, 0);
                      const percentage = total > 0 ? ((value / total) * 100).toFixed(1) : 0;
                      return `${label}: ${value} (${percentage}%)`;
                    },
                  },
                },
              },
            }}
          />
        </div>
      )}

      {/* Top Challenges */}
      {challengePerformance && challengePerformance.length > 0 && (
        <div className="data-table-container">
          <h3>Top Performing Challenges</h3>
          <table className="data-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Difficulty</th>
                <th>Points</th>
                <th>Completions</th>
                <th>Unique Users</th>
                <th>Avg. Impact</th>
              </tr>
            </thead>
            <tbody>
              {challengePerformance
                .sort((a, b) => (b.completionCount || 0) - (a.completionCount || 0))
                .slice(0, 15)
                .map((challenge) => (
                  <tr key={challenge.challengeId}>
                    <td>{challenge.title}</td>
                    <td>
                      <span
                        className={`difficulty-badge ${challenge.difficulty?.toLowerCase().replace('_', '-')}`}
                      >
                        {challenge.difficulty
                          ?.replace(/_/g, ' ')
                          .replace(/\b\w/g, (l) => l.toUpperCase())}
                      </span>
                    </td>
                    <td>{challenge.points}</td>
                    <td>{challenge.completionCount || 0}</td>
                    <td>{challenge.uniqueUsers || 0}</td>
                    <td>{challenge.avgImpact ? Number(challenge.avgImpact).toFixed(2) : 'N/A'}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );

  const renderActionsTab = () => (
    <div className="analytics-content">
      <h2 className="section-title">Action Analytics</h2>

      {/* Action Stats */}
      <div className="stats-row">
        <div className="stat-box">
          <div className="stat-label">Total Actions</div>
          <div className="stat-value">{platformStats?.totalActions || 0}</div>
        </div>
        <div className="stat-box">
          <div className="stat-label">This Week</div>
          <div className="stat-value">{platformStats?.actions_this_week || 0}</div>
        </div>
        <div className="stat-box">
          <div className="stat-label">This Month</div>
          <div className="stat-value">{platformStats?.actions_this_month || 0}</div>
        </div>
      </div>

      {/* Verification Status */}
      {verificationStats && (
        <div className="chart-container half-width">
          <h3>Verification Status</h3>
          <Doughnut
            data={{
              labels: ['Verified', 'Pending', 'Rejected'],
              datasets: [
                {
                  data: [
                    verificationStats.verified,
                    verificationStats.pending,
                    verificationStats.rejected,
                  ],
                  backgroundColor: [
                    'rgba(16, 185, 129, 0.6)',
                    'rgba(251, 191, 36, 0.6)',
                    'rgba(239, 68, 68, 0.6)',
                  ],
                },
              ],
            }}
            options={{
              responsive: true,
              plugins: {
                legend: {
                  position: 'bottom',
                },
              },
            }}
          />
        </div>
      )}

      {/* Action Timeline */}
      {actionTimeline && actionTimeline.length > 0 && (
        <div className="chart-container">
          <h3>Action Timeline</h3>
          <Line
            data={{
              labels: actionTimeline.map((m) =>
                new Date(m.month).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
              ),
              datasets: [
                {
                  label: 'Actions',
                  data: actionTimeline.map((m) => m.actionCount),
                  borderColor: 'rgb(59, 130, 246)',
                  backgroundColor: 'rgba(59, 130, 246, 0.1)',
                  tension: 0.4,
                },
              ],
            }}
            options={{
              responsive: true,
              plugins: {
                legend: {
                  display: false,
                },
              },
              scales: {
                y: {
                  beginAtZero: true,
                },
              },
            }}
          />
        </div>
      )}

      {/* Top Locations */}
      {locationData && locationData.length > 0 && (
        <div className="data-table-container">
          <h3>Top Locations by Action Count</h3>
          <table className="data-table">
            <thead>
              <tr>
                <th>Location</th>
                <th>Actions</th>
                <th>Unique Users</th>
                <th>Coordinates</th>
              </tr>
            </thead>
            <tbody>
              {locationData.slice(0, 15).map((loc) => (
                <tr key={loc.location}>
                  <td>{loc.location}</td>
                  <td>{loc.actionCount}</td>
                  <td>{loc.uniqueUsers}</td>
                  <td>
                    {loc.latitude && loc.longitude
                      ? `${Number(loc.latitude).toFixed(4)}, ${Number(loc.longitude).toFixed(4)}`
                      : 'N/A'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );

  const renderSDGsTab = () => (
    <div className="analytics-content">
      <h2 className="section-title">SDG Analytics</h2>

      {/* SDG Distribution Chart */}
      {sdgDistribution && sdgDistribution.length > 0 && (
        <>
          <div className="chart-container">
            <h3>Actions by SDG</h3>
            <Bar
              data={{
                labels: sdgDistribution.map((sdg) => `SDG ${sdg.sdgNumber}: ${sdg.name}`),
                datasets: [
                  {
                    label: 'Actions',
                    data: sdgDistribution.map((sdg) => sdg.actionCount),
                    backgroundColor: sdgDistribution.map((sdg) => sdg.color || '#3b82f6'),
                  },
                ],
              }}
              options={{
                responsive: true,
                plugins: {
                  legend: {
                    display: false,
                  },
                },
                scales: {
                  y: {
                    beginAtZero: true,
                  },
                },
              }}
            />
          </div>

          {/* SDG Table */}
          <div className="data-table-container">
            <h3>SDG Performance Details</h3>
            <table className="data-table">
              <thead>
                <tr>
                  <th>SDG</th>
                  <th>Name</th>
                  <th>Actions</th>
                  <th>Unique Users</th>
                  <th>Total Impact</th>
                </tr>
              </thead>
              <tbody>
                {sdgDistribution
                  .sort((a, b) => b.actionCount - a.actionCount)
                  .map((sdg) => (
                    <tr key={sdg.id}>
                      <td>
                        <span className="sdg-badge" style={{ backgroundColor: sdg.color }}>
                          SDG {sdg.sdgNumber}
                        </span>
                      </td>
                      <td>{sdg.name}</td>
                      <td>{sdg.actionCount}</td>
                      <td>{sdg.uniqueUsers}</td>
                      <td>{sdg.total_impact ? Number(sdg.total_impact).toFixed(2) : 'N/A'}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );

  if (loading) {
    return (
      <div className="admin-analytics">
        <div className="admin-header">
          <Link to="/admin" className="back-link">
            ← Back to Dashboard
          </Link>
          <h1>Admin Analytics</h1>
        </div>
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Loading analytics...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="admin-analytics">
        <div className="admin-header">
          <Link to="/admin" className="back-link">
            ← Back to Dashboard
          </Link>
          <h1>Admin Analytics</h1>
        </div>
        <div className="error-message">
          <p>{error}</p>
          <button onClick={fetchAnalyticsData}>Retry</button>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-analytics">
      <div className="admin-header">
        <div>
          <Link to="/admin" className="back-link">
            ← Back to Dashboard
          </Link>
          <h1>Admin Analytics</h1>
          <p>Comprehensive platform analytics and insights</p>
        </div>
        <button onClick={exportToCSV} className="export-btn" title="Export current tab data to CSV">
          <span className="btn-icon">📥</span>
          Export to CSV
        </button>
      </div>

      {/* Tabs */}
      <div className="analytics-tabs">
        <button
          className={`tab ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          📊 Overview
        </button>
        <button
          className={`tab ${activeTab === 'users' ? 'active' : ''}`}
          onClick={() => setActiveTab('users')}
        >
          👥 Users
        </button>
        <button
          className={`tab ${activeTab === 'challenges' ? 'active' : ''}`}
          onClick={() => setActiveTab('challenges')}
        >
          🎯 Challenges
        </button>
        <button
          className={`tab ${activeTab === 'actions' ? 'active' : ''}`}
          onClick={() => setActiveTab('actions')}
        >
          ✅ Actions
        </button>
        <button
          className={`tab ${activeTab === 'sdgs' ? 'active' : ''}`}
          onClick={() => setActiveTab('sdgs')}
        >
          🌍 SDGs
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && renderOverviewTab()}
      {activeTab === 'users' && renderUsersTab()}
      {activeTab === 'challenges' && renderChallengesTab()}
      {activeTab === 'actions' && renderActionsTab()}
      {activeTab === 'sdgs' && renderSDGsTab()}
    </div>
  );
};

export default AdminAnalytics;
