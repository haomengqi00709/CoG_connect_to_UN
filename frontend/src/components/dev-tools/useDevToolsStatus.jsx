// @author Nishitha Thatha Anil
// Fetches live status from the backend:
//   - /health       → server + DB health
//   - /api/routes   → total registered endpoint count
//   - /api/db/stats → table count, DB size

import { useState, useEffect } from 'react';

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:3000';

function useDevToolsStatus() {
  const [status, setStatus] = useState({
    health: 'loading', // 'online' | 'offline' | 'loading'
    routeCount: null,
    tableCount: null,
    dbSize: null,
  });

  useEffect(() => {
    // Health check
    fetch(`${API_BASE}/health`)
      .then((r) => r.json())
      .then((d) =>
        setStatus((s) => ({
          ...s,
          health: d.status === 'healthy' ? 'online' : 'offline',
        })),
      )
      .catch(() => setStatus((s) => ({ ...s, health: 'offline' })));

    // Route count
    fetch(`${API_BASE}/api/routes`)
      .then((r) => r.json())
      .then((d) =>
        setStatus((s) => ({
          ...s,
          routeCount: Array.isArray(d.routes) ? d.routes.length : null,
        })),
      )
      .catch(() => {});

    // DB stats
    fetch(`${API_BASE}/api/db/stats`)
      .then((r) => r.json())
      .then((d) => {
        const data = d.data || {};
        setStatus((s) => ({
          ...s,
          tableCount: data.table_count ?? null,
          dbSize: data.db_size ?? null,
        }));
      })
      .catch(() => {});
  }, []);

  return status;
}

export default useDevToolsStatus;
