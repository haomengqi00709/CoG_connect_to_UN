// @author Nishitha Thatha Anil
// AB Load Tester — ported from toolbench (Electron+TS) to web (React+JS)
// Replaces window.electronAPI.runAB() with fetch('/api/load-test/run')

import React, { useState, useCallback, useEffect, useRef, useMemo } from 'react';
import './LoadTester.css';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { USER_TYPES } from '../../config/userTypes';
import {
  MAGNITUDE_PRESETS,
  REQUEST_COUNT_OPTIONS,
  CONCURRENCY_OPTIONS,
  TIME_LIMIT_OPTIONS,
  HTTP_METHODS,
  VERBOSITY_OPTIONS,
  CONTENT_TYPE_OPTIONS,
  DEFAULT_CONFIG,
  buildABArgs,
  parseABOutput,
  generateMockOutput,
} from './loadTesterUtils';

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:3000';

// ─── Utility Components ───────────────────────────────────────────────────────

function Label({ children }) {
  return <span className="lt-label">{children}</span>;
}

function Section({ title, children, collapsible = false }) {
  const [open, setOpen] = useState(true);
  return (
    <div className="lt-section">
      <div
        className={`lt-section-header${collapsible ? ' collapsible' : ''}`}
        onClick={collapsible ? () => setOpen((o) => !o) : undefined}
      >
        <span className="lt-section-title">{title}</span>
        {collapsible && <span className="lt-chevron">{open ? '▾' : '▸'}</span>}
      </div>
      {open && <div className="lt-section-body">{children}</div>}
    </div>
  );
}

// ─── Preset Cards ─────────────────────────────────────────────────────────────

function PresetCards({ selected, onSelect }) {
  const presetKeys = Object.keys(MAGNITUDE_PRESETS);
  return (
    <div className="lt-preset-grid">
      {presetKeys.map((key) => {
        const p = MAGNITUDE_PRESETS[key];
        const isActive = selected === key;
        return (
          <button
            key={key}
            className={`lt-preset-card${isActive ? ' active' : ''}`}
            style={{ '--lt-preset-color': p.color }}
            onClick={() => onSelect(key)}
            title={p.description}
          >
            <span className="lt-preset-name">{p.name}</span>
            <span className="lt-preset-stats">
              {p.numRequests.toLocaleString()} req / {p.concurrency} conc
            </span>
            <span className="lt-preset-rps">≈{p.reqsPerSec} rps</span>
          </button>
        );
      })}
      <button
        className={`lt-preset-card${selected === 'custom' ? ' active' : ''}`}
        style={{ '--lt-preset-color': '#8b949e' }}
        onClick={() => onSelect('custom')}
        title="Configure manually"
      >
        <span className="lt-preset-name">Custom</span>
        <span className="lt-preset-stats">Manual config</span>
        <span className="lt-preset-rps">—</span>
      </button>
    </div>
  );
}

// ─── Metric Card ──────────────────────────────────────────────────────────────

function MetricCard({ label, value, unit, highlight }) {
  return (
    <div className={`lt-metric${highlight ? ` ${highlight}` : ''}`}>
      <span className="lt-metric-val">
        {value}
        {unit && <span className="lt-metric-unit"> {unit}</span>}
      </span>
      <span className="lt-metric-label">{label}</span>
    </div>
  );
}

// ─── Percentile Bars ──────────────────────────────────────────────────────────

