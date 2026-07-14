// @author Nishitha Thatha Anil
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { adminAPI, sdgAPI, api } from '../../services/api';
import './AdminChallenges.css';
import { useToast } from '../../components/common/Toast';

const AdminChallenges = () => {
  const { show: showToast } = useToast();
  const [challenges, setChallenges] = useState([]);
  const [sdgs, setSdgs] = useState([]);
  const [targets, setTargets] = useState([]);
  const [indicators, setIndicators] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editingChallenge, setEditingChallenge] = useState(null);
  const [filters, setFilters] = useState({
    sdgId: '',
    difficulty: '',
    search: '',
  });

  // Form state for multi-SDG support
  const [formData, setFormData] = useState({
    challenge_number: '',
    title: '',
    description: '',
    difficulty: 'Moderate',
    points: 100,
    estimated_time_minutes: 60,
    estimated_cost: 0,
    impact_unit: '',
    age_group: 'All ages',
    is_repeatable: false,
    repetition_period: '',
    sdg_mappings: [], // Array of { sdg_id, target_number, indicator_number }
  });

  // SDG mapping builder state
  const [selectedSDGs, setSelectedSDGs] = useState([]);

  // AI indicator suggestions
  const [aiSuggesting, setAiSuggesting] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState([]);
  const [aiEnabled, setAiEnabled] = useState(true);

  useEffect(() => {
    fetchChallenges();
    fetchSDGs();
    fetchTargets();
    fetchIndicators();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters]);

  const fetchChallenges = async () => {
    try {
      setLoading(true);
      const response = await adminAPI.getChallenges(filters);

      if (response.success) {
        setChallenges(response.data);
      }
    } catch (err) {
      setError(err.message || 'Failed to load challenges');
    } finally {
      setLoading(false);
    }
  };

  const fetchSDGs = async () => {
    try {
      const response = await sdgAPI.getAll();
      if (response.success) {
        setSdgs(response.data);
      }
    } catch (err) {
      console.error('Error fetching SDGs:', err);
    }
  };

  const fetchTargets = async () => {
    try {
      const response = await api.get('/targets');
      if (response.success) {
        setTargets(response.data);
      }
    } catch (err) {
      console.error('Error fetching targets:', err);
    }
  };

  const fetchIndicators = async () => {
    try {
      const response = await api.get('/indicators');
      if (response.success) {
        setIndicators(response.data);
      }
    } catch (err) {
      console.error('Error fetching indicators:', err);
    }
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSDGSelection = (sdgId) => {
    if (selectedSDGs.find((s) => s.sdgId === sdgId)) {
      // Remove SDG
      setSelectedSDGs(selectedSDGs.filter((s) => s.sdgId !== sdgId));
    } else {
      // Add SDG with empty target/indicator
      setSelectedSDGs([
        ...selectedSDGs,
        {
          sdgId,
          target_number: '',
          indicator_number: '',
        },
      ]);
    }
  };

  const handleSDGMappingChange = (sdgId, field, value) => {
    setSelectedSDGs(
      selectedSDGs.map((mapping) =>
        mapping.sdgId === sdgId ? { ...mapping, [field]: value } : mapping,
      ),
    );
  };

  // Ask the AI classifier to pick specific UN indicators for the selected SDGs,
  // then auto-fill each mapping's target + indicator with the top suggestion.
  const handleSuggestIndicators = async () => {
    if (!formData.title || selectedSDGs.length === 0) {
      showToast('Add a title and select at least one SDG first.', 'error');
      return;
    }
    const sdgNumbers = selectedSDGs
      .map((s) => sdgs.find((g) => g.id === s.sdgId)?.sdgNumber)
      .filter(Boolean);
    try {
      setAiSuggesting(true);
      const resp = await adminAPI.suggestIndicators(
        editingChallenge?.challengeId || editingChallenge?.id || 'new',
        { title: formData.title, description: formData.description, sdgNumbers },
      );
      const results = resp.data || [];
      setAiSuggestions(results);
      setAiEnabled(resp.aiEnabled !== false);
      // Auto-fill the top suggestion into each selected SDG's target + indicator.
      setSelectedSDGs((prev) =>
        prev.map((m) => {
          const sdgNumber = sdgs.find((g) => g.id === m.sdgId)?.sdgNumber;
          const top = results.find((x) => x.sdgNumber === sdgNumber)?.suggestions?.[0];
          if (!top) return m;
          const targetNumber = top.indicatorNumber.split('.').slice(0, 2).join('.');
          return { ...m, target_number: targetNumber, indicator_number: top.indicatorNumber };
        }),
      );
      showToast(
        resp.aiEnabled !== false
          ? 'AI suggested indicators — review and save.'
          : 'AI 未配置 — 在 backend/.env.local 填 Kimi key (LLM_API_KEY)。',
        resp.aiEnabled !== false ? 'success' : 'error',
      );
    } catch (err) {
      showToast(err.message || 'Suggestion failed', 'error');
    } finally {
      setAiSuggesting(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Build sdg_mappings from selectedSDGs
    const sdg_mappings = selectedSDGs.map((mapping) => ({
      sdg_id: mapping.sdgId,
      target_number: mapping.target_number || null,
      indicator_number: mapping.indicator_number || null,
    }));

    const submitData = {
      ...formData,
      sdg_mappings,
    };

    try {
      if (editingChallenge) {
        await adminAPI.updateChallenge(
          editingChallenge.challengeId || editingChallenge.id,
          submitData,
        );
        showToast('Challenge updated successfully!', 'success');
      } else {
        await adminAPI.createChallenge(submitData);
        showToast('Challenge created successfully!', 'success');
      }

      setShowForm(false);
      setEditingChallenge(null);
      resetForm();
      fetchChallenges();
    } catch (err) {
      showToast(err.message || 'Failed to save challenge', 'error');
    }
  };

  const handleEdit = async (challenge) => {
    try {
      const response = await adminAPI.getChallengeById(challenge.challengeId || challenge.id);

      const fullChallenge = response.data;

      setEditingChallenge(fullChallenge);
      setFormData({
        challenge_number: fullChallenge.challengeNumber || '',
        title: fullChallenge.title,
        description: fullChallenge.description,
        difficulty: fullChallenge.difficulty,
        points: fullChallenge.points,
        estimated_time_minutes: fullChallenge.estimatedTimeMinutes || 60,
        estimated_cost: fullChallenge.estimatedCost || 0,
        impact_unit: fullChallenge.impactUnit || '',
        age_group: fullChallenge.ageGroup || 'All ages',
        is_repeatable: fullChallenge.isRepeatable || false,
        repetition_period: fullChallenge.repetitionPeriod || '',
        sdg_mappings: [],
      });

      // Set selected SDGs from mappings
      if (fullChallenge.sdgMappings && fullChallenge.sdgMappings.length > 0) {
        setSelectedSDGs(
          fullChallenge.sdgMappings.map((m) => ({
            sdg_id: m.sdgId,
            target_number: m.targetNumber || '',
            indicator_number: m.indicatorNumber || '',
          })),
        );
      }

      setShowForm(true);
    } catch (err) {
      showToast('Failed to load challenge details', 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this challenge?')) {
      return;
    }

    try {
      await adminAPI.deleteChallenge(id);
      showToast('Challenge deleted successfully!', 'success');
      fetchChallenges();
    } catch (err) {
      showToast(err.message || 'Failed to delete challenge', 'error');
    }
  };

  const resetForm = () => {
    setFormData({
      challenge_number: '',
      title: '',
      description: '',
      difficulty: 'Moderate',
      points: 100,
      estimated_time_minutes: 60,
      estimated_cost: 0,
      impact_unit: '',
      age_group: 'All ages',
      is_repeatable: false,
      repetition_period: '',
      sdg_mappings: [],
    });
    setSelectedSDGs([]);
  };

  const getTargetsForSDG = (sdgId) => {
    return targets.filter((t) => t.sdgId === sdgId);
  };

  const getIndicatorsForTarget = (targetNumber) => {
    return indicators.filter(
      (i) => i.indicatorNumber && i.indicatorNumber.startsWith(`${targetNumber}.`),
    );
  };

  return (
    <div className="admin-challenges">
      <div className="admin-header">
        <div>
          <Link to="/admin" className="back-link">
            ← Back to Dashboard
          </Link>
          <h1>Manage Challenges</h1>
          <p>Create, edit, and manage multi-SDG challenges</p>
        </div>
        <button
          className="btn btn-primary"
          onClick={() => {
            setShowForm(true);
            setEditingChallenge(null);
            resetForm();
          }}
        >
          + Add New Challenge
        </button>
      </div>

      {/* Filters */}
      <div className="filters-panel">
        <div className="filter-group">
          <label htmlFor="admin-ch-sdg">SDG</label>
          <select
            id="admin-ch-sdg"
            name="sdgId"
            value={filters.sdgId}
            onChange={handleFilterChange}
          >
            <option value="">All SDGs</option>
            {sdgs.map((sdg) => (
              <option key={sdg.id} value={sdg.sdgNumber}>
                SDG {sdg.sdgNumber}: {sdg.name}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <label htmlFor="admin-ch-difficulty">Difficulty</label>
          <select
            id="admin-ch-difficulty"
            name="difficulty"
            value={filters.difficulty}
            onChange={handleFilterChange}
          >
            <option value="">All Difficulties</option>
            <option value="VERY_EASY">Very Easy</option>
            <option value="EASY">Easy</option>
            <option value="MEDIUM">Medium</option>
            <option value="HARD">Hard</option>
            <option value="VERY_HARD">Very Hard</option>
          </select>
        </div>

        <div className="filter-group">
          <label htmlFor="admin-ch-search">Search</label>
          <input
            id="admin-ch-search"
            type="text"
            name="search"
            placeholder="Search by title..."
            value={filters.search}
            onChange={handleFilterChange}
          />
        </div>

        <button
          className="btn btn-secondary"
          onClick={() => setFilters({ sdgId: '', difficulty: '', search: '' })}
        >
          Clear Filters
        </button>
      </div>

      {/* Challenges List */}
      {loading ? (
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Loading challenges...</p>
        </div>
      ) : error ? (
        <div className="error-message">
          <p>{error}</p>
          <button onClick={fetchChallenges}>Retry</button>
        </div>
      ) : (
        <div className="challenges-table">
          <table>
            <thead>
              <tr>
                <th>Challenge #</th>
                <th>Title</th>
                <th>SDGs</th>
                <th>Difficulty</th>
                <th>Points</th>
                <th>Impact Unit</th>
                <th>Completions</th>
                <th>Users</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {challenges.length === 0 ? (
                <tr>
                  <td colSpan="9" className="no-data">
                    No challenges found
                  </td>
                </tr>
              ) : (
                challenges.map((challenge) => (
                  <tr key={challenge.challengeId || challenge.id}>
                    <td>{challenge.challengeNumber}</td>
                    <td className="challenge-title">
                      {challenge.title}
                      {challenge.sdgCount > 1 && (
                        <div className="multi-sdg-indicator">{challenge.sdgCount} SDGs</div>
                      )}
                    </td>
                    <td>
                      <div className="sdg-badges">
                        {challenge.sdgIds &&
                          challenge.sdgIds.map((sdgId) => (
                            <span key={sdgId} className="sdg-badge">
                              SDG {sdgId}
                            </span>
                          ))}
                      </div>
                    </td>
                    <td>
                      <span className={`difficulty ${challenge.difficulty.toLowerCase()}`}>
                        {challenge.difficulty}
                      </span>
                    </td>
                    <td>{challenge.points}</td>
                    <td>{challenge.impactUnit}</td>
                    <td>{challenge.completionCount || 0}</td>
                    <td>{challenge.uniqueUsers || 0}</td>
                    <td className="action-buttons">
                      <button
                        className="btn-icon"
                        onClick={() => handleEdit(challenge)}
                        title="Edit"
                      >
                        ✏️
                      </button>
                      <button
                        className="btn-icon"
                        onClick={() => handleDelete(challenge.challengeId || challenge.id)}
                        title="Delete"
                      >
                        🗑️
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Challenge Form Modal */}
      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal-content large-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingChallenge ? 'Edit Challenge' : 'Add New Challenge'}</h2>
              <button className="close-btn" onClick={() => setShowForm(false)}>
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit} className="challenge-form">
              <div className="form-section">
                <h3>Basic Information</h3>
                <div className="form-grid">
                  <div className="form-group">
                    <label htmlFor="ch-challenge-number">Challenge Number *</label>
                    <input
                      id="ch-challenge-number"
                      type="number"
                      name="challenge_number"
                      value={formData.challenge_number}
                      onChange={handleInputChange}
                      required
                      placeholder="e.g., 1005, 13020"
                      disabled={!!editingChallenge}
                    />
                    <small>First 1-2 digits should match primary SDG</small>
                  </div>

                  <div className="form-group full-width">
                    <label htmlFor="ch-title">Title *</label>
                    <input
                      id="ch-title"
                      type="text"
                      name="title"
                      value={formData.title}
                      onChange={handleInputChange}
                      required
                      placeholder="Challenge title"
                    />
                  </div>

                  <div className="form-group full-width">
                    <label htmlFor="ch-description">Description *</label>
                    <textarea
                      id="ch-description"
                      name="description"
                      value={formData.description}
                      onChange={handleInputChange}
                      required
                      rows="3"
                      placeholder="Challenge description"
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="ch-difficulty">Difficulty *</label>
                    <select
                      id="ch-difficulty"
                      name="difficulty"
                      onChange={handleInputChange}
                      required
                    >
                      <option value="Easy">Easy</option>
                      <option value="Moderate">Moderate</option>
                      <option value="Difficult">Difficult</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label htmlFor="ch-points">Points *</label>
                    <input
                      id="ch-points"
                      type="number"
                      name="points"
                      value={formData.points}
                      onChange={handleInputChange}
                      required
                      min="0"
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="ch-est-time">Estimated Time (minutes)</label>
                    <input
                      id="ch-est-time"
                      type="number"
                      name="estimated_time_minutes"
                      value={formData.estimated_time_minutes}
                      onChange={handleInputChange}
                      min="0"
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="ch-cost">Estimated Cost ($)</label>
                    <input
                      id="ch-cost"
                      type="number"
                      name="estimated_cost"
                      value={formData.estimated_cost}
                      onChange={handleInputChange}
                      min="0"
                      step="0.01"
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="ch-impact-unit">Impact Unit</label>
                    <input
                      id="ch-impact-unit"
                      type="text"
                      name="impact_unit"
                      value={formData.impactUnit}
                      onChange={handleInputChange}
                      placeholder="e.g., trees, kg CO2, liters"
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="ch-age-group">Age Group</label>
                    <select
                      id="ch-age-group"
                      name="age_group"
                      value={formData.age_group}
                      onChange={handleInputChange}
                    >
                      <option value="All ages">All ages</option>
                      <option value="Children">Children</option>
                      <option value="Teens">Teens</option>
                      <option value="Adults">Adults</option>
                      <option value="Seniors">Seniors</option>
                    </select>
                  </div>

                  <div className="form-group full-width">
                    <label className="checkbox-label">
                      <input
                        type="checkbox"
                        name="is_repeatable"
                        checked={formData.is_repeatable}
                        onChange={handleInputChange}
                      />
                      Is Repeatable
                    </label>
                  </div>

                  {formData.is_repeatable && (
                    <div className="form-group full-width">
                      <label htmlFor="ch-repetition-period">Repetition Period</label>
                      <select
                        id="ch-repetition-period"
                        name="repetition_period"
                        value={formData.repetition_period}
                        onChange={handleInputChange}
                      >
                        <option value="">Select period</option>
                        <option value="Daily">Daily</option>
                        <option value="Weekly">Weekly</option>
                        <option value="Monthly">Monthly</option>
                        <option value="Yearly">Yearly</option>
                      </select>
                    </div>
                  )}
                </div>
              </div>

              {/* SDG Mappings Section */}
              <div className="form-section">
                <h3>SDG Associations * (Select at least one)</h3>
                <p className="help-text">
                  This challenge can be associated with multiple SDGs. Select all relevant SDGs and
                  specify their targets/indicators.
                </p>

                <div style={{ margin: '0.5rem 0' }}>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    disabled={aiSuggesting || selectedSDGs.length === 0 || !formData.title}
                    onClick={handleSuggestIndicators}
                    title="Use AI to pick specific UN indicators for the selected SDGs"
                  >
                    {aiSuggesting ? '✨ Thinking…' : '✨ Suggest indicators (AI)'}
                  </button>
                  {aiSuggestions.length > 0 && (
                    <div
                      className="ai-suggestions"
                      style={{
                        marginTop: '0.75rem',
                        padding: '0.75rem',
                        borderRadius: '8px',
                        background: 'rgba(124,58,237,0.08)',
                        border: '1px solid rgba(124,58,237,0.25)',
                      }}
                    >
                      {!aiEnabled && (
                        <p className="help-text" style={{ marginTop: 0 }}>
                          ⚠️ AI 未配置 — 在 <code>backend/.env.local</code> 填 Kimi key (
                          <code>LLM_API_KEY</code>)。
                        </p>
                      )}
                      {aiSuggestions.map((r) => (
                        <div key={r.sdgNumber} style={{ marginBottom: '0.5rem' }}>
                          <strong>SDG {r.sdgNumber}:</strong>{' '}
                          {r.suggestions && r.suggestions.length > 0 ? (
                            r.suggestions.map((s) => (
                              <span
                                key={s.indicatorNumber}
                                title={s.description}
                                style={{ marginRight: '0.75rem' }}
                              >
                                <code>{s.indicatorNumber}</code> ({Math.round(s.confidence * 100)}%)
                              </span>
                            ))
                          ) : (
                            <em>no candidates</em>
                          )}
                          {r.suggestions?.[0]?.rationale && (
                            <div className="help-text" style={{ marginTop: '0.25rem' }}>
                              {r.suggestions[0].rationale}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="sdg-selector">
                  {sdgs.map((sdg) => (
                    <div key={sdg.id} className="sdg-checkbox-item">
                      <label>
                        <input
                          type="checkbox"
                          checked={selectedSDGs.some((s) => s.sdgId === sdg.id)}
                          onChange={() => handleSDGSelection(sdg.id)}
                        />
                        <span className="sdg-badge">SDG {sdg.sdgNumber}</span>
                        <span className="sdg-name">{sdg.name}</span>
                      </label>

                      {selectedSDGs.some((s) => s.sdgId === sdg.id) && (
                        <div className="sdg-details">
                          <div className="sdg-detail-field">
                            <label>Target</label>
                            <select
                              value={
                                selectedSDGs.find((s) => s.sdgId === sdg.id)?.target_number || ''
                              }
                              onChange={(e) =>
                                handleSDGMappingChange(sdg.id, 'target_number', e.target.value)
                              }
                            >
                              <option value="">Select target</option>
                              {getTargetsForSDG(sdg.id).map((target) => (
                                <option key={target.id} value={target.targetNumber}>
                                  {target.targetNumber}: {target.description.substring(0, 60)}...
                                </option>
                              ))}
                            </select>
                          </div>

                          <div className="sdg-detail-field">
                            <label>Indicator</label>
                            <select
                              value={
                                selectedSDGs.find((s) => s.sdgId === sdg.id)?.indicator_number || ''
                              }
                              onChange={(e) =>
                                handleSDGMappingChange(sdg.id, 'indicator_number', e.target.value)
                              }
                              disabled={
                                !selectedSDGs.find((s) => s.sdgId === sdg.id)?.target_number
                              }
                            >
                              <option value="">Select indicator</option>
                              {selectedSDGs.find((s) => s.sdgId === sdg.id)?.target_number &&
                                getIndicatorsForTarget(
                                  selectedSDGs.find((s) => s.sdgId === sdg.id).target_number,
                                ).map((indicator) => (
                                  <option key={indicator.id} value={indicator.indicatorNumber}>
                                    {indicator.indicatorNumber}:{' '}
                                    {indicator.description.substring(0, 60)}...
                                  </option>
                                ))}
                            </select>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {selectedSDGs.length === 0 && (
                  <p className="error-text">Please select at least one SDG</p>
                )}
              </div>

              <div className="form-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={selectedSDGs.length === 0}
                >
                  {editingChallenge ? 'Update Challenge' : 'Create Challenge'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminChallenges;
