// @author Nishitha Thatha Anil
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { adminAPI } from '../../services/api';
import './AdminChallenges.css';
import { useToast } from '../../components/common/Toast';
import { USER_TYPES } from '../../config/userTypes';

const AdminUsers = () => {
  const navigate = useNavigate();
  const { show: showToast } = useToast();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    search: '',
    limit: 50,
    offset: 0,
  });
  const [pagination, setPagination] = useState({
    total: 0,
  });
  const [selectedUser, setSelectedUser] = useState(null);
  const [showUserModal, setShowUserModal] = useState(false);

  useEffect(() => {
    fetchUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError(null);

      const params = {};
      Object.keys(filters).forEach((key) => {
        if (filters[key]) params[key] = filters[key];
      });

      const response = await adminAPI.getUsers(params);

      if (response.success) {
        setUsers(response.data);
        setPagination({
          total: response.total || 0,
        });
      }
    } catch (err) {
      console.error('Error fetching users:', err);
      setError(err.message || 'Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const fetchUserDetails = async (userId) => {
    try {
      const response = await adminAPI.getUserById(userId);

      if (response.success) {
        setSelectedUser(response.data);
        setShowUserModal(true);
      }
    } catch (err) {
      console.error('Error fetching user details:', err);
      showToast('Failed to load user details', 'error');
    }
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({
      ...prev,
      [name]: value,
      offset: 0, // Reset pagination when filters change
    }));
  };

  const handleClearFilters = () => {
    setFilters({
      search: '',
      limit: 50,
      offset: 0,
    });
  };

  const handlePagination = (direction) => {
    setFilters((prev) => ({
      ...prev,
      offset:
        direction === 'next' ? prev.offset + prev.limit : Math.max(0, prev.offset - prev.limit),
    }));
  };

  const exportToCSV = () => {
    const headers = [
      'ID',
      'Username',
      'Email',
      'Name',
      'User Type',
      'Points',
      'Actions',
      'Verified',
      'Joined',
    ];
    const rows = users.map((user) => [
      user.id,
      user.username,
      user.email,
      user.name || '',
      user.userType || 'USER',
      user.sdgPoints || 0,
      user.actionCount || 0,
      user.isVerified ? 'Yes' : 'No',
      new Date(user.createdAt).toLocaleDateString(),
    ]);

    const csv = [
      headers.join(','),
      ...rows.map((row) => row.map((cell) => `"${cell}"`).join(',')),
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `users-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  if (loading && users.length === 0) {
    return (
      <div className="admin-challenges">
        <div className="admin-header">
          <Link to="/admin" className="back-link">
            ← Back to Dashboard
          </Link>
          <h1>Manage Users</h1>
        </div>
        <div className="loading">Loading...</div>
      </div>
    );
  }

  return (
    <div className="admin-challenges">
      <div className="admin-header">
        <div>
          <Link to="/admin" className="back-link">
            ← Back to Dashboard
          </Link>
          <h1>Manage Users</h1>
          <p>View and manage all platform users</p>
        </div>
        <div className="header-actions">
          <button onClick={exportToCSV} className="btn btn-secondary">
            📥 Export CSV
          </button>
        </div>
      </div>

      {error && (
        <div className="error-message">
          {error}
          <button onClick={fetchUsers}>Retry</button>
        </div>
      )}

      {/* Filters */}
      <div className="filters-section">
        <h3>Filters</h3>
        <div className="filters-grid">
          <div className="filter-group">
            <label htmlFor="usr-search">Search</label>
            <input
              id="usr-search"
              type="text"
              name="search"
              value={filters.search}
              onChange={handleFilterChange}
              placeholder="Search by username, email, or name..."
            />
          </div>

          <div className="filter-group">
            <label htmlFor="usr-limit">Results Per Page</label>
            <select id="usr-limit" name="limit" value={filters.limit} onChange={handleFilterChange}>
              <option value="25">25</option>
              <option value="50">50</option>
              <option value="100">100</option>
              <option value="200">200</option>
            </select>
          </div>

          <div className="filter-group flex items-end">
            <button onClick={handleClearFilters} className="btn btn-secondary">
              Clear Filters
            </button>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="stats-bar">
        <div className="stat">
          <span className="stat-label">Total Users:</span>
          <span className="stat-value">{pagination.total}</span>
        </div>
        <div className="stat">
          <span className="stat-label">Showing:</span>
          <span className="stat-value">
            {filters.offset + 1} - {Math.min(filters.offset + users.length, pagination.total)}
          </span>
        </div>
        <div className="stat">
          <span className="stat-label">Verified Users:</span>
          <span className="stat-value">{users.filter((u) => u.isVerified).length}</span>
        </div>
        <div className="stat">
          <span className="stat-label">Active This Week:</span>
          <span className="stat-value">
            {
              users.filter(
                (u) =>
                  u.last_action_date &&
                  new Date(u.last_action_date) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
              ).length
            }
          </span>
        </div>
      </div>

      {/* Table */}
      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>Username</th>
              <th>Email</th>
              <th>Name</th>
              <th>Type</th>
              <th>Points</th>
              <th>Actions</th>
              <th>Verified</th>
              <th>Last Action</th>
              <th>Joined</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.length === 0 ? (
              <tr>
                <td colSpan="10" style={{ textAlign: 'center', padding: '2rem' }}>
                  No users found
                </td>
              </tr>
            ) : (
              users.map((user) => (
                <tr key={user.id}>
                  <td>
                    <strong>{user.username}</strong>
                  </td>
                  <td>
                    <div className="text-sm text-gray-500">{user.email}</div>
                  </td>
                  <td>{user.name || <span className="text-gray-400">N/A</span>}</td>
                  <td>
                    <span
                      style={{
                        padding: '4px 8px',
                        background: USER_TYPES[user.userType]?.color ?? '#3b82f6',
                        color: 'white',
                        borderRadius: '4px',
                        fontSize: '11px',
                        fontWeight: 'bold',
                      }}
                    >
                      {user.userType || 'USER'}
                    </span>
                  </td>
                  <td>
                    <strong>{user.sdgPoints || 0}</strong>
                  </td>
                  <td>{user.actionCount || 0}</td>
                  <td>
                    {user.isVerified ? (
                      <span className="text-green-600">✓ Yes</span>
                    ) : (
                      <span className="text-red-500">✗ No</span>
                    )}
                  </td>
                  <td>
                    {user.lastActionDate ? (
                      <div style={{ fontSize: '12px' }}>
                        {new Date(user.lastActionDate).toLocaleDateString()}
                      </div>
                    ) : (
                      <span className="text-gray-400">Never</span>
                    )}
                  </td>
                  <td>
                    <div style={{ fontSize: '12px' }}>
                      {new Date(user.createdAt).toLocaleDateString()}
                    </div>
                  </td>
                  <td>
                    <div className="flex gap-1">
                      <button
                        className="btn btn-sm btn-primary"
                        onClick={() => fetchUserDetails(user.id)}
                        title="View details"
                        aria-label="View details"
                      >
                        👁️
                      </button>
                      <button
                        className="btn btn-sm btn-secondary"
                        onClick={() => navigate(`/profile/${user.id}`)}
                        title="View profile"
                        aria-label="View profile"
                      >
                        👤
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {pagination.total > filters.limit && (
        <div className="pagination">
          <button
            onClick={() => handlePagination('prev')}
            disabled={filters.offset === 0}
            className="btn btn-secondary"
          >
            ← Previous
          </button>
          <span className="pagination-info">
            Page {Math.floor(filters.offset / filters.limit) + 1} of{' '}
            {Math.ceil(pagination.total / filters.limit)}
          </span>
          <button
            onClick={() => handlePagination('next')}
            disabled={filters.offset + users.length >= pagination.total}
            className="btn btn-secondary"
          >
            Next →
          </button>
        </div>
      )}

      {/* User Details Modal */}
      {showUserModal && selectedUser && (
        <>
          <div
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: 'rgba(0,0,0,0.5)',
              zIndex: 999,
            }}
            onClick={() => setShowUserModal(false)}
          ></div>
          <div
            style={{
              position: 'fixed',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              background: 'white',
              padding: '2rem',
              borderRadius: '12px',
              maxWidth: '800px',
              maxHeight: '80vh',
              overflow: 'auto',
              zIndex: 1000,
              boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '1.5rem',
              }}
            >
              <h2 style={{ margin: 0 }}>User Details</h2>
              <button
                onClick={() => setShowUserModal(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: '24px',
                  cursor: 'pointer',
                  padding: '0',
                  color: '#999',
                }}
              >
                ×
              </button>
            </div>

            {/* User Info */}
            <div
              style={{
                marginBottom: '2rem',
                padding: '1rem',
                background: '#f8f9fa',
                borderRadius: '8px',
              }}
            >
              <h3 style={{ marginTop: 0 }}>Profile Information</h3>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '150px 1fr',
                  gap: '0.5rem',
                  fontSize: '14px',
                }}
              >
                <strong>Username:</strong>
                <span>{selectedUser.user?.username}</span>

                <strong>Email:</strong>
                <span>{selectedUser.user?.email}</span>

                <strong>Name:</strong>
                <span>{selectedUser.user?.name || 'N/A'}</span>

                <strong>User Type:</strong>
                <span>{selectedUser.user?.userType || 'USER'}</span>

                <strong>SDG Points:</strong>
                <span>{selectedUser.user?.sdgPoints || 0}</span>

                <strong>Verified:</strong>
                <span>{selectedUser.user?.isVerified ? '✓ Yes' : '✗ No'}</span>

                <strong>Joined:</strong>
                <span>{new Date(selectedUser.user?.createdAt).toLocaleDateString()}</span>
              </div>
            </div>

            {/* Stats */}
            <div
              style={{
                marginBottom: '2rem',
                padding: '1rem',
                background: '#f0f9ff',
                borderRadius: '8px',
              }}
            >
              <h3 style={{ marginTop: 0 }}>Activity Statistics</h3>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, 1fr)',
                  gap: '1rem',
                  textAlign: 'center',
                }}
              >
                <div>
                  <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#3b82f6' }}>
                    {selectedUser.stats?.totalActions || 0}
                  </div>
                  <div style={{ fontSize: '12px', color: '#666' }}>Total Actions</div>
                </div>
                <div>
                  <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#10b981' }}>
                    {selectedUser.stats?.totalPoints || 0}
                  </div>
                  <div style={{ fontSize: '12px', color: '#666' }}>Total Points</div>
                </div>
                <div>
                  <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#8b5cf6' }}>
                    {selectedUser.stats?.sdgsContributed || 0}
                  </div>
                  <div style={{ fontSize: '12px', color: '#666' }}>SDGs Contributed</div>
                </div>
              </div>
            </div>

            {/* SDG Distribution */}
            {selectedUser.sdgDistribution && selectedUser.sdgDistribution.length > 0 && (
              <div style={{ marginBottom: '2rem' }}>
                <h3>SDG Contributions</h3>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {selectedUser.sdgDistribution.map((sdg) => (
                    <div
                      key={sdg.id}
                      style={{
                        padding: '8px 12px',
                        background: sdg.color || '#3b82f6',
                        color: 'white',
                        borderRadius: '6px',
                        fontSize: '12px',
                      }}
                    >
                      <strong>{sdg.name}</strong>
                      <div style={{ marginTop: '4px', fontSize: '11px', opacity: 0.9 }}>
                        {sdg.actionCount} actions
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Recent Challenges */}
            {selectedUser.challenges && selectedUser.challenges.length > 0 && (
              <div>
                <h3>Recent Completed Challenges ({selectedUser.challenges.length})</h3>
                <div style={{ maxHeight: '300px', overflow: 'auto' }}>
                  <table style={{ width: '100%', fontSize: '13px' }}>
                    <thead>
                      <tr style={{ background: '#f8f9fa' }}>
                        <th style={{ padding: '8px', textAlign: 'left' }}>Challenge</th>
                        <th style={{ padding: '8px', textAlign: 'left' }}>SDGs</th>
                        <th style={{ padding: '8px', textAlign: 'left' }}>Points</th>
                        <th style={{ padding: '8px', textAlign: 'left' }}>Completed</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedUser.challenges.slice(0, 10).map((challenge) => (
                        <tr
                          key={challenge.challengeId || challenge.challengeTitle}
                          style={{ borderBottom: '1px solid #e5e7eb' }}
                        >
                          <td style={{ padding: '8px' }}>{challenge.challengeTitle}</td>
                          <td style={{ padding: '8px' }}>{challenge.sdgNames}</td>
                          <td style={{ padding: '8px' }}>{challenge.points}</td>
                          <td style={{ padding: '8px' }}>
                            {new Date(challenge.completedAt).toLocaleDateString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            <div
              style={{
                marginTop: '1.5rem',
                display: 'flex',
                justifyContent: 'flex-end',
                gap: '8px',
              }}
            >
              <button
                onClick={() => {
                  setShowUserModal(false);
                  navigate(`/profile/${selectedUser.user.id}`);
                }}
                className="btn btn-primary"
              >
                View Full Profile
              </button>
              <button onClick={() => setShowUserModal(false)} className="btn btn-secondary">
                Close
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default AdminUsers;
