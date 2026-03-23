// Load tester utility functions — ported from toolbench abUtils.ts
// @author Nishitha Thatha Anil

// ─── Magnitude Presets ────────────────────────────────────────────────────────

export const MAGNITUDE_PRESETS = {
  smoke: {
    name: 'Smoke',
    description: '10 requests, 1 concurrent — quick sanity check',
    numRequests: 10,
    concurrency: 1,
    color: '#58a6ff',
    reqsPerSec: '~10',
  },
  low: {
    name: 'Low',
    description: '100 requests, 10 concurrent — baseline metrics',
    numRequests: 100,
    concurrency: 10,
    color: '#3fb950',
    reqsPerSec: '~100',
  },
  medium: {
    name: 'Medium',
    description: '1,000 requests, 50 concurrent — performance validation',
    numRequests: 1000,
    concurrency: 50,
    color: '#d29922',
    reqsPerSec: '~500',
  },
  high: {
    name: 'High',
    description: '5,000 requests, 100 concurrent — load test',
    numRequests: 5000,
    concurrency: 100,
    color: '#f0883e',
    reqsPerSec: '~1k',
  },
  stress: {
    name: 'Stress',
    description: '10,000 requests, 200 concurrent — stress test',
    numRequests: 10000,
    concurrency: 200,
    color: '#f85149',
    reqsPerSec: '~2k',
  },
  extreme: {
    name: 'Extreme',
    description: '50,000 requests, 500 concurrent — extreme load',
    numRequests: 50000,
    concurrency: 500,
    color: '#bc8cff',
    reqsPerSec: '~5k+',
  },
};

// ─── Dropdown Options ─────────────────────────────────────────────────────────

export const REQUEST_COUNT_OPTIONS = [
  1, 5, 10, 25, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000, 50000, 100000,
];

export const CONCURRENCY_OPTIONS = [
  1, 2, 5, 10, 20, 25, 50, 75, 100, 150, 200, 300, 500, 750, 1000,
];

export const TIME_LIMIT_OPTIONS = [
  { value: 0, label: 'Disabled' },
  { value: 5, label: '5 seconds' },
  { value: 10, label: '10 seconds' },
  { value: 15, label: '15 seconds' },
  { value: 30, label: '30 seconds' },
  { value: 60, label: '1 minute' },
  { value: 120, label: '2 minutes' },
  { value: 300, label: '5 minutes' },
];

export const HTTP_METHODS = ['GET', 'POST', 'PUT', 'DELETE', 'HEAD', 'PATCH', 'OPTIONS'];

export const VERBOSITY_OPTIONS = [
  { value: 0, label: '0 — Silent' },
  { value: 1, label: '1 — Default' },
  { value: 2, label: '2 — Detailed (response headers)' },
  { value: 3, label: '3 — Debug (headers + body excerpt)' },
  { value: 4, label: '4 — Trace (full body)' },
];

export const CONTENT_TYPE_OPTIONS = [
  'application/json',
  'application/x-www-form-urlencoded',
  'text/plain',
  'text/xml',
  'application/xml',
  'application/octet-stream',
];

// ─── Default Config ───────────────────────────────────────────────────────────

export const DEFAULT_CONFIG = {
  url: 'http://localhost:3000/health',
  numRequests: 100,
  concurrency: 10,
  timeLimit: 0,
  method: 'GET',
  keepAlive: false,
  verbosity: 1,
  authType: 'none',
  authToken: '',
  customHeaders: [],
  postContentType: 'application/json',
  postBody: '',
  preset: 'low',
  quietMode: false,
};

// ─── Command Builder ──────────────────────────────────────────────────────────

