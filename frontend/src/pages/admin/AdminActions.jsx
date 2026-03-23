// @author Nishitha Thatha Anil
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { adminAPI } from '../../services/api';
import { formatNumber } from '../../utils/formatters';
import './AdminChallenges.css';

const AdminActions = () => {
  const [userChallenges, setUserChallenges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedAction, setSelectedAction] = useState(null);
  const [filters, setFilters] = useState({
    user_id: '',
    challenge_id: '',
    from_date: '',
    to_date: '',
    location: '',
    verified: '',
    limit: 100,
    offset: 0,
  });
  const [pagination, setPagination] = useState({
    total: 0,
    hasMore: false,
  });

  useEffect(() => {
    fetchUserChallenges();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters]);

  const fetchUserChallenges = async () => {
    try {
      setLoading(true);
      setError(null);

      const params = {};
      Object.keys(filters).forEach((key) => {
        if (filters[key]) params[key] = filters[key];
      });

      const response = await adminAPI.getUserChallenges(params);

      if (response.success) {
        setUserChallenges(response.data);
        setPagination({
          total: response.total || 0,
          hasMore: response.pagination?.hasMore || false,
        });
      }
    } catch (err) {
      console.error('Error fetching user challenges:', err);
      setError(err.message || 'Failed to load user challenges');
    } finally {
      setLoading(false);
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
      user_id: '',
      challenge_id: '',
      from_date: '',
      to_date: '',
      location: '',
      verified: '',
      limit: 100,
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
      'User',
      'Challenge',
      'Quantity',
      'Unit',
      'Location',
      'Completed At',
      'Verified',
      'SDGs',
    ];
    const rows = userChallenges.map((uc) => [
      uc.id,
      uc.username,
      uc.challengeTitle,
      uc.quantity || '',
      uc.unit || '',
      uc.location || '',
      new Date(uc.completedAt).toLocaleDateString(),
      uc.isVerified ? 'Yes' : 'No',
      uc.sdgNames || '',
    ]);

    const csv = [
      headers.join(','),
      ...rows.map((row) => row.map((cell) => `"${cell}"`).join(',')),
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `user-challenges-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  if (loading && userChallenges.length === 0) {
    return (
      <div className="admin-challenges">
        <div className="admin-header">
          <Link to="/admin" className="back-link">
            ← Back to Dashboard
          </Link>
          <h1>Manage User Challenges</h1>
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
          <h1>Manage User Challenges</h1>
          <p>View and manage all completed challenges</p>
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
          <button onClick={fetchUserChallenges}>Retry</button>
        </div>
      )}

      {/* Filters */}
      <div className="filters-section">
        <h3>Filters</h3>
        <div className="filters-grid">
          <div className="filter-group">
            <label htmlFor="act-from-date">From Date</label>
            <input
              id="act-from-date"
              type="date"
              name="from_date"
              value={filters.from_date}
              onChange={handleFilterChange}
            />
          </div>

          <div className="filter-group">
            <label htmlFor="act-to-date">To Date</label>
            <input
              id="act-to-date"
              type="date"
              name="to_date"
              value={filters.to_date}
              onChange={handleFilterChange}
            />
          </div>

          <div className="filter-group">
            <label htmlFor="act-location">Location</label>
            <input
              id="act-location"
              type="text"
              name="location"
              value={filters.location}
              onChange={handleFilterChange}
              placeholder="Search location..."
            />
          </div>

          <div className="filter-group">
            <label htmlFor="act-verified">Verification Status</label>
            <select
              id="act-verified"
              name="verified"
              value={filters.verified}
              onChange={handleFilterChange}
            >
              <option value="">All</option>
              <option value="true">Verified</option>
              <option value="false">Not Verified</option>
            </select>
          </div>

          <div className="filter-group">
            <label htmlFor="act-limit">Results Per Page</label>
            <select id="act-limit" name="limit" value={filters.limit} onChange={handleFilterChange}>
              <option value="50">50</option>
              <option value="100">100</option>
              <option value="200">200</option>
              <option value="500">500</option>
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
          <span className="stat-label">Total Results:</span>
          <span className="stat-value">{pagination.total}</span>
        </div>
        <div className="stat">
          <span className="stat-label">Showing:</span>
          <span className="stat-value">
            {filters.offset + 1} -{' '}
            {Math.min(filters.offset + userChallenges.length, pagination.total)}
          </span>
        </div>
        <div className="stat">
          <span className="stat-label">Verified:</span>
          <span className="stat-value">{userChallenges.filter((uc) => uc.isVerified).length}</span>
        </div>
      </div>

      {/* Table */}
      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>User</th>
              <th>Challenge</th>
              <th>SDGs</th>
              <th>Quantity</th>
              <th>Location</th>
              <th>Completed</th>
              <th>Verified</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {userChallenges.length === 0 ? (
              <tr>
                <td colSpan="9" style={{ textAlign: 'center', padding: '2rem' }}>
                  No user challenges found
                </td>
              </tr>
            ) : (
              userChallenges.map((uc) => (
                <tr key={uc.id}>
                  <td>
                    <code>{uc.id}</code>
                  </td>
                  <td>
                    <div>
                      <strong>{uc.username}</strong>
                      <br />
                      <small className="text-gray-500">{uc.email}</small>
                    </div>
                  </td>
                  <td>
                    <strong>{uc.challengeTitle}</strong>
                  </td>
                  <td>
                    <div className="flex flex-wrap gap-1">
                      {uc.sdgNames?.split(', ').map((sdg, idx) => (
                        <span
                          key={sdg}
                          style={{
                            padding: '2px 8px',
                            background: uc.sdgColors?.split(', ')[idx] || '#3b82f6',
                            color: 'white',
                            borderRadius: '4px',
                            fontSize: '11px',
                          }}
                        >
                          {sdg}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td>
                    {uc.quantity ? (
                      <>
                        {formatNumber(uc.quantity)} {uc.unit || uc.impactUnit || ''}
                      </>
                    ) : (
                      'N/A'
                    )}
                  </td>
                  <td>
                    {uc.location ? (
                      <div>
                        {uc.location}
                        {uc.latitude && uc.longitude && (
                          <>
                            <br />
                            <small className="text-gray-500">
                              {Number(uc.latitude).toFixed(4)}, {Number(uc.longitude).toFixed(4)}
                            </small>
                          </>
                        )}
                      </div>
                    ) : (
                      'N/A'
                    )}
                  </td>
                  <td>
                    <div>
                      {new Date(uc.completedAt).toLocaleDateString()}
                      <br />
                      <small className="text-gray-500">
                        {new Date(uc.completedAt).toLocaleTimeString()}
                      </small>
                    </div>
                  </td>
                  <td>
                    <div>
                      {uc.isVerified ? (
                        <span
                          style={{
                            padding: '4px 8px',
                            background: '#10b981',
                            color: 'white',
                            borderRadius: '4px',
                            fontSize: '12px',
                          }}
                        >
                          ✓ Verified
                        </span>
                      ) : (
                        <span
                          style={{
                            padding: '4px 8px',
                            background: '#f59e0b',
                            color: 'white',
                            borderRadius: '4px',
                            fontSize: '12px',
                          }}
                        >
                          ⏳ Pending
                        </span>
                      )}
                      {uc.verified_at && (
                        <>
                          <br />
                          <small className="text-gray-500">
                            {new Date(uc.verified_at).toLocaleDateString()}
                          </small>
                        </>
                      )}
                    </div>
                  </td>
                  <td>
                    <button
                      className="btn btn-sm btn-primary"
                      onClick={() => setSelectedAction(uc)}
                      title="View details"
                    >
                      View
                    </button>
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
            disabled={!pagination.hasMore}
            className="btn btn-secondary"
          >
            Next →
          </button>
        </div>
      )}

      {/* Action Details Modal */}
      {selectedAction && (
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
            onClick={() => setSelectedAction(null)}
          />
          <div
            style={{
              position: 'fixed',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              background: 'white',
              padding: '2rem',
              borderRadius: '12px',
              maxWidth: '500px',
              width: '90%',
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
              <h2 style={{ margin: 0 }}>Action Details</h2>
              <button
                onClick={() => setSelectedAction(null)}
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: '24px',
                  cursor: 'pointer',
                  color: '#999',
                }}
              >
                ×
              </button>
            </div>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '130px 1fr',
                gap: '0.75rem',
                fontSize: '14px',
              }}
            >
              <strong>ID:</strong>
              <code>{selectedAction.id}</code>
              <strong>User:</strong>
              <span>
                {selectedAction.username} ({selectedAction.email})
              </span>
              <strong>Challenge:</strong>
              <span>{selectedAction.challengeTitle}</span>
              <strong>Impact:</strong>
              <span>{selectedAction.impact_description || 'N/A'}</span>
              <strong>Notes:</strong>
              <span>{selectedAction.notes || 'N/A'}</span>
              <strong>Proof URL:</strong>
              <span>
                {selectedAction.proof_url ? (
                  <a href={selectedAction.proof_url} target="_blank" rel="noopener noreferrer">
                    View Proof
                  </a>
                ) : (
                  'N/A'
                )}
              </span>
              <strong>Verified:</strong>
              <span>{selectedAction.isVerified ? 'Yes' : 'No'}</span>
            </div>
            <div style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'flex-end' }}>
              <button onClick={() => setSelectedAction(null)} className="btn btn-secondary">
                Close
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default AdminActions;
