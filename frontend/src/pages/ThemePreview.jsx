// @author Nishitha Thatha Anil
// Standalone theme gallery — browse all available dark themes
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

// ─────────────────────────────────────────────────────────────
// Theme definitions
// ─────────────────────────────────────────────────────────────
const THEMES = [
  {
    id: 'github-dark',
    name: 'GitHub Dark',
    desc: 'Muted cool gray-blue. Clean and minimal.',
    tag: 'Current',
    tagColor: '#3fb950',
    v: {
      bgApp: '#0d1117',
      bgPanel: '#161b22',
      bgCard: '#21262d',
      bgInput: '#0d1117',
      bgHover: '#1c2128',
      border: '#30363d',
      borderFocus: '#58a6ff',
      text: '#c9d1d9',
      textMuted: '#8b949e',
      textSubtle: '#6e7681',
      accent: '#58a6ff',
      green: '#3fb950',
      yellow: '#d29922',
      orange: '#f0883e',
      red: '#f85149',
      purple: '#bc8cff',
    },
  },
  {
    id: 'github-dimmed',
    name: 'GitHub Dark Dimmed',
    desc: 'Softer contrast. Easier on the eyes for long sessions.',
    v: {
      bgApp: '#22272e',
      bgPanel: '#2d333b',
      bgCard: '#373e47',
      bgInput: '#22272e',
      bgHover: '#2d333b',
      border: '#444c56',
      borderFocus: '#539bf5',
      text: '#adbac7',
      textMuted: '#768390',
      textSubtle: '#636e7b',
      accent: '#539bf5',
      green: '#57ab5a',
      yellow: '#c69026',
      orange: '#d18616',
      red: '#e5534b',
      purple: '#b083f0',
    },
  },
  {
    id: 'one-dark',
    name: 'One Dark Pro',
    desc: 'Warmer, classic VS Code feel. Very familiar to devs.',
    v: {
      bgApp: '#282c34',
      bgPanel: '#21252b',
      bgCard: '#2c313a',
      bgInput: '#1d2026',
      bgHover: '#2c313a',
      border: '#3e4452',
      borderFocus: '#61afef',
      text: '#abb2bf',
      textMuted: '#7f848e',
      textSubtle: '#5c6370',
      accent: '#61afef',
      green: '#98c379',
      yellow: '#e5c07b',
      orange: '#d19a66',
      red: '#e06c75',
      purple: '#c678dd',
    },
  },
  {
    id: 'dracula',
    name: 'Dracula',
    desc: 'High contrast. Vibrant pink, purple and cyan.',
    v: {
      bgApp: '#282a36',
      bgPanel: '#1e1f29',
      bgCard: '#44475a',
      bgInput: '#282a36',
      bgHover: '#383a4a',
      border: '#6272a4',
      borderFocus: '#8be9fd',
      text: '#f8f8f2',
      textMuted: '#ccc9d8',
      textSubtle: '#6272a4',
      accent: '#8be9fd',
      green: '#50fa7b',
      yellow: '#f1fa8c',
      orange: '#ffb86c',
      red: '#ff5555',
      purple: '#bd93f9',
    },
  },
  {
    id: 'tokyo-night',
    name: 'Tokyo Night',
    desc: 'Deep blue-purple. Popular for modern dev tools.',
    v: {
      bgApp: '#1a1b26',
      bgPanel: '#16161e',
      bgCard: '#1f2335',
      bgInput: '#13131a',
      bgHover: '#292e42',
      border: '#292e42',
      borderFocus: '#7aa2f7',
      text: '#c0caf5',
      textMuted: '#9aa5ce',
      textSubtle: '#565f89',
      accent: '#7aa2f7',
      green: '#9ece6a',
      yellow: '#e0af68',
      orange: '#ff9e64',
      red: '#f7768e',
      purple: '#bb9af7',
    },
  },
  {
    id: 'catppuccin',
    name: 'Catppuccin Mocha',
    desc: 'Warm lavender-purple. Trendy and aesthetic.',
    v: {
      bgApp: '#1e1e2e',
      bgPanel: '#181825',
      bgCard: '#313244',
      bgInput: '#1e1e2e',
      bgHover: '#2a2a3c',
      border: '#45475a',
      borderFocus: '#89b4fa',
      text: '#cdd6f4',
      textMuted: '#bac2de',
      textSubtle: '#6c7086',
      accent: '#89b4fa',
      green: '#a6e3a1',
      yellow: '#f9e2af',
      orange: '#fab387',
      red: '#f38ba8',
      purple: '#cba6f7',
    },
  },
  {
    id: 'nord',
    name: 'Nord',
    desc: 'Icy Arctic blue-gray. Calm and professional.',
    v: {
      bgApp: '#2e3440',
      bgPanel: '#3b4252',
      bgCard: '#434c5e',
      bgInput: '#2e3440',
      bgHover: '#3b4252',
      border: '#4c566a',
      borderFocus: '#88c0d0',
      text: '#eceff4',
      textMuted: '#d8dee9',
      textSubtle: '#8898aa',
      accent: '#88c0d0',
      green: '#a3be8c',
      yellow: '#ebcb8b',
      orange: '#d08770',
      red: '#bf616a',
      purple: '#b48ead',
    },
  },
  {
    id: 'solarized',
    name: 'Solarized Dark',
    desc: 'Warm teal-green. Classic, easy on the eyes.',
    v: {
      bgApp: '#002b36',
      bgPanel: '#073642',
      bgCard: '#0a4555',
      bgInput: '#002b36',
      bgHover: '#0d3d4d',
      border: '#1a5060',
      borderFocus: '#268bd2',
      text: '#93a1a1',
      textMuted: '#657b83',
      textSubtle: '#4a6a72',
      accent: '#268bd2',
      green: '#859900',
      yellow: '#b58900',
      orange: '#cb4b16',
      red: '#dc322f',
      purple: '#6c71c4',
    },
  },
  {
    id: 'monokai',
    name: 'Monokai Pro',
    desc: 'Bold and punchy. Yellow, pink and cyan pop.',
    v: {
      bgApp: '#2d2a2e',
      bgPanel: '#221f22',
      bgCard: '#403e41',
      bgInput: '#2d2a2e',
      bgHover: '#3a3a3c',
      border: '#5b595c',
      borderFocus: '#78dce8',
      text: '#fcfcfa',
      textMuted: '#c1c0c0',
      textSubtle: '#848089',
      accent: '#78dce8',
      green: '#a9dc76',
      yellow: '#ffd866',
      orange: '#fc9867',
      red: '#ff6188',
      purple: '#ab9df2',
    },
  },
];

