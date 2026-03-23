// @author Nishitha Thatha Anil
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { adminAPI } from '../../services/api';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [recentActions, setRecentActions] = useState([]);
  const [topChallenges, setTopChallenges] = useState([]);
  const [sdgDistribution, setSdgDistribution] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const response = await adminAPI.getDashboard();

      if (response.success) {
        setStats(response.data.stats);
        setRecentActions(response.data.recentActions);
        setTopChallenges(response.data.topChallenges);
        setSdgDistribution(response.data.sdgDistribution);
      }
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
      setError(err.message || 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const exportToCSV = () => {
    // Create CSV content for Recent Actions
    const actionsCSV = [
      ['Recent Actions'],
      ['User', 'Challenge', 'SDG', 'Quantity', 'Location', 'Date'],
      ...recentActions.map((action) => [
        action.username,
        action.challengeTitle,
        action.sdgName,
        action.quantity,
        action.location,
        new Date(action.completedAt).toLocaleDateString(),
      ]),
      [],
      ['Top Challenges'],
      ['Rank', 'Title', 'Difficulty', 'Points', 'Completions', 'Unique Users'],
      ...topChallenges.map((challenge, index) => [
        index + 1,
        challenge.title,
        challenge.difficulty,
        challenge.points,
        challenge.completionCount,
        challenge.uniqueUsers,
      ]),
      [],
      ['SDG Distribution'],
      ['SDG Number', 'Name', 'Action Count'],
      ...sdgDistribution.map((sdg) => [`SDG ${sdg.sdgNumber}`, sdg.name, sdg.actionCount]),
      [],
      ['Summary Statistics'],
      ['Metric', 'Value'],
      ['Total Users', stats?.totalUsers || 0],
      ['Active Users', stats?.activeUsers || 0],
      ['Total Challenges', stats?.totalChallenges || 0],
      ['Total SDGs', stats?.totalSdgs || 0],
      ['Total Actions', stats?.totalActions || 0],
      ['Actions This Week', stats?.actionsThisWeek || 0],
      ['Actions This Month', stats?.actionsThisMonth || 0],
      ['Total Impact', stats?.totalImpact || 0],
    ];

    // Convert to CSV string
    const csvContent = actionsCSV.map((row) => row.map((cell) => `"${cell}"`).join(',')).join('\n');

    // Create blob and download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    const timestamp = new Date().toISOString().split('T')[0];

    link.setAttribute('href', url);
    link.setAttribute('download', `admin-dashboard-${timestamp}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) {
    return (
      <div className="admin-dashboard">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Loading admin dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="admin-dashboard">
        <div className="error-message">
          <h3>Error</h3>
          <p>{error}</p>
          <button onClick={fetchDashboardData}>Retry</button>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-dashboard">
      <div className="admin-header">
        <div>
          <h1>Admin Dashboard</h1>
          <p>Manage SDG Impact Dashboard</p>
        </div>
        <button onClick={exportToCSV} className="export-btn" title="Export dashboard data to CSV">
          <span className="btn-icon">📥</span>
          Export to CSV
        </button>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">👥</div>
          <div className="stat-details">
            <h3>{stats?.totalUsers || 0}</h3>
            <p>Total Users</p>
            <span className="stat-subtext">{stats?.activeUsers || 0} active</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">🎯</div>
          <div className="stat-details">
            <h3>{stats?.totalChallenges || 0}</h3>
            <p>Total Challenges</p>
            <span className="stat-subtext">{stats?.totalSdgs || 0} SDGs</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">✅</div>
          <div className="stat-details">
            <h3>{stats?.totalActions || 0}</h3>
            <p>Total Actions</p>
            <span className="stat-subtext">{stats?.actionsThisWeek || 0} this week</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">📈</div>
          <div className="stat-details">
            <h3>{Number(stats?.totalImpact || 0).toLocaleString()}</h3>
            <p>Total Impact</p>
            <span className="stat-subtext">{stats?.actionsThisMonth || 0} this month</span>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="quick-actions">
        <h2>Quick Actions</h2>
        <div className="action-buttons">
          <Link to="/admin/challenges" className="action-btn">
            <span className="btn-icon">🎯</span>
            Manage Challenges
          </Link>
          <Link to="/admin/actions" className="action-btn">
            <span className="btn-icon">✅</span>
            Manage Actions
          </Link>
          <Link to="/admin/users" className="action-btn">
            <span className="btn-icon">👥</span>
            Manage Users
          </Link>
          <Link to="/admin/analytics" className="action-btn">
            <span className="btn-icon">📊</span>
            View Analytics
          </Link>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="content-grid">
        {/* Recent Actions */}
        <div className="admin-panel">
          <div className="panel-header">
            <h3>Recent Actions</h3>
            <Link to="/admin/actions">View All</Link>
          </div>
          <div className="panel-content">
            {recentActions.length === 0 ? (
              <p className="no-data">No recent actions</p>
            ) : (
              <table className="data-table">
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Challenge</th>
                    <th>SDG</th>
                    <th>Quantity</th>
                    <th>Location</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {recentActions.map((action) => (
                    <tr key={action.id}>
                      <td>{action.username}</td>
                      <td className="challenge-title">{action.challengeTitle}</td>
                      <td>
                        <span className="sdg-badge">{action.sdgName}</span>
                      </td>
                      <td>{action.quantity}</td>
                      <td>{action.location}</td>
                      <td>{new Date(action.completedAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Top Challenges */}
        <div className="admin-panel">
          <div className="panel-header">
            <h3>Top Challenges</h3>
            <Link to="/admin/challenges">View All</Link>
          </div>
          <div className="panel-content">
            {topChallenges.length === 0 ? (
              <p className="no-data">No challenges</p>
            ) : (
              <div className="challenge-list">
                {topChallenges.map((challenge, index) => (
                  <div key={challenge.challengeId || challenge.id} className="challenge-item">
                    <div className="challenge-rank">#{index + 1}</div>
                    <div className="challenge-info">
                      <h4>{challenge.title}</h4>
                      <div className="challenge-meta">
                        <span className={`difficulty ${challenge.difficulty.toLowerCase()}`}>
                          {challenge.difficulty}
                        </span>
                        <span className="points">{challenge.points} pts</span>
                        <span className="completions">{challenge.completionCount} completions</span>
                        <span className="users">{challenge.uniqueUsers} users</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* SDG Distribution */}
        <div className="admin-panel full-width">
          <div className="panel-header">
            <h3>SDG Distribution</h3>
          </div>
          <div className="panel-content">
            <div className="sdg-grid">
              {sdgDistribution.map((sdg) => (
                <div
                  key={sdg.id}
                  className="sdg-item"
                  style={{ borderLeft: `4px solid ${sdg.color}` }}
                >
                  <div className="sdg-number">SDG {sdg.sdgNumber}</div>
                  <div className="sdg-name">{sdg.name}</div>
                  <div className="sdg-count">{sdg.actionCount} actions</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