function PercentileBar({ percentiles }) {
  if (!percentiles.length) return null;
  const maxMs = Math.max(...percentiles.map((p) => parseInt(p.ms) || 0));
  return (
    <div className="lt-pct-section">
      <div className="lt-pct-title">Response Time Percentiles (ms)</div>
      <div className="lt-pct-bars">
        {percentiles.map((p) => {
          const width = maxMs > 0 ? (parseInt(p.ms) / maxMs) * 100 : 0;
          const color =
            parseInt(p.pct) <= 75 ? '#3fb950' : parseInt(p.pct) <= 90 ? '#d29922' : '#f85149';
          return (
            <div key={p.pct} className="lt-pct-row">
              <span className="lt-pct-label">{p.pct}%</span>
              <div className="lt-pct-bg">
                <div className="lt-pct-fill" style={{ width: `${width}%`, background: color }} />
              </div>
              <span className="lt-pct-val">{p.ms} ms</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function LoadTester() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const isAdmin = user?.userType === 'ADMIN';
  const [config, setConfig] = useState(DEFAULT_CONFIG);
  const [isRunning, setIsRunning] = useState(false);
  const [rawOutput, setRawOutput] = useState('');
  const [parsedMetrics, setParsedMetrics] = useState(null);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('parsed');
  const [backendAvailable, setBackendAvailable] = useState(null); // null=checking, true, false
  const [routes, setRoutes] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [suggestionIndex, setSuggestionIndex] = useState(-1);
  const rawRef = useRef(null);
  const urlBarRef = useRef(null);

  // Check if backend ab is available on mount; also load routes for autocomplete
  useEffect(() => {
    if (!isAdmin) return;
    const token = localStorage.getItem('auth_token');
    const headers = token ? { Authorization: `Bearer ${token}` } : {};

    fetch(`${API_BASE}/api/load-test/check`, { headers })
      .then((r) => r.json())
      .then((d) => setBackendAvailable(d.found))
      .catch(() => setBackendAvailable(false));

    fetch(`${API_BASE}/api/routes`)
      .then((r) => r.json())
      .then((d) => setRoutes(d.routes || []))
      .catch(() => {});
  }, [isAdmin]);

  // Close suggestions on outside click
  useEffect(() => {
    const handler = (e) => {
      if (urlBarRef.current && !urlBarRef.current.contains(e.target)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // Filter routes based on current URL input (match on path portion)
  const suggestions = useMemo(() => {
    const input = config.url.trim();
    if (!input || !routes.length) return [];
    // Extract the path typed so far (after the host)
    let typedPath = input;
    try {
      typedPath = new URL(input).pathname;
    } catch {
      // not a full URL yet — treat the whole input as the path fragment
    }
    if (!typedPath || typedPath === '/') return routes.slice(0, 10);
    return routes
      .filter((r) => r.path.toLowerCase().includes(typedPath.toLowerCase()))
      .slice(0, 10);
  }, [config.url, routes]);

  const update = useCallback((key, value) => {
    setConfig((prev) => ({ ...prev, [key]: value }));
  }, []);

  const applyPreset = useCallback((preset) => {
    if (preset === 'custom') {
      setConfig((prev) => ({ ...prev, preset: 'custom' }));
      return;
    }
    const p = MAGNITUDE_PRESETS[preset];
    setConfig((prev) => ({
      ...prev,
      preset,
      numRequests: p.numRequests,
      concurrency: p.concurrency,
    }));
  }, []);

  const addHeader = useCallback(() => {
    const h = { id: `h-${Date.now()}`, key: '', value: '' };
    setConfig((prev) => ({ ...prev, customHeaders: [...prev.customHeaders, h] }));
  }, []);

  const updateHeader = useCallback((id, field, val) => {
    setConfig((prev) => ({
      ...prev,
      customHeaders: prev.customHeaders.map((h) => (h.id === id ? { ...h, [field]: val } : h)),
    }));
  }, []);

  const removeHeader = useCallback((id) => {
    setConfig((prev) => ({
      ...prev,
      customHeaders: prev.customHeaders.filter((h) => h.id !== id),
    }));
  }, []);

  const { args, command } = buildABArgs(config);

  const copyCommand = useCallback(() => {
    navigator.clipboard.writeText(command).catch(() => {});
  }, [command]);

  const handleRun = async () => {
    if (!config.url.trim()) {
      setError('Enter a target URL before running.');
      return;
    }
    try {
      new URL(config.url);
    } catch {
      setError('Invalid URL format. Example: http://localhost:3000/health');
      return;
    }

    setIsRunning(true);
    setError('');
    setRawOutput('');
    setParsedMetrics(null);

    if (backendAvailable === true) {
      try {
        const token = localStorage.getItem('auth_token');
        const res = await fetch(`${API_BASE}/api/load-test/run`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({ args, postBody: config.postBody || undefined }),
        });
        const result = await res.json();
        const combined = result.output + (result.errors ? `\n\n[stderr]\n${result.errors}` : '');
        setRawOutput(combined);
        if (result.output) {
          setParsedMetrics(parseABOutput(result.output));
          setActiveTab('parsed');
        }
        if (!result.success && !result.output) {
          setError(result.errors || 'ab exited with non-zero status');
        }
      } catch (e) {
        setError(`Request failed: ${e.message}`);
      } finally {
        setIsRunning(false);
      }
    } else {
      // Mock mode — simulate with generated data
      await new Promise((r) => setTimeout(r, 1200 + Math.random() * 800));
      const mock = generateMockOutput(config);
      setRawOutput(mock);
      setParsedMetrics(parseABOutput(mock));
      setActiveTab('parsed');
      setIsRunning(false);
    }
  };

  const needsBody = ['POST', 'PUT', 'PATCH'].includes(config.method);

  return (
    <div className="lt-app">
      {/* Access gate — non-admins see a friendly blocked screen */}
      {!isAdmin && (
        <div className="lt-access-gate">
          <div className="lt-access-icon">🔒</div>
          <h2 className="lt-access-title">Admin Access Required</h2>
          <p className="lt-access-desc">
            {user
              ? `Your account (${user.username}) is a ${user.userType}. Load testing requires ADMIN access.`
              : 'You need to be logged in as an ADMIN to use the load tester.'}
          </p>
          <div className="lt-access-actions">
            {!user && (
              <button className="lt-btn lt-btn-run" onClick={() => navigate('/login')}>
                Log In
              </button>
            )}
            <button className="lt-btn lt-btn-secondary" onClick={() => navigate('/')}>
              Go Home
            </button>
          </div>
          <div className="lt-access-roles">
            <div className="lt-roles-title">User Types</div>
            <div className="lt-roles-grid">
              {Object.entries(USER_TYPES).map(([key, t]) => (
                <div
                  key={key}
                  className={`lt-role-card${key === 'ADMIN' ? ' lt-role-card-highlight' : ''}`}
                >
                  <span
                    className="lt-role-badge"
                    style={{ background: t.bg, color: t.color, border: `1px solid ${t.border}` }}
                  >
                    {key}
                  </span>
                  <p>{t.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Main app — only rendered for admins */}
      {isAdmin && (
        <>
          {/* Header */}
          <header className="lt-header">
            <div className="lt-header-left">
              <span className="lt-app-icon">⚡</span>
              <div>
                <h1 className="lt-app-title">AB Load Tester</h1>
                <p className="lt-app-subtitle">Apache Benchmark — System Load Testing</p>
              </div>
            </div>
            <div>
              {backendAvailable === null && (
                <span className="lt-badge lt-badge-mock">Checking ab…</span>
              )}
              {backendAvailable === true && (
                <span className="lt-badge lt-badge-backend">Backend · ab on server</span>
              )}
              {backendAvailable === false && (
                <span
                  className="lt-badge lt-badge-mock"
                  title="ab not found on server. Results are simulated. Install: sudo apt-get install apache2-utils"
                >
                  Mock Mode · ab not found
                </span>
              )}
            </div>
          </header>

          {/* URL Bar */}
          <div className="lt-url-bar" ref={urlBarRef}>
            <div className="lt-url-method">{config.method}</div>
            <div className="lt-url-autocomplete">
              <input
                className="lt-url-input"
                type="url"
                placeholder="https://api.example.com/endpoint"
                value={config.url}
                onChange={(e) => {
                  update('url', e.target.value);
                  setShowSuggestions(true);
                  setSuggestionIndex(-1);
                }}
                onFocus={() => setShowSuggestions(true)}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowDown') {
                    e.preventDefault();
                    setSuggestionIndex((i) => Math.min(i + 1, suggestions.length - 1));
                  } else if (e.key === 'ArrowUp') {
                    e.preventDefault();
                    setSuggestionIndex((i) => Math.max(i - 1, -1));
                  } else if (e.key === 'Enter') {
                    if (suggestionIndex >= 0 && suggestions[suggestionIndex]) {
                      const s = suggestions[suggestionIndex];
                      update('url', `${API_BASE}${s.path}`);
                      if (s.methods?.length === 1) update('method', s.methods[0]);
                      setShowSuggestions(false);
                      setSuggestionIndex(-1);
                    } else if (!isRunning) {
                      handleRun();
                    }
                  } else if (e.key === 'Escape') {
                    setShowSuggestions(false);
                    setSuggestionIndex(-1);
                  }
                }}
                spellCheck={false}
              />
              {showSuggestions && suggestions.length > 0 && (
                <div className="lt-suggestions">
                  {suggestions.map((s, i) => (
                    <div
                      key={`${s.path}-${i}`}
                      className={`lt-suggestion-item${i === suggestionIndex ? ' active' : ''}`}
                      onMouseDown={(e) => {
                        e.preventDefault();
                        update('url', `${API_BASE}${s.path}`);
                        if (s.methods?.length === 1) update('method', s.methods[0]);
                        setShowSuggestions(false);
                        setSuggestionIndex(-1);
                      }}
                    >
                      <div className="lt-suggestion-methods">
                        {(s.methods || []).map((m) => (
                          <span key={m} className={`lt-method-badge lt-method-${m.toLowerCase()}`}>
                            {m}
                          </span>
                        ))}
                      </div>
                      <span className="lt-suggestion-path">{s.path}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
            {isRunning ? (
              <button className="lt-btn lt-btn-stop" onClick={() => setIsRunning(false)}>
                ■ Stop
              </button>
            ) : (
              <button
                className="lt-btn lt-btn-run"
                onClick={handleRun}
                disabled={backendAvailable === null}
              >
                ▶ Run
              </button>
            )}
          </div>

          {error && (
            <div className="lt-error-banner">
              <span>✕</span> {error}
              <button className="lt-error-dismiss" onClick={() => setError('')}>
                ×
              </button>
            </div>
          )}

          {/* Two-Column Layout */}
          <div className="lt-main">
            {/* LEFT: Config */}
            <aside className="lt-config">
              <Section title="Magnitude Preset">
                <PresetCards selected={config.preset} onSelect={applyPreset} />
                {config.preset !== 'custom' && (
                  <p className="lt-preset-hint">{MAGNITUDE_PRESETS[config.preset]?.description}</p>
                )}
              </Section>

              <Section title="Load Parameters">
                <div className="lt-param-grid">
                  <div className="lt-param-row">
                    <Label>Requests (-n)</Label>
                    <select
                      className="lt-select"
                      value={config.numRequests}
                      onChange={(e) => {
                        update('numRequests', parseInt(e.target.value));
                        update('preset', 'custom');
                      }}
                    >
                      {REQUEST_COUNT_OPTIONS.map((n) => (
                        <option key={n} value={n}>
                          {n.toLocaleString()}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="lt-param-row">
                    <Label>Concurrency (-c)</Label>
                    <select
                      className="lt-select"
                      value={config.concurrency}
                      onChange={(e) => {
                        update('concurrency', parseInt(e.target.value));
                        update('preset', 'custom');
                      }}
                    >
                      {CONCURRENCY_OPTIONS.map((n) => (
                        <option key={n} value={n}>
                          {n.toLocaleString()}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="lt-param-row">
                    <Label>Time Limit (-t)</Label>
                    <select
                      className="lt-select"
                      value={config.timeLimit}
                      onChange={(e) => update('timeLimit', parseInt(e.target.value))}
                    >
                      {TIME_LIMIT_OPTIONS.map(({ value, label }) => (
                        <option key={value} value={value}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="lt-param-row">
                    <Label>Method (-m)</Label>
                    <select
                      className="lt-select"
                      value={config.method}
                      onChange={(e) => update('method', e.target.value)}
                    >
                      {HTTP_METHODS.map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="lt-param-row">
                    <Label>Verbosity (-v)</Label>
                    <select
                      className="lt-select"
                      value={config.verbosity}
                      onChange={(e) => update('verbosity', parseInt(e.target.value))}
                    >
                      {VERBOSITY_OPTIONS.map(({ value, label }) => (
                        <option key={value} value={value}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="lt-param-row">
                    <Label>Keep-Alive (-k)</Label>
                    <label className="lt-toggle">
                      <input
                        type="checkbox"
                        checked={config.keepAlive}
                        onChange={(e) => update('keepAlive', e.target.checked)}
                      />
                      <span className="lt-toggle-track" />
                    </label>
                  </div>

                  <div className="lt-param-row">
                    <Label>Quiet Mode (-q)</Label>
                    <label className="lt-toggle">
                      <input
                        type="checkbox"
                        checked={config.quietMode}
                        onChange={(e) => update('quietMode', e.target.checked)}
                      />
                      <span className="lt-toggle-track" />
                    </label>
                  </div>
                </div>
              </Section>

              <Section title="Authentication" collapsible>
                <div className="lt-param-row full">
                  <Label>Auth Type</Label>
                  <select
                    className="lt-select"
                    value={config.authType}
                    onChange={(e) => update('authType', e.target.value)}
                  >
                    <option value="none">None</option>
                    <option value="bearer">Bearer Token — JWT (Authorization header)</option>
                  </select>
                </div>

                {config.authType === 'bearer' && (
                  <div className="lt-param-row full">
                    <Label>JWT Access Token</Label>
                    <textarea
                      className="lt-textarea"
                      placeholder="Paste your JWT access token here…"
                      value={config.authToken}
                      onChange={(e) => update('authToken', e.target.value)}
                      rows={3}
                      spellCheck={false}
                    />
                  </div>
                )}

                {config.authType === 'none' && (
                  <p className="lt-hint">No authentication headers will be sent.</p>
                )}
              </Section>

              <Section title="Custom Headers" collapsible>
                {config.customHeaders.length === 0 && (
                  <p className="lt-hint">No custom headers. Click + Add to add one.</p>
                )}
                {config.customHeaders.map((h) => (
                  <div key={h.id} className="lt-header-row">
                    <input
                      className="lt-input lt-header-key"
                      placeholder="Header-Name"
                      value={h.key}
                      onChange={(e) => updateHeader(h.id, 'key', e.target.value)}
                      spellCheck={false}
                    />
                    <span className="lt-header-colon">:</span>
                    <input
                      className="lt-input lt-header-val"
                      placeholder="value"
                      value={h.value}
                      onChange={(e) => updateHeader(h.id, 'value', e.target.value)}
                      spellCheck={false}
                    />
                    <button
                      className="lt-btn-icon lt-btn-remove"
                      onClick={() => removeHeader(h.id)}
                      title="Remove header"
                    >
                      ×
                    </button>
                  </div>
                ))}
                <button className="lt-btn lt-btn-secondary lt-btn-sm" onClick={addHeader}>
                  + Add Header
                </button>
              </Section>

              {needsBody && (
                <Section title={`Request Body (${config.method})`} collapsible>
                  <div className="lt-param-row full">
                    <Label>Content-Type (-T)</Label>
                    <select
                      className="lt-select"
                      value={config.postContentType}
                      onChange={(e) => update('postContentType', e.target.value)}
                    >
                      {CONTENT_TYPE_OPTIONS.map((ct) => (
                        <option key={ct} value={ct}>
                          {ct}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="lt-param-row full">
                    <Label>Body (-p)</Label>
                    <textarea
                      className="lt-textarea"
                      placeholder={
                        config.postContentType === 'application/json'
                          ? '{"key": "value"}'
                          : 'Request body content…'
                      }
                      value={config.postBody}
                      onChange={(e) => update('postBody', e.target.value)}
                      rows={5}
                      spellCheck={false}
                    />
                  </div>
                </Section>
              )}
            </aside>

            {/* RIGHT: Command + Results */}
            <main className="lt-results">
              <div className="lt-cmd-preview">
                <div className="lt-cmd-header">
                  <span className="lt-cmd-label">Generated Command</span>
                  <button className="lt-btn lt-btn-secondary lt-btn-sm" onClick={copyCommand}>
                    Copy
                  </button>
                </div>
                <pre className="lt-cmd-text">{command}</pre>
                {config.numRequests < config.concurrency && (
                  <p className="lt-hint warn">
                    ⚠ Concurrency ({config.concurrency}) exceeds request count ({config.numRequests}
                    ). ab will cap concurrency to {config.numRequests}.
                  </p>
                )}
              </div>

              <div className="lt-run-row">
                {isRunning ? (
                  <div className="lt-running">
                    <span className="lt-spinner" />
                    <span>Running ab… this may take a while</span>
                    <button className="lt-btn lt-btn-stop" onClick={() => setIsRunning(false)}>
                      ■ Stop
                    </button>
                  </div>
                ) : (
                  <button
                    className="lt-btn lt-btn-run lt-btn-lg"
                    onClick={handleRun}
                    disabled={!config.url.trim() || backendAvailable === null}
                  >
                    ▶ Run Load Test
                  </button>
                )}
              </div>

              {(parsedMetrics || rawOutput) && (
                <div className="lt-results-section">
                  <div className="lt-tabs">
                    <button
                      className={`lt-tab${activeTab === 'parsed' ? ' active' : ''}`}
                      onClick={() => setActiveTab('parsed')}
                    >
                      Parsed Results
                    </button>
                    <button
                      className={`lt-tab${activeTab === 'raw' ? ' active' : ''}`}
                      onClick={() => setActiveTab('raw')}
                    >
                      Raw Output
                    </button>
                  </div>

                  {activeTab === 'parsed' && parsedMetrics && (
                    <div className="lt-parsed">
                      <div className="lt-metrics-grid">
                        <MetricCard
                          label="Requests/sec"
                          value={parsedMetrics.requestsPerSecond}
                          unit="rps"
                          highlight="good"
                        />
                        <MetricCard
                          label="Mean Latency"
                          value={parsedMetrics.timePerRequest}
                          unit="ms"
                        />
                        <MetricCard
                          label="Concurrent Latency"
                          value={parsedMetrics.timePerRequestConcurrent}
                          unit="ms"
                        />
                        <MetricCard
                          label="Transfer Rate"
                          value={parsedMetrics.transferRate}
                          unit="KB/s"
                        />
                        <MetricCard
                          label="Complete"
                          value={parsedMetrics.completeRequests}
                          unit="req"
                        />
                        <MetricCard
                          label="Failed"
                          value={parsedMetrics.failedRequests}
                          unit="req"
                          highlight={
                            parsedMetrics.failedRequests !== '0' &&
                            parsedMetrics.failedRequests !== '—'
                              ? 'bad'
                              : undefined
                          }
                        />
                        <MetricCard
                          label="Non-2xx"
                          value={parsedMetrics.non2xxResponses}
                          unit="req"
                          highlight={
                            parsedMetrics.non2xxResponses !== '0' &&
                            parsedMetrics.non2xxResponses !== '—'
                              ? 'warn'
                              : undefined
                          }
                        />
                        <MetricCard label="Time Taken" value={parsedMetrics.timeTaken} />
                      </div>

                      <div className="lt-server-info">
                        <span className="lt-info-item">
                          <span className="lt-info-key">Host</span>
                          <span className="lt-info-val">
                            {parsedMetrics.serverHostname}:{parsedMetrics.serverPort}
                          </span>
                        </span>
                        <span className="lt-info-item">
                          <span className="lt-info-key">Software</span>
                          <span className="lt-info-val">{parsedMetrics.serverSoftware}</span>
                        </span>
                        <span className="lt-info-item">
                          <span className="lt-info-key">Path</span>
                          <span className="lt-info-val">{parsedMetrics.documentPath}</span>
                        </span>
                        <span className="lt-info-item">
                          <span className="lt-info-key">Doc Size</span>
                          <span className="lt-info-val">{parsedMetrics.documentLength}</span>
                        </span>
                      </div>

                      <div className="lt-conn-wrap">
                        <div className="lt-conn-title">Connection Times (ms)</div>
                        <table className="lt-conn-table">
                          <thead>
                            <tr>
                              <th>Phase</th>
                              <th>Min</th>
                              <th>Mean</th>
                              <th>Max</th>
                            </tr>
                          </thead>
                          <tbody>
                            {[
                              ['Connect', parsedMetrics.connect],
                              ['Processing', parsedMetrics.processing],
                              ['Waiting', parsedMetrics.waiting],
                              ['Total', parsedMetrics.total],
                            ].map(([label, times]) => (
                              <tr key={label}>
                                <td className="lt-phase">{label}</td>
                                <td>{times.min}</td>
                                <td>{times.mean}</td>
                                <td>{times.max}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      <PercentileBar percentiles={parsedMetrics.percentiles} />
                    </div>
                  )}

                  {activeTab === 'raw' && (
                    <pre className="lt-raw" ref={rawRef}>
                      {rawOutput || '(no output)'}
                    </pre>
                  )}
                </div>
              )}

              {!parsedMetrics && !rawOutput && !isRunning && (
                <div className="lt-empty">
                  <div className="lt-empty-icon">⚡</div>
                  <p>
                    Configure your test parameters and click <strong>Run Load Test</strong>
                  </p>
                  {!backendAvailable && (
                    <p className="lt-hint">
                      Running in mock mode — results are simulated.
                      <br />
                      Install ab on the server: <code>sudo apt-get install apache2-utils</code>
                    </p>
                  )}
                </div>
              )}
            </main>
          </div>
        </>
      )}
    </div>
  );
}
