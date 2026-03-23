// @author Nishitha Thatha Anil
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { dbAPI } from '../services/api';
import UserAvatarButton from '../components/advanced-analytics/layout/UserAvatarButton';
import Footer from '../components/common/Footer';
import './DatabaseExplorer.css';

// ---------------------------------------------------------------------------
// Tiny helpers
// ---------------------------------------------------------------------------
const fmtNumber = (n) => (n == null ? '—' : Number(n).toLocaleString());

const BADGE_COLORS = new Set(['gray', 'blue', 'green', 'yellow', 'purple', 'red']);

const Badge = ({ children, color = 'gray' }) => (
  <span className={`db-badge db-badge-${BADGE_COLORS.has(color) ? color : 'gray'}`}>
    {children}
  </span>
);

const typeColor = (dataType) => {
  if (!dataType) return 'gray';
  const t = dataType.toLowerCase();
  if (
    t.includes('int') ||
    t.includes('numeric') ||
    t.includes('float') ||
    t.includes('double') ||
    t.includes('serial')
  )
    return 'blue';
  if (t.includes('char') || t.includes('text') || t.includes('uuid')) return 'green';
  if (t.includes('bool')) return 'yellow';
  if (t.includes('timestamp') || t.includes('date') || t.includes('time')) return 'purple';
  if (t.includes('json')) return 'red';
  return 'gray';
};

// Stringify cell values for display
const cellValue = (v) => {
  if (v === null || v === undefined) return <span className="db-null">null</span>;
  if (typeof v === 'boolean')
    return <span className={v ? 'db-bool-true' : 'db-bool-false'}>{String(v)}</span>;
  if (typeof v === 'object') {
    const s = JSON.stringify(v);
    return (
      <span className="db-json-val" title={s}>
        {s}
      </span>
    );
  }
  const s = String(v);
  return <span title={s}>{s}</span>;
};

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

const StatCard = ({ label, value, icon }) => (
  <div className="db-stat-card">
    <div className="db-stat-icon">{icon}</div>
    <div>
      <div className="db-stat-value">{value}</div>
      <div className="db-stat-label">{label}</div>
    </div>
  </div>
);