// ─────────────────────────────────────────────────────────────
// Swatch strip
// ─────────────────────────────────────────────────────────────
const Swatches = ({ v }) => {
  const chips = [
    { label: 'bg', color: v.bgApp },
    { label: 'panel', color: v.bgPanel },
    { label: 'card', color: v.bgCard },
    { label: 'accent', color: v.accent },
    { label: 'green', color: v.green },
    { label: 'yellow', color: v.yellow },
    { label: 'red', color: v.red },
    { label: 'purple', color: v.purple },
  ];
  return (
    <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginBottom: 12 }}>
      {chips.map((c) => (
        <div
          key={c.label}
          title={`${c.label}: ${c.color}`}
          style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3 }}
        >
          <div
            style={{
              width: 24,
              height: 24,
              borderRadius: 4,
              background: c.color,
              border: `1px solid ${v.border}`,
            }}
          />
          <span style={{ fontSize: 9, color: v.textSubtle, fontFamily: 'monospace' }}>
            {c.label}
          </span>
        </div>
      ))}
    </div>
  );
};

// ─────────────────────────────────────────────────────────────
// Mini UI mock-up inside card
// ─────────────────────────────────────────────────────────────
const MiniMockup = ({ v }) => {
  const card = {
    background: v.bgCard,
    border: `1px solid ${v.border}`,
    borderRadius: 4,
    padding: '8px 10px',
    flex: 1,
  };
  const badge = (color, label) => (
    <span
      style={{
        fontSize: 10,
        fontWeight: 700,
        padding: '2px 6px',
        borderRadius: 3,
        background: `${color}22`,
        color,
        border: `1px solid ${color}44`,
        fontFamily: 'monospace',
      }}
    >
      {label}
    </span>
  );
  return (
    <div
      style={{
        background: v.bgPanel,
        borderRadius: 6,
        overflow: 'hidden',
        border: `1px solid ${v.border}`,
        fontSize: 11,
      }}
    >
      {/* fake header */}
      <div
        style={{
          background: v.bgApp,
          borderBottom: `1px solid ${v.border}`,
          padding: '6px 10px',
          display: 'flex',
          alignItems: 'center',
          gap: 6,
        }}
      >
        <span
          style={{
            width: 8,
            height: 8,
            borderRadius: '50%',
            background: v.red,
            display: 'inline-block',
          }}
        />
        <span
          style={{
            width: 8,
            height: 8,
            borderRadius: '50%',
            background: v.yellow,
            display: 'inline-block',
          }}
        />
        <span
          style={{
            width: 8,
            height: 8,
            borderRadius: '50%',
            background: v.green,
            display: 'inline-block',
          }}
        />
        <span style={{ marginLeft: 6, fontSize: 10, color: v.textMuted, fontFamily: 'monospace' }}>
          Database Explorer
        </span>
      </div>
      {/* fake content */}
      <div style={{ padding: 10 }}>
        {/* stat row */}
        <div style={{ display: 'flex', gap: 6, marginBottom: 8 }}>
          <div style={card}>
            <div style={{ fontSize: 16, fontWeight: 700, color: v.text, fontFamily: 'monospace' }}>
              1,284
            </div>
            <div style={{ fontSize: 9, color: v.textMuted, marginTop: 2 }}>Users</div>
          </div>
          <div style={card}>
            <div
              style={{ fontSize: 16, fontWeight: 700, color: v.accent, fontFamily: 'monospace' }}
            >
              342
            </div>
            <div style={{ fontSize: 9, color: v.textMuted, marginTop: 2 }}>Tables</div>
          </div>
          <div style={card}>
            <div style={{ fontSize: 16, fontWeight: 700, color: v.green, fontFamily: 'monospace' }}>
              98ms
            </div>
            <div style={{ fontSize: 9, color: v.textMuted, marginTop: 2 }}>Latency</div>
          </div>
        </div>
        {/* badge row */}
        <div style={{ display: 'flex', gap: 4, marginBottom: 8, flexWrap: 'wrap' }}>
          {badge(v.green, 'GET')}
          {badge(v.accent, 'POST')}
          {badge(v.yellow, 'PUT')}
          {badge(v.red, 'DELETE')}
          {badge(v.purple, 'VIEW')}
        </div>
        {/* fake code */}
        <div
          style={{
            background: v.bgInput,
            border: `1px solid ${v.border}`,
            borderRadius: 3,
            padding: '5px 8px',
            fontFamily: 'monospace',
            fontSize: 10,
            color: v.accent,
            lineHeight: 1.6,
          }}
        >
          <span style={{ color: v.purple }}>SELECT</span>
          <span style={{ color: v.text }}> * </span>
          <span style={{ color: v.purple }}>FROM</span>
          <span style={{ color: v.green }}> users </span>
          <span style={{ color: v.yellow }}>LIMIT</span>
          <span style={{ color: v.orange }}> 10</span>
          <span style={{ color: v.text }}>;</span>
        </div>
        {/* fake button */}
        <div style={{ marginTop: 8, display: 'flex', gap: 6 }}>
          <button
            style={{
              padding: '4px 10px',
              background: v.accent,
              color: v.bgApp,
              border: 'none',
              borderRadius: 3,
              fontSize: 10,
              fontWeight: 700,
              cursor: 'default',
            }}
          >
            Run Query
          </button>
          <button
            style={{
              padding: '4px 10px',
              background: v.bgCard,
              color: v.textMuted,
              border: `1px solid ${v.border}`,
              borderRadius: 3,
              fontSize: 10,
              cursor: 'default',
            }}
          >
            Clear
          </button>
        </div>
      </div>
    </div>
  );
};

