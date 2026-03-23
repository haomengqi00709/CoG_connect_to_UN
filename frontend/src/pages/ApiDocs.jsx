// @author Nishitha Thatha Anil
import React, { useState, useEffect } from 'react';
import { API_BASE } from '../services/client';

/**
 * API Docs Page
 * Renders the Scalar API Reference UI in an iframe pointing to the
 * live backend's api-docs.html (which loads openapi.yaml).
 *
 * Route: /api-docs
 */
const ApiDocs = () => {
  const [loaded, setLoaded] = useState(false);

  // Backend serves api-docs at /api/docs (or /)
  // openapi.yaml is at /openapi.yaml (same origin as backend)
  const docsUrl = `${API_BASE}/api/docs`;

  useEffect(() => {
    setLoaded(false);
  }, []);

  return (
    <div className="flex flex-col" style={{ height: 'calc(100vh - 64px)' }}>
      {/* Header bar */}
      <div className="flex items-center justify-between px-6 py-3 bg-white border-b border-gray-200 flex-shrink-0">
        <div>
          <h1 className="text-lg font-bold text-gray-900">API Reference</h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Interactive docs for the CoGs SDG Dashboard API
          </p>
        </div>
        <a
          href={docsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1"
        >
          Open in new tab
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
            />
          </svg>
        </a>
      </div>

      {/* Loading state */}
      {!loaded && (
        <div className="flex items-center justify-center flex-1 bg-gray-50">
          <div className="text-center">
            <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p className="text-sm text-gray-500">Loading API Reference…</p>
          </div>
        </div>
      )}

      {/* Scalar iframe */}
      <iframe
        src={docsUrl}
        title="CoGs API Reference"
        className="flex-1 w-full border-0"
        style={{ display: loaded ? 'block' : 'none' }}
        onLoad={() => setLoaded(true)}
        sandbox="allow-scripts allow-same-origin allow-popups allow-forms"
      />
    </div>
  );
};

export default ApiDocs;