// ---------------------------------------------------------------------------
// Tab: Overview
// ---------------------------------------------------------------------------
const OverviewTab = ({ onSelectTable }) => {
  const [stats, setStats] = useState(null);
  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    Promise.all([dbAPI.getStats(), dbAPI.getTables()])
      .then(([statsRes, tablesRes]) => {
        if (!mountedRef.current) return;
        if (statsRes.success) setStats(statsRes.data);
        if (tablesRes.success) setTables(tablesRes.data);
      })
      .catch((err) => {
        if (mountedRef.current) setError(err.message);
      })
      .finally(() => {
        if (mountedRef.current) setLoading(false);
      });
    return () => {
      mountedRef.current = false;
    };
  }, []);

  if (loading)
    return (
      <div className="db-stack">
        <div className="db-skeleton-grid">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="db-skeleton-block" style={{ height: 76 }} />
          ))}
        </div>
        <div className="db-skeleton-block" style={{ height: 280 }} />
      </div>
    );

  if (error) return <div className="db-error">Failed to load database stats: {error}</div>;

  return (
    <div className="db-stack">
      {/* Stat cards */}
      {stats && (
        <div className="db-stat-grid">
          <StatCard icon="🗄️" label="Database" value={stats.dbName} />
          <StatCard icon="💾" label="Total Size" value={stats.dbSize} />
          <StatCard icon="📋" label="Tables" value={fmtNumber(stats.tableCount)} />
          <StatCard icon="⚡" label="Indexes" value={fmtNumber(stats.indexCount)} />
        </div>
      )}

      {/* Views list */}
      {stats?.views?.length > 0 && (
        <div className="db-card">
          <div className="db-card-header">
            <span className="db-card-title">Database Views ({stats.views.length})</span>
          </div>
          <div className="db-card-body">
            <div className="db-tags">
              {stats.views.map((v) => (
                <Badge key={v} color="purple">
                  {v}
                </Badge>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Table list */}
      <div className="db-card">
        <div className="db-card-header">
          <span className="db-card-title">Tables ({tables.length})</span>
          <span className="db-card-meta">Click a table to browse its rows</span>
        </div>
        <div className="db-table-wrap">
          <table className="db-table">
            <thead>
              <tr>
                <th>Table</th>
                <th className="r">Rows (est.)</th>
                <th className="r">Columns</th>
                <th className="r">Size</th>
              </tr>
            </thead>
            <tbody>
              {tables.map((t) => (
                <tr
                  key={t.tableName}
                  className="clickable"
                  onClick={() => onSelectTable(t.tableName)}
                >
                  <td>
                    <span className="db-table-link">{t.tableName}</span>
                  </td>
                  <td className="r">{fmtNumber(t.rowEstimate)}</td>
                  <td className="r">{t.columnCount}</td>
                  <td className="r db-table-muted">{t.total_size || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// Tab: Browse Table
// ---------------------------------------------------------------------------
const BrowseTab = ({ initialTable }) => {
  const [tableName, setTableName] = useState(initialTable || '');
  const [inputTable, setInputTable] = useState(initialTable || '');
  const [tableData, setTableData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [tableList, setTableList] = useState([]);
  const mountedRef = useRef(true);

  // Load table list for the dropdown
  useEffect(() => {
    mountedRef.current = true;
    dbAPI
      .getTables()
      .then((res) => {
        if (mountedRef.current && res.success) setTableList(res.data.map((t) => t.tableName));
      })
      .catch(() => {});
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const fetchTable = useCallback((name, pg = 1) => {
    if (!name) return;
    setLoading(true);
    setError(null);
    dbAPI
      .getTable(name, { page: pg, limit: 25 })
      .then((res) => {
        if (!mountedRef.current) return;
        if (res.success) {
          setTableData(res.data);
          setPage(pg);
        } else {
          setError(res.error || 'Failed to load table');
        }
      })
      .catch((err) => {
        if (mountedRef.current) setError(err.message);
      })
      .finally(() => {
        if (mountedRef.current) setLoading(false);
      });
  }, []);

  useEffect(() => {
    if (initialTable) fetchTable(initialTable, 1);
  }, [initialTable, fetchTable]);

  const handleLoad = () => {
    const name = inputTable.trim();
    if (!name) return;
    setTableName(name);
    fetchTable(name, 1);
  };

  return (
    <div className="db-stack">
      {/* Table selector */}
      <div className="db-card">
        <div className="db-card-body">
          <div className="db-form-row">
            <div className="db-form-col">
              <label htmlFor="browse-table-select" className="db-label">
                Select Table
              </label>
              <select
                id="browse-table-select"
                value={inputTable}
                onChange={(e) => setInputTable(e.target.value)}
                className="db-select"
              >
                <option value="">— choose a table —</option>
                {tableList.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div style={{ flexShrink: 0, paddingBottom: 0, alignSelf: 'flex-end' }}>
              <button
                onClick={handleLoad}
                disabled={!inputTable || loading}
                className="db-btn db-btn-primary"
              >
                {loading ? (
                  <>
                    <span className="db-spinner" /> Loading…
                  </>
                ) : (
                  'Browse'
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {error && <div className="db-error">{error}</div>}

      {tableData && (
        <>
          {/* Column schema */}
          <div className="db-card">
            <div className="db-card-header">
              <span className="db-card-title">Schema — {tableData.tableName}</span>
              <span className="db-card-meta">{tableData.columns.length} columns</span>
            </div>
            <div className="db-table-wrap">
              <table className="db-table">
                <thead>
                  <tr>
                    <th>Column</th>
                    <th>Type</th>
                    <th>Nullable</th>
                    <th>Default</th>
                    <th>PK</th>
                  </tr>
                </thead>
                <tbody>
                  {tableData.columns.map((col) => (
                    <tr key={col.columnName}>
                      <td style={{ fontWeight: 500 }}>{col.columnName}</td>
                      <td>
                        <Badge color={typeColor(col.dataType)}>{col.dataType}</Badge>
                      </td>
                      <td className="db-table-muted">
                        {col.isNullable === 'YES' ? (
                          'YES'
                        ) : (
                          <span style={{ color: 'var(--db-red)' }}>NO</span>
                        )}
                      </td>
                      <td>
                        <span className="db-table-mono db-table-muted">
                          {col.column_default || '—'}
                        </span>
                      </td>
                      <td>{col.isPrimaryKey ? <Badge color="yellow">PK</Badge> : ''}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Row data */}
          <div className="db-card">
            <div className="db-card-header">
              <span className="db-card-title">
                Rows — page {tableData.pagination.page} of {tableData.pagination.totalPages}
              </span>
              <span className="db-card-meta">
                {fmtNumber(tableData.pagination.total)} total rows
              </span>
            </div>
            <div className="db-table-wrap">
              {tableData.rows.length === 0 ? (
                <div className="db-empty">No rows found</div>
              ) : (
                <table className="db-table" style={{ tableLayout: 'fixed' }}>
                  <thead>
                    <tr>
                      {tableData.columns.map((col) => (
                        <th
                          key={col.columnName}
                          style={{ width: '10rem', overflow: 'hidden', textOverflow: 'ellipsis' }}
                        >
                          {col.columnName}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {tableData.rows.map((row, i) => (
                      <tr key={i}>
                        {tableData.columns.map((col) => (
                          <td
                            key={col.columnName}
                            style={{
                              maxWidth: '10rem',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                            }}
                          >
                            {cellValue(row[col.columnName])}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            {/* Pagination */}
            {tableData.pagination.totalPages > 1 && (
              <div className="db-pagination">
                <button
                  onClick={() => fetchTable(tableName, page - 1)}
                  disabled={page <= 1 || loading}
                  className="db-pagination-btn"
                >
                  ← Previous
                </button>
                <span className="db-pagination-info">
                  {fmtNumber((page - 1) * tableData.pagination.limit + 1)}–
                  {fmtNumber(
                    Math.min(page * tableData.pagination.limit, tableData.pagination.total),
                  )}
                  {' of '}
                  {fmtNumber(tableData.pagination.total)}
                </span>
                <button
                  onClick={() => fetchTable(tableName, page + 1)}
                  disabled={page >= tableData.pagination.totalPages || loading}
                  className="db-pagination-btn"
                >
                  Next →
                </button>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

// ---------------------------------------------------------------------------
// Tab: Query Runner
// ---------------------------------------------------------------------------
const SAMPLE_QUERIES = [
  {
    label: 'User count by type',
    sql: `SELECT "userType", COUNT(*) AS total\nFROM "User"\nGROUP BY "userType"\nORDER BY total DESC;`,
  },
  {
    label: 'Top 10 challenges by completions',
    sql: `SELECT c.title, COUNT(uc.id) AS completions\nFROM "Challenge" c\nJOIN "UserChallenge" uc ON uc."challengeId" = c.id\nWHERE uc.completed = true\nGROUP BY c.id, c.title\nORDER BY completions DESC\nLIMIT 10;`,
  },
  {
    label: 'SDG points leaderboard',
    sql: `SELECT username, name, "sdgPoints", "userType"\nFROM "User"\nWHERE "deletedAt" IS NULL\nORDER BY "sdgPoints" DESC\nLIMIT 15;`,
  },
  {
    label: 'Completions per SDG',
    sql: `SELECT s."sdgNumber", s.name, COUNT(uc.id) AS completions\nFROM "SDG" s\nJOIN "ChallengeSdgMapping" m ON m."sdgId" = s.id\nJOIN "UserChallenge" uc ON uc."challengeId" = m."challengeId" AND uc.completed = true\nGROUP BY s.id, s."sdgNumber", s.name\nORDER BY completions DESC;`,
  },
  {
    label: 'Verification status breakdown',
    sql: `SELECT "verificationStatus", COUNT(*) AS count\nFROM "UserChallenge"\nGROUP BY "verificationStatus"\nORDER BY count DESC;`,
  },
  {
    label: 'Recent completions',
    sql: `SELECT u.username, c.title, uc."completedAt", uc.location\nFROM "UserChallenge" uc\nJOIN "User" u ON u.id = uc."userId"\nJOIN "Challenge" c ON c.id = uc."challengeId"\nWHERE uc.completed = true\nORDER BY uc."completedAt" DESC\nLIMIT 20;`,
  },
  {
    label: 'Post engagement stats',
    sql: `SELECT p.caption, COUNT(DISTINCT l.id) AS likes, COUNT(DISTINCT c.id) AS comments\nFROM "Post" p\nLEFT JOIN "Like" l ON l."postId" = p.id\nLEFT JOIN "Comment" c ON c."postId" = p.id AND c."deletedAt" IS NULL\nWHERE p.visibility = 'PUBLIC'\nGROUP BY p.id, p.caption\nORDER BY likes DESC\nLIMIT 10;`,
  },
  {
    label: 'SDG impact summary',
    sql: `SELECT * FROM vw_sdg_summary ORDER BY "sdgNumber";`,
  },
];

const QueryRunner = () => {
  const [sql, setSql] = useState('');
  const [result, setResult] = useState(null);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const run = async () => {
    if (!sql.trim() || running) return;
    setRunning(true);
    setError(null);
    setResult(null);
    try {
      const res = await dbAPI.runQuery(sql);
      if (!mountedRef.current) return;
      if (res.success) {
        setResult(res.data);
      } else {
        setError(res.error || 'Query failed');
      }
    } catch (err) {
      if (mountedRef.current) setError(err.message);
    } finally {
      if (mountedRef.current) setRunning(false);
    }
  };

  const handleKey = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') run();
  };

  return (
    <div className="db-stack">
      {/* Sample queries */}
      <div className="db-card">
        <div className="db-card-body">
          <div className="db-label" style={{ marginBottom: 8 }}>
            Sample queries
          </div>
          <div className="db-chips">
            {SAMPLE_QUERIES.map((q) => (
              <button key={q.label} onClick={() => setSql(q.sql)} className="db-chip">
                {q.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* SQL editor */}
      <div className="db-card">
        <div className="db-sql-topbar">
          <span className="db-sql-topbar-label">SQL Editor</span>
          <span className="db-sql-topbar-hint">
            Ctrl+Enter to run · SELECT / EXPLAIN / WITH only
          </span>
        </div>
        <textarea
          value={sql}
          onChange={(e) => setSql(e.target.value)}
          onKeyDown={handleKey}
          placeholder={'SELECT * FROM "User" LIMIT 10;'}
          rows={8}
          className="db-textarea"
          style={{ borderRadius: 0, border: 'none', borderBottom: '1px solid var(--db-border)' }}
          spellCheck={false}
        />
        <div className="db-sql-bottombar">
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              onClick={run}
              disabled={!sql.trim() || running}
              className="db-btn db-btn-primary"
            >
              {running ? (
                <>
                  <span className="db-spinner" /> Running…
                </>
              ) : (
                <>
                  <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                  Run Query
                </>
              )}
            </button>
            <button
              onClick={() => {
                setSql('');
                setResult(null);
                setError(null);
              }}
              className="db-btn db-btn-secondary"
            >
              Clear
            </button>
          </div>
          {result && (
            <span className="db-sql-meta">
              {fmtNumber(result.rowCount)} row{result.rowCount !== 1 ? 's' : ''} ·{' '}
              {result.durationMs}ms
            </span>
          )}
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="db-error">
          <div style={{ fontWeight: 600, marginBottom: 4 }}>Query Error</div>
          <pre>{error}</pre>
        </div>
      )}

      {/* Results */}
      {result && result.rowCount > 0 && (
        <div className="db-card">
          <div className="db-card-header">
            <span className="db-card-title">Results</span>
            <span className="db-card-meta">
              {fmtNumber(result.rowCount)} rows · {result.durationMs}ms
            </span>
          </div>
          <div className="db-table-wrap">
            <table className="db-table" style={{ tableLayout: 'fixed' }}>
              <thead>
                <tr>
                  {result.columns.map((col) => (
                    <th
                      key={col}
                      style={{ width: '10rem', overflow: 'hidden', textOverflow: 'ellipsis' }}
                    >
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {result.rows.map((row, i) => (
                  <tr key={i} style={i % 2 !== 0 ? { background: 'rgba(255,255,255,.02)' } : {}}>
                    {result.columns.map((col) => (
                      <td
                        key={col}
                        style={{ maxWidth: '10rem', overflow: 'hidden', textOverflow: 'ellipsis' }}
                      >
                        {cellValue(row[col])}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {result && result.rowCount === 0 && (
        <div className="db-card">
          <div className="db-empty">Query returned 0 rows ({result.durationMs}ms)</div>
        </div>
      )}
    </div>
  );
};

// ---------------------------------------------------------------------------
// Tab: Query Stats (pg_stat_statements)
// ---------------------------------------------------------------------------
const SUB_TABS = ['Slowest (mean)', 'Most Called', 'Highest Total Cost'];

const QueryStatsTable = ({ rows, columns }) => {
  if (!rows || rows.length === 0)
    return <div className="db-empty">No data yet — run some queries first.</div>;
  return (
    <div className="db-table-wrap">
      <table className="db-table">
        <thead>
          <tr>
            {columns.map((col) => (
              <th key={col.key} className={col.align === 'right' ? 'r' : ''}>
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} style={i % 2 !== 0 ? { background: 'rgba(255,255,255,.02)' } : {}}>
              {columns.map((col) => (
                <td key={col.key} className={col.align === 'right' ? 'r' : ''}>
                  {col.key === 'query_preview' ? (
                    <span
                      className="db-table-mono"
                      style={{ maxWidth: 'none', whiteSpace: 'normal', wordBreak: 'break-all' }}
                    >
                      {row[col.key]}
                    </span>
                  ) : (
                    <span>{row[col.key] ?? '—'}</span>
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

const QueryStats = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [subTab, setSubTab] = useState(SUB_TABS[0]);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    dbAPI
      .getQueryStats()
      .then((res) => {
        if (!mountedRef.current) return;
        if (res.success) setData(res.data);
        else setError(res.error || 'Failed to load');
      })
      .catch((err) => {
        if (mountedRef.current) setError(err.message);
      })
      .finally(() => {
        if (mountedRef.current) setLoading(false);
      });
    return () => {
      mountedRef.current = false;
    };
  }, []);

  if (loading)
    return (
      <div className="db-stack-sm">
        <div className="db-skeleton-block" style={{ height: 60 }} />
        <div className="db-skeleton-block" style={{ height: 280 }} />
      </div>
    );

  if (error) return <div className="db-error">{error}</div>;

  // Extension not enabled
  if (!data?.enabled)
    return (
      <div className="db-not-enabled">
        <div className="db-not-enabled-inner">
          <div className="db-not-enabled-icon">💡</div>
          <div>
            <div className="db-not-enabled-title">pg_stat_statements not enabled</div>
            <p className="db-not-enabled-text">
              This PostgreSQL extension tracks execution statistics for every query run on the
              database — execution time, call count, rows returned, and more. It's the standard tool
              for identifying slow or expensive queries.
            </p>
            <div className="db-not-enabled-subtitle">To enable it:</div>
            <ol className="db-steps">
              <li>
                Add <code className="db-code">pg_stat_statements</code> to{' '}
                <code className="db-code">shared_preload_libraries</code> in{' '}
                <code className="db-code">postgresql.conf</code> and restart (on RDS, set the
                parameter group value and reboot the instance)
              </li>
              <li>
                Run once in your database:{' '}
                <code className="db-code">CREATE EXTENSION pg_stat_statements;</code>
              </li>
              <li>Reload this page</li>
            </ol>
            <div className="db-hint-box">
              On AWS RDS, go to Parameter Groups → search <strong>shared_preload_libraries</strong>{' '}
              → add <strong>pg_stat_statements</strong> → apply and reboot.
            </div>
          </div>
        </div>
      </div>
    );

  const COLS = {
    [SUB_TABS[0]]: [
      { key: 'query_preview', label: 'Query' },
      { key: 'calls', label: 'Calls', align: 'right' },
      { key: 'mean_ms', label: 'Mean (ms)', align: 'right' },
      { key: 'min_ms', label: 'Min (ms)', align: 'right' },
      { key: 'max_ms', label: 'Max (ms)', align: 'right' },
      { key: 'total_ms', label: 'Total (ms)', align: 'right' },
      { key: 'rows', label: 'Rows', align: 'right' },
    ],
    [SUB_TABS[1]]: [
      { key: 'query_preview', label: 'Query' },
      { key: 'calls', label: 'Calls', align: 'right' },
      { key: 'mean_ms', label: 'Mean (ms)', align: 'right' },
      { key: 'total_ms', label: 'Total (ms)', align: 'right' },
      { key: 'rows', label: 'Rows', align: 'right' },
    ],
    [SUB_TABS[2]]: [
      { key: 'query_preview', label: 'Query' },
      { key: 'calls', label: 'Calls', align: 'right' },
      { key: 'total_ms', label: 'Total (ms)', align: 'right' },
      { key: 'mean_ms', label: 'Mean (ms)', align: 'right' },
      { key: 'rows', label: 'Rows', align: 'right' },
    ],
  };

  const rowsByTab = {
    [SUB_TABS[0]]: data.slowest,
    [SUB_TABS[1]]: data.most_called,
    [SUB_TABS[2]]: data.total_time,
  };

  return (
    <div className="db-stack">
      {/* Info bar */}
      <div className="db-info-box">
        <span style={{ color: 'var(--db-accent)', fontSize: 16 }}>ℹ</span>
        <p className="db-info-box-text">
          Data from <strong>pg_stat_statements</strong> — cumulative statistics since the extension
          was last reset. Times are in milliseconds. Queries are truncated to 120 characters.
        </p>
      </div>

      {/* Sub-tabs + table */}
      <div className="db-card">
        <div className="db-subtabs">
          {SUB_TABS.map((t) => (
            <button
              key={t}
              onClick={() => setSubTab(t)}
              className={`db-subtab${subTab === t ? ' active' : ''}`}
            >
              {t}
            </button>
          ))}
        </div>
        <QueryStatsTable rows={rowsByTab[subTab]} columns={COLS[subTab]} />
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// Tab: ER Diagram
// ---------------------------------------------------------------------------
const ERDiagram = () => {
  const [loaded, setLoaded] = React.useState(false);
  const [fullscreen, setFullscreen] = React.useState(false);

  return (
    <div className="db-stack">
      {/* Info bar */}
      <div className="db-erd-info">
        <div className="db-erd-info-left">
          <span style={{ fontSize: 22 }}>🗺️</span>
          <div>
            <div className="db-erd-info-title">Interactive Entity Relationship Diagram</div>
            <div className="db-erd-info-sub">
              PostgreSQL schema · 12 tables · 5 views · designed by Nishitha Thatha Anil
            </div>
          </div>
        </div>
        <div className="db-erd-info-right">
          <span className="db-erd-platform-badge">dbdiagram.io</span>
          <button
            onClick={() => setFullscreen((f) => !f)}
            title={fullscreen ? 'Exit fullscreen' : 'Fullscreen'}
            className="db-btn-icon"
          >
            {fullscreen ? (
              <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            ) : (
              <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5v-4m0 4h-4m4 0l-5-5"
                />
              </svg>
            )}
          </button>
          <a
            href="https://dbdiagram.io/e/6998936ebd82f5fce253a5ee/69989c78bd82f5fce2545aa9"
            target="_blank"
            rel="noopener noreferrer"
            className="db-erd-link"
          >
            Open in new tab
            <svg width="12" height="12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
              />
            </svg>
          </a>
        </div>
      </div>

      {/* Schema stats strip */}
      <div className="db-erd-strip">
        {[
          { icon: '📋', label: 'Tables', value: '12' },
          { icon: '👁️', label: 'Views', value: '5' },
          { icon: '🔗', label: 'Relations', value: '14' },
          { icon: '🛢️', label: 'Database', value: 'PostgreSQL' },
        ].map((s) => (
          <div key={s.label} className="db-erd-strip-card">
            <div className="db-erd-strip-icon">{s.icon}</div>
            <div>
              <div className="db-erd-strip-value">{s.value}</div>
              <div className="db-erd-strip-label">{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Iframe card */}
      <div className="db-erd-iframe-card">
        <div className="db-erd-iframe-header">
          <div className="db-erd-iframe-title">
            Schema Diagram
            <Badge color="purple">Live</Badge>
          </div>
          <span className="db-erd-iframe-hint">Pan · zoom · click tables to explore</span>
        </div>

        <div style={{ position: 'relative' }}>
          {/* Loading overlay */}
          {!loaded && (
            <div className="db-erd-loading">
              <span className="db-spinner" style={{ width: 28, height: 28, borderWidth: 3 }} />
              <span className="db-erd-loading-text">Loading ER diagram…</span>
            </div>
          )}
          <iframe
            src="https://dbdiagram.io/e/6998936ebd82f5fce253a5ee/69989c78bd82f5fce2545aa9"
            title="SDG Dashboard Database Schema Diagram"
            allowFullScreen
            onLoad={() => setLoaded(true)}
            style={{
              width: '100%',
              border: 0,
              display: 'block',
              height: fullscreen ? 'calc(100vh - 280px)' : '680px',
              minHeight: '420px',
            }}
          />
        </div>
      </div>

      {/* Designer credit */}
      <div className="db-erd-credit">
        <span>
          Designed by <span className="db-erd-credit-name">Nishitha Thatha Anil</span>
        </span>
        <span>Tool: dbdiagram.io · Project: SDG Impact Dashboard</span>
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// Main page
// ---------------------------------------------------------------------------
const TABS = ['Overview', 'Browse', 'Query Runner', 'Query Stats', 'Schema'];

const DatabaseExplorer = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('Overview');
  const [browseTable, setBrowseTable] = useState(null);

  const handleSelectTable = (name) => {
    setBrowseTable(name);
    setActiveTab('Browse');
  };

  return (
    <div className="db-app">
      {/* Header */}
      <div className="db-header">
        {/* Top row */}
        <div className="db-header-top">
          <div className="db-header-left">
            <button onClick={() => navigate('/')} className="db-back-btn">
              <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
                />
              </svg>
              Home
            </button>
            <div className="db-logo">🗄️</div>
            <div>
              <div className="db-app-title">Database Explorer</div>
              <div className="db-app-subtitle">
                Browse tables · inspect schema · run SQL · profile performance
              </div>
            </div>
          </div>
          <div className="db-header-right">
            <span className="db-badge-readonly">Read-only</span>
            <UserAvatarButton size="md" />
          </div>
        </div>

        {/* Tabs */}
        <div className="db-tabs">
          {TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`db-tab${activeTab === tab ? ' active' : ''}`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="db-content">
        {activeTab === 'Overview' && <OverviewTab onSelectTable={handleSelectTable} />}
        {activeTab === 'Browse' && <BrowseTab initialTable={browseTable} />}
        {activeTab === 'Query Runner' && <QueryRunner />}
        {activeTab === 'Query Stats' && <QueryStats />}
        {activeTab === 'Schema' && <ERDiagram />}
      </div>
      <Footer isDark={true} />
    </div>
  );
};

export default DatabaseExplorer;