// ─────────────────────────────────────────────────────────────
// Full expanded preview
// ─────────────────────────────────────────────────────────────
const FullPreview = ({ theme, onCopy, copied }) => {
  const { v } = theme;
  const R = 6;
  const cardStyle = { background: v.bgPanel, border: `1px solid ${v.border}`, borderRadius: R };
  const badge = (color, label) => (
    <span
      key={label}
      style={{
        fontSize: 11,
        fontWeight: 700,
        padding: '3px 8px',
        borderRadius: 3,
        background: `${color}22`,
        color,
        border: `1px solid ${color}44`,
        fontFamily: 'monospace',
      }}
    >
      {label}
    </span>
  );

  const cssVars = `--bg-app:      ${v.bgApp};
--bg-panel:    ${v.bgPanel};
--bg-card:     ${v.bgCard};
--bg-input:    ${v.bgInput};
--bg-hover:    ${v.bgHover};
--border:      ${v.border};
--border-focus:${v.borderFocus};
--text:        ${v.text};
--text-muted:  ${v.textMuted};
--text-subtle: ${v.textSubtle};
--accent:      ${v.accent};
--green:       ${v.green};
--yellow:      ${v.yellow};
--orange:      ${v.orange};
--red:         ${v.red};
--purple:      ${v.purple};`;

  return (
    <div
      style={{
        background: v.bgApp,
        border: `1px solid ${v.border}`,
        borderRadius: R,
        marginTop: 24,
        overflow: 'hidden',
      }}
    >
      {/* preview header */}
      <div
        style={{
          background: v.bgPanel,
          borderBottom: `1px solid ${v.border}`,
          padding: '12px 20px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div>
          <span style={{ fontSize: 14, fontWeight: 700, color: v.text }}>{theme.name}</span>
          <span style={{ marginLeft: 10, fontSize: 12, color: v.textMuted }}>{theme.desc}</span>
        </div>
        <button
          onClick={onCopy}
          style={{
            padding: '5px 14px',
            background: copied ? `${v.green}22` : v.bgCard,
            color: copied ? v.green : v.textMuted,
            border: `1px solid ${copied ? v.green : v.border}`,
            borderRadius: 4,
            fontSize: 12,
            cursor: 'pointer',
            fontFamily: 'monospace',
            transition: 'all .2s',
          }}
        >
          {copied ? '✓ Copied!' : '⎘ Copy CSS vars'}
        </button>
      </div>

      <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 16 }}>
        {/* stat cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 10 }}>
          {[
            { icon: '🗄️', label: 'Database', value: 'sdg_prod', color: v.text },
            { icon: '💾', label: 'Total Size', value: '48 MB', color: v.text },
            { icon: '📋', label: 'Tables', value: '12', color: v.accent },
            { icon: '⚡', label: 'Indexes', value: '34', color: v.green },
          ].map((s) => (
            <div
              key={s.label}
              style={{
                ...cardStyle,
                padding: '14px 16px',
                display: 'flex',
                alignItems: 'center',
                gap: 12,
              }}
            >
              <div
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 4,
                  background: v.bgCard,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 20,
                }}
              >
                {s.icon}
              </div>
              <div>
                <div
                  style={{
                    fontSize: 18,
                    fontWeight: 700,
                    color: s.color,
                    fontFamily: 'monospace',
                    lineHeight: 1,
                  }}
                >
                  {s.value}
                </div>
                <div style={{ fontSize: 11, color: v.textMuted, marginTop: 3 }}>{s.label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* badges row */}
        <div style={cardStyle}>
          <div
            style={{
              padding: '10px 16px',
              borderBottom: `1px solid ${v.border}`,
              fontSize: 11,
              fontWeight: 600,
              textTransform: 'uppercase',
              letterSpacing: '.06em',
              color: v.textMuted,
            }}
          >
            Badges & Status
          </div>
          <div style={{ padding: '12px 16px', display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {[
              [v.green, 'GET'],
              [v.accent, 'POST'],
              [v.yellow, 'PUT'],
              [v.orange, 'PATCH'],
              [v.red, 'DELETE'],
              [v.purple, 'VIEW'],
              [v.green, '200 OK'],
              [v.yellow, '304'],
              [v.red, '500 Error'],
              [v.accent, 'ADMIN'],
              [v.purple, 'EXPERT'],
              [v.green, 'ANALYST'],
            ].map(([c, l]) => badge(c, l))}
          </div>
        </div>

        {/* SQL editor mock */}
        <div style={cardStyle}>
          <div
            style={{
              padding: '8px 14px',
              background: v.bgCard,
              borderBottom: `1px solid ${v.border}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <span
              style={{
                fontSize: 11,
                fontWeight: 600,
                textTransform: 'uppercase',
                letterSpacing: '.06em',
                color: v.textMuted,
              }}
            >
              SQL Editor
            </span>
            <span style={{ fontSize: 11, color: v.textSubtle }}>Ctrl+Enter to run</span>
          </div>
          <div
            style={{
              padding: '12px 14px',
              background: v.bgInput,
              fontFamily: 'monospace',
              fontSize: 13,
              lineHeight: 1.8,
              borderBottom: `1px solid ${v.border}`,
            }}
          >
            <div>
              <span style={{ color: v.purple }}>SELECT</span>
              <span style={{ color: v.text }}> u.username, u.sdgPoints, u.userType,</span>
            </div>
            <div>
              <span style={{ color: v.text }}> COUNT(uc.id) </span>
              <span style={{ color: v.purple }}>AS</span>
              <span style={{ color: v.green }}> completions</span>
            </div>
            <div>
              <span style={{ color: v.purple }}>FROM</span>
              <span style={{ color: v.accent }}> users u</span>
            </div>
            <div>
              <span style={{ color: v.purple }}>JOIN</span>
              <span style={{ color: v.accent }}> user_challenges uc </span>
              <span style={{ color: v.purple }}>ON</span>
              <span style={{ color: v.text }}> uc.userId = u.id</span>
            </div>
            <div>
              <span style={{ color: v.purple }}>GROUP BY</span>
              <span style={{ color: v.text }}> u.id </span>
              <span style={{ color: v.purple }}>ORDER BY</span>
              <span style={{ color: v.text }}> sdg_points </span>
              <span style={{ color: v.purple }}>DESC</span>
              <span style={{ color: v.yellow }}> LIMIT</span>
              <span style={{ color: v.orange }}> 10</span>
              <span style={{ color: v.text }}>;</span>
            </div>
          </div>
          <div
            style={{
              padding: '10px 14px',
              display: 'flex',
              gap: 8,
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                style={{
                  padding: '6px 16px',
                  background: v.accent,
                  color: v.bgApp,
                  border: 'none',
                  borderRadius: 4,
                  fontSize: 12,
                  fontWeight: 700,
                  cursor: 'default',
                }}
              >
                ▶ Run Query
              </button>
              <button
                style={{
                  padding: '6px 12px',
                  background: v.bgCard,
                  color: v.textMuted,
                  border: `1px solid ${v.border}`,
                  borderRadius: 4,
                  fontSize: 12,
                  cursor: 'default',
                }}
              >
                Clear
              </button>
            </div>
            <span style={{ fontSize: 11, color: v.textMuted, fontFamily: 'monospace' }}>
              10 rows · 4ms
            </span>
          </div>
        </div>

        {/* Results table */}
        <div style={cardStyle}>
          <div
            style={{
              padding: '10px 16px',
              borderBottom: `1px solid ${v.border}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <span style={{ fontSize: 13, fontWeight: 600, color: v.text }}>Results</span>
            <span style={{ fontSize: 11, color: v.textMuted, fontFamily: 'monospace' }}>
              10 rows · 4ms
            </span>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
              <thead>
                <tr style={{ background: v.bgCard, borderBottom: `1px solid ${v.border}` }}>
                  {['username', 'sdg_points', 'user_type', 'completions'].map((h) => (
                    <th
                      key={h}
                      style={{
                        padding: '7px 14px',
                        textAlign: 'left',
                        fontSize: 11,
                        fontWeight: 600,
                        textTransform: 'uppercase',
                        letterSpacing: '.05em',
                        color: v.textMuted,
                      }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[
                  ['nishitha_t', '4820', 'EXPERT', '18'],
                  ['alex_green', '3210', 'ANALYST', '14'],
                  ['sdg_hero', '2890', 'USER', '11'],
                  ['org_impact', '2650', 'ORGANIZATION', '9'],
                ].map((row, i) => (
                  <tr
                    key={i}
                    style={{
                      borderBottom: `1px solid ${v.border}`,
                      background: i % 2 === 0 ? 'transparent' : `${v.bgCard}44`,
                    }}
                  >
                    <td
                      style={{
                        padding: '7px 14px',
                        color: v.accent,
                        fontFamily: 'monospace',
                        fontWeight: 500,
                      }}
                    >
                      {row[0]}
                    </td>
                    <td style={{ padding: '7px 14px', color: v.green, fontFamily: 'monospace' }}>
                      {row[1]}
                    </td>
                    <td style={{ padding: '7px 14px' }}>
                      {badge(
                        i === 0 ? v.yellow : i === 1 ? v.green : i === 3 ? v.accent : v.textMuted,
                        row[2],
                      )}
                    </td>
                    <td style={{ padding: '7px 14px', color: v.text, fontFamily: 'monospace' }}>
                      {row[3]}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* CSS vars block */}
        <div style={cardStyle}>
          <div
            style={{
              padding: '10px 16px',
              borderBottom: `1px solid ${v.border}`,
              display: 'flex',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <span
              style={{
                fontSize: 11,
                fontWeight: 600,
                textTransform: 'uppercase',
                letterSpacing: '.06em',
                color: v.textMuted,
              }}
            >
              CSS Variables
            </span>
            <span style={{ fontSize: 11, color: v.textSubtle }}>— paste into your .css file</span>
          </div>
          <pre
            style={{
              margin: 0,
              padding: '14px 16px',
              fontFamily: 'monospace',
              fontSize: 12,
              color: v.accent,
              background: v.bgInput,
              overflowX: 'auto',
              lineHeight: 1.8,
            }}
          >
            {cssVars}
          </pre>
        </div>
      </div>
    </div>
  );
};

// ─────────────────────────────────────────────────────────────
// Main page
// ─────────────────────────────────────────────────────────────
const ThemePreview = () => {
  const navigate = useNavigate();
  const [selected, setSelected] = useState(null);
  const [copied, setCopied] = useState(false);

  const shell = {
    minHeight: '100vh',
    background: '#0d1117',
    color: '#c9d1d9',
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Inter', system-ui, sans-serif",
  };

  const handleCopy = (theme) => {
    const { v } = theme;
    const text = Object.entries(v)
      .map(([k, val]) => `  --${k.replace(/([A-Z])/g, '-$1').toLowerCase()}: ${val};`)
      .join('\n');
    navigator.clipboard.writeText(`.your-app {\n${text}\n}`).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div style={shell}>
      {/* Page header */}
      <div
        style={{
          background: '#161b22',
          borderBottom: '1px solid #30363d',
          padding: '14px 28px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          position: 'sticky',
          top: 0,
          zIndex: 10,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button
            onClick={() => navigate(-1)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              fontSize: 13,
              color: '#8b949e',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              padding: '4px 8px',
              borderRadius: 4,
            }}
          >
            <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
            Back
          </button>
          <div style={{ width: 1, height: 18, background: '#30363d' }} />
          <span style={{ fontSize: 16, fontWeight: 700, color: '#c9d1d9' }}>🎨 Theme Gallery</span>
          <span style={{ fontSize: 12, color: '#8b949e' }}>— {THEMES.length} themes available</span>
        </div>
        {selected && (
          <span style={{ fontSize: 12, color: '#8b949e' }}>
            Viewing:{' '}
            <span style={{ color: '#58a6ff', fontWeight: 600 }}>
              {THEMES.find((t) => t.id === selected)?.name}
            </span>
          </span>
        )}
      </div>

      <div style={{ maxWidth: 1280, margin: '0 auto', padding: '28px 24px' }}>
        {/* Instructions */}
        <div
          style={{
            background: 'rgba(88,166,255,.08)',
            border: '1px solid rgba(88,166,255,.25)',
            borderRadius: 6,
            padding: '12px 16px',
            marginBottom: 24,
            fontSize: 12,
            color: '#8b949e',
            lineHeight: 1.7,
          }}
        >
          <strong style={{ color: '#c9d1d9' }}>How to use: </strong>
          Click any card to expand a full live preview with stat cards, badges, SQL editor mock-up,
          results table, and copy-ready CSS variables. Tell me the theme name and I'll apply it to
          any page.
        </div>

        {/* Theme grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
          {THEMES.map((theme) => {
            const isSelected = selected === theme.id;
            return (
              <div
                key={theme.id}
                onClick={() => setSelected(isSelected ? null : theme.id)}
                style={{
                  background: theme.v.bgPanel,
                  border: `2px solid ${isSelected ? theme.v.accent : theme.v.border}`,
                  borderRadius: 8,
                  padding: 16,
                  cursor: 'pointer',
                  transition: 'all .15s',
                  boxShadow: isSelected ? `0 0 0 3px ${theme.v.accent}33` : 'none',
                }}
              >
                {/* Card top row */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    justifyContent: 'space-between',
                    marginBottom: 10,
                  }}
                >
                  <div>
                    <div
                      style={{
                        fontSize: 14,
                        fontWeight: 700,
                        color: theme.v.text,
                        marginBottom: 2,
                      }}
                    >
                      {theme.name}
                    </div>
                    <div style={{ fontSize: 11, color: theme.v.textMuted, lineHeight: 1.5 }}>
                      {theme.desc}
                    </div>
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'flex-end',
                      gap: 4,
                      flexShrink: 0,
                      marginLeft: 8,
                    }}
                  >
                    {theme.tag && (
                      <span
                        style={{
                          fontSize: 10,
                          fontWeight: 700,
                          padding: '2px 7px',
                          borderRadius: 20,
                          background: `${theme.tagColor}22`,
                          color: theme.tagColor,
                          border: `1px solid ${theme.tagColor}44`,
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {theme.tag}
                      </span>
                    )}
                    <span
                      style={{ fontSize: 10, color: theme.v.textSubtle, fontFamily: 'monospace' }}
                    >
                      {theme.id}
                    </span>
                  </div>
                </div>

                {/* Swatches */}
                <Swatches v={theme.v} />

                {/* Mini mockup */}
                <MiniMockup v={theme.v} />

                {/* Expand hint */}
                <div
                  style={{
                    marginTop: 10,
                    textAlign: 'center',
                    fontSize: 11,
                    color: isSelected ? theme.v.accent : theme.v.textSubtle,
                  }}
                >
                  {isSelected ? '▲ Click to collapse' : '▼ Click to preview'}
                </div>
              </div>
            );
          })}
        </div>

        {/* Full preview panel — shown below grid */}
        {selected &&
          (() => {
            const theme = THEMES.find((t) => t.id === selected);
            return theme ? (
              <FullPreview theme={theme} onCopy={() => handleCopy(theme)} copied={copied} />
            ) : null;
          })()}

        {/* Footer note */}
        <div
          style={{
            marginTop: 32,
            textAlign: 'center',
            fontSize: 12,
            color: '#6e7681',
            paddingBottom: 24,
          }}
        >
          All themes use the same scoped CSS variable pattern. Just say{' '}
          <span style={{ color: '#58a6ff', fontFamily: 'monospace' }}>
            "Apply [theme name] to /database"
          </span>{' '}
          and it's done.
        </div>
      </div>
    </div>
  );
};

export default ThemePreview;
