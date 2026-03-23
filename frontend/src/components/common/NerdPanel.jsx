// @author Nishitha Thatha Anil
import React, { useState } from 'react';

/**
 * NerdPanel
 *
 * A small "</>" button rendered in the top-right corner of any chart card.
 * Clicking it slides open an inline panel showing:
 *   - API endpoint + query params
 *   - SQL query with parameter values
 *   - Runtime stats (response time, row count, cache header)
 *
 * Props:
 *   info = {
 *     title        string   — chart name shown in panel header
 *     endpoint     string   — e.g. '/api/dashboard/user-growth'
 *     params       object   — query params sent, e.g. { interval: 'day', limit: 90 }
 *     sql          string   — the SQL query (use $1/$2 placeholders)
 *     sqlParams    array    — values bound to $1, $2, …
 *     description  string   — optional one-liner about what the query does
 *   }
 *   responseTime  number   — ms the fetch took (optional)
 *   rowCount      number   — rows returned (optional)
 *   cacheHeader   string   — Cache-Control value (optional)
 *   inline        bool     — when true, button is not absolutely positioned (use inside
 *                            ChartCard's nerdPanel slot where the card already has a
 *                            relative-positioned inner chart container)
 */
const NerdPanel = ({ info, responseTime, rowCount, cacheHeader, inline = false }) => {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!info) return null;

  const { title, endpoint, params, sql, sqlParams, description } = info;

  // Build the full URL string for display
  const queryString = params
    ? '?' +
      Object.entries(params)
        .map(([k, v]) => `${k}=${v}`)
        .join('&')
    : '';

  // Replace $1, $2 … in SQL with the actual bound values for the "inline" view
  const sqlWithValues = sql
    ? sql.replace(/\$(\d+)/g, (_, n) => {
        const val = sqlParams?.[parseInt(n) - 1];
        return val === undefined ? `$${n}` : typeof val === 'string' ? `'${val}'` : val;
      })
    : '';

  const handleCopy = () => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(sqlWithValues)
        .then(() => {
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        })
        .catch(() => {
          // Fallback for non-secure contexts (HTTP)
          fallbackCopy(sqlWithValues);
        });
    } else {
      fallbackCopy(sqlWithValues);
    }
  };

  const fallbackCopy = (text) => {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    try {
      document.execCommand('copy');
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (e) {
      // ignore
    }
    document.body.removeChild(ta);
  };

  return (
    <>
      {/* Trigger button — absolutely positioned unless inline=true */}
      {inline ? (
        <div className="flex justify-end mb-2">
          <button
            onClick={() => setOpen((v) => !v)}
            title="Nerd Stats"
            className={`
              flex items-center gap-1 px-2 py-1 rounded text-xs font-mono font-semibold
              border transition-all duration-150
              ${
                open
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'bg-indigo-50 text-indigo-600 border-indigo-200 hover:bg-indigo-100'
              }
            `}
          >
            {'</>'}
          </button>
        </div>
      ) : (
        <button
          onClick={() => setOpen((v) => !v)}
          title="Nerd Stats"
          className={`
            absolute top-4 right-4 z-10
            flex items-center gap-1 px-2 py-1 rounded text-xs font-mono font-semibold
            border transition-all duration-150
            ${
              open
                ? 'bg-indigo-600 text-white border-indigo-600'
                : 'bg-indigo-50 text-indigo-600 border-indigo-200 hover:bg-indigo-100'
            }
          `}
        >
          {'</>'}
        </button>
      )}

      {/* Sliding panel — appears below the button, inside the card */}
      {open && (
        <div className="mt-4 rounded-lg border border-indigo-200 bg-indigo-50 text-xs font-mono overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-2 bg-indigo-600 text-white">
            <span className="font-semibold text-sm">{title} — Nerd Stats</span>
            <button
              onClick={() => setOpen(false)}
              className="text-indigo-200 hover:text-white text-base leading-none"
            >
              ×
            </button>
          </div>

          <div className="p-4 space-y-4">
            {/* Description */}
            {description && <p className="text-indigo-700 font-sans text-xs">{description}</p>}

            {/* Endpoint */}
            <section>
              <div className="text-indigo-400 uppercase tracking-widest text-[10px] mb-1">
                Endpoint
              </div>
              <div className="bg-white border border-indigo-100 rounded px-3 py-2 text-indigo-800 break-all">
                <span className="text-green-600 font-semibold">GET </span>
                {endpoint}
                {queryString && <span className="text-amber-600">{queryString}</span>}
              </div>
            </section>

            {/* SQL */}
            <section>
              <div className="flex items-center justify-between mb-1">
                <div className="text-indigo-400 uppercase tracking-widest text-[10px]">
                  SQL Query
                </div>
                <button
                  onClick={handleCopy}
                  className={`
                    px-2 py-0.5 rounded text-[10px] border transition-colors
                    ${
                      copied
                        ? 'bg-green-100 text-green-700 border-green-300'
                        : 'bg-white text-indigo-600 border-indigo-200 hover:bg-indigo-100'
                    }
                  `}
                >
                  {copied ? 'Copied!' : 'Copy SQL'}
                </button>
              </div>
              <pre className="bg-gray-900 text-green-300 rounded px-3 py-3 overflow-x-auto text-[11px] leading-relaxed whitespace-pre-wrap break-all">
                {sqlWithValues}
              </pre>
            </section>

            {/* Bound parameters */}
            {sqlParams?.length > 0 && (
              <section>
                <div className="text-indigo-400 uppercase tracking-widest text-[10px] mb-1">
                  Parameters
                </div>
                <div className="flex flex-wrap gap-2">
                  {sqlParams.map((val, i) => (
                    <span
                      key={i}
                      className="bg-white border border-indigo-200 rounded px-2 py-1 text-indigo-700"
                    >
                      <span className="text-indigo-400">${i + 1}</span>
                      {' = '}
                      <span className="text-amber-600 font-semibold">
                        {typeof val === 'string' ? `'${val}'` : val}
                      </span>
                    </span>
                  ))}
                </div>
              </section>
            )}

            {/* Runtime stats */}
            <section>
              <div className="text-indigo-400 uppercase tracking-widest text-[10px] mb-1">
                Runtime
              </div>
              <div className="flex flex-wrap gap-3 text-indigo-700">
                {responseTime !== undefined && (
                  <span className="bg-white border border-indigo-200 rounded px-2 py-1">
                    <span className="text-indigo-400">Response: </span>
                    <span
                      className={
                        responseTime > 500
                          ? 'text-red-500 font-semibold'
                          : 'text-green-600 font-semibold'
                      }
                    >
                      {responseTime}ms
                    </span>
                  </span>
                )}
                {rowCount !== undefined && (
                  <span className="bg-white border border-indigo-200 rounded px-2 py-1">
                    <span className="text-indigo-400">Rows: </span>
                    <span className="font-semibold">{rowCount}</span>
                  </span>
                )}
                {cacheHeader && (
                  <span className="bg-white border border-indigo-200 rounded px-2 py-1">
                    <span className="text-indigo-400">Cache: </span>
                    <span className="font-semibold">{cacheHeader}</span>
                  </span>
                )}
              </div>
            </section>
          </div>
        </div>
      )}
    </>
  );
};

export default NerdPanel;