export function buildABArgs(config) {
  const args = [];

  if (config.numRequests > 0) {
    args.push('-n', String(config.numRequests));
  }

  const conc = Math.min(config.concurrency, config.numRequests || config.concurrency);
  if (conc > 0) {
    args.push('-c', String(conc));
  }

  if (config.timeLimit > 0) {
    args.push('-t', String(config.timeLimit));
  }

  if (config.keepAlive) {
    args.push('-k');
  }

  args.push('-m', config.method);

  if (config.verbosity !== 1) {
    args.push('-v', String(config.verbosity));
  }

  if (config.quietMode) {
    args.push('-q');
  }

  switch (config.authType) {
    case 'bearer':
      if (config.authToken) {
        args.push('-H', `Authorization: Bearer ${config.authToken}`);
      }
      break;
    default:
      break;
  }

  config.customHeaders
    .filter((h) => h.key.trim() && h.value.trim())
    .forEach((h) => {
      args.push('-H', `${h.key.trim()}: ${h.value.trim()}`);
    });

  if (['POST', 'PUT', 'PATCH'].includes(config.method) && config.postBody) {
    args.push('-p', '/tmp/ab_post_body.txt');
    args.push('-T', config.postContentType || 'application/json');
  }

  args.push(config.url);

  const quotedArgs = args.map((a) => {
    if (a.includes(' ') || a.includes('&') || a.includes('"') || a.includes(';')) {
      return `"${a.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;
    }
    return a;
  });
  const command = `ab ${quotedArgs.join(' ')}`;

  return { args, command };
}

// ─── Output Parser ────────────────────────────────────────────────────────────

function extract(output, pattern) {
  const m = output.match(pattern);
  return m ? m[1].trim() : '—';
}

function extractConnTimes(output, label) {
  const pattern = new RegExp(`${label}:\\s+(\\d+)\\s+(\\d+)\\s+\\S+\\s+(\\d+)\\s+(\\d+)`);
  const m = output.match(pattern);
  return m ? { min: m[1], mean: m[2], max: m[4] } : { min: '—', mean: '—', max: '—' };
}

export function parseABOutput(output) {
  const tprLines = [...output.matchAll(/Time per request:\s+([\d.]+)\s+\[ms\]/g)];
  const timePerRequest = tprLines[0]?.[1] ?? '—';
  const timePerRequestConcurrent = tprLines[1]?.[1] ?? '—';

  const percentiles = [];
  const pctRegex = /^\s+(\d+)%\s+(\d+)/gm;
  let pctMatch;
  while ((pctMatch = pctRegex.exec(output)) !== null) {
    percentiles.push({ pct: pctMatch[1], ms: pctMatch[2] });
  }

  return {
    serverSoftware: extract(output, /Server Software:\s+(\S+)/),
    serverHostname: extract(output, /Server Hostname:\s+(\S+)/),
    serverPort: extract(output, /Server Port:\s+(\d+)/),
    documentPath: extract(output, /Document Path:\s+(\S+)/),
    documentLength: extract(output, /Document Length:\s+(.+)/),
    concurrencyLevel: extract(output, /Concurrency Level:\s+(\d+)/),
    timeTaken: extract(output, /Time taken for tests:\s+(.+)/),
    completeRequests: extract(output, /Complete requests:\s+(\d+)/),
    failedRequests: extract(output, /Failed requests:\s+(\d+)/),
    non2xxResponses: extract(output, /Non-2xx responses:\s+(\d+)/),
    totalTransferred: extract(output, /Total transferred:\s+(\d+)/),
    requestsPerSecond: extract(output, /Requests per second:\s+([\d.]+)/),
    timePerRequest,
    timePerRequestConcurrent,
    transferRate: extract(output, /Transfer rate:\s+([\d.]+)/),
    connect: extractConnTimes(output, 'Connect'),
    processing: extractConnTimes(output, 'Processing'),
    waiting: extractConnTimes(output, 'Waiting'),
    total: extractConnTimes(output, 'Total'),
    percentiles,
  };
}

// ─── Mock Output (fallback when backend unavailable) ─────────────────────────

export function generateMockOutput(config) {
  let hostname = 'localhost';
  let port = '8080';
  let urlPath = '/';

  try {
    const u = new URL(config.url);
    hostname = u.hostname;
    port = u.port || (u.protocol === 'https:' ? '443' : '80');
    urlPath = u.pathname || '/';
  } catch {
    // keep defaults
  }

  const n = config.numRequests;
  const c = config.concurrency;
  const baseMs = 18 + Math.random() * 15;
  const jitter = 5 + Math.random() * 8;
  const timeSec = (n / c) * (baseMs / 1000);
  const rps = (n / timeSec).toFixed(2);
  const tpr = (((timeSec * 1000) / n) * c).toFixed(3);
  const tprConc = baseMs.toFixed(3);
  const transfer = (parseFloat(rps) * 4.2).toFixed(2);
  const failed = Math.floor(n * 0.001);
  const pct50 = Math.round(baseMs);
  const pct90 = Math.round(baseMs + jitter);
  const pct99 = Math.round(baseMs + jitter * 2);
  const pct100 = Math.round(baseMs + jitter * 2.5);

  return `This is ApacheBench, Version 2.3 <$Revision: 1879490 $>
Copyright 1996 Adam Twiss, Zeus Technology Ltd, http://www.zeustech.net/
Licensed to The Apache Software Foundation, http://www.apache.org/

Benchmarking ${hostname} (be patient)
Finished ${n} requests


Server Software:        nginx/1.24.0
Server Hostname:        ${hostname}
Server Port:            ${port}

Document Path:          ${urlPath}
Document Length:        4096 bytes

Concurrency Level:      ${c}
Time taken for tests:   ${timeSec.toFixed(3)} seconds
Complete requests:      ${n}
Failed requests:        ${failed}
Non-2xx responses:      0
Total transferred:      ${n * 4200} bytes
HTML transferred:       ${n * 4096} bytes
Requests per second:    ${rps} [#/sec] (mean)
Time per request:       ${tpr} [ms] (mean)
Time per request:       ${tprConc} [ms] (mean, across all concurrent requests)
Transfer rate:          ${transfer} [Kbytes/sec] received

Connection Times (ms)
              min  mean[+/-sd] median   max
Connect:        0    1   0.5      1      3
Processing:    ${Math.round(baseMs - 3)}   ${Math.round(baseMs)}   ${jitter.toFixed(1)}     ${Math.round(baseMs)}     ${Math.round(baseMs + jitter)}
Waiting:       ${Math.round(baseMs - 4)}   ${Math.round(baseMs - 1)}   ${jitter.toFixed(1)}     ${Math.round(baseMs - 1)}     ${Math.round(baseMs + jitter - 1)}
Total:         ${Math.round(baseMs - 3)}   ${Math.round(baseMs + 1)}   ${jitter.toFixed(1)}     ${Math.round(baseMs + 1)}     ${pct100}

Percentage of the requests served within a certain time (ms)
  50%     ${pct50}
  66%     ${Math.round((pct50 + pct90) / 2)}
  75%     ${Math.round(pct50 + (pct90 - pct50) * 0.6)}
  80%     ${Math.round(pct50 + (pct90 - pct50) * 0.7)}
  90%     ${pct90}
  95%     ${Math.round(pct90 + (pct99 - pct90) * 0.5)}
  98%     ${pct99}
  99%     ${Math.round(pct99 + 1)}
 100%     ${pct100} (longest request)
`;
}
