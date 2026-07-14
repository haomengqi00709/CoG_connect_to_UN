/**
 * @author Nishitha Thatha Anil
 */
import express, { Request, Response, NextFunction } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import { randomUUID } from 'crypto';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import http from 'http';
import { parse as parseYaml } from 'yaml';
import 'dotenv/config';
import { prisma } from './config/prisma.js';
import Analytics from './models/analytics.model.js';
import apiRoutes from './routes/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
import healthRoutes from './routes/health.routes.js';

const app: express.Application = express();
const PORT = process.env.PORT || 3000;

// BigInt serialisation — Prisma $queryRaw returns BigInt for COUNT(*) / BIGINT columns.
// Two-layer approach:
//   1. BigInt.prototype.toJSON  — works when BigInt is property of a JS object.
//   2. Express json replacer    — guaranteed to intercept BigInt primitives in Node 25+
//      where V8's JSON serializer throws before calling toJSON on a primitive BigInt.
(BigInt.prototype as unknown as { toJSON: () => string }).toJSON = function () {
  return this.toString();
};
app.set('json replacer', (_key: string, value: unknown) => {
  if (typeof value === 'bigint') return Number(value);
  // Strip floating-point precision noise (e.g. 2860.30000000000004 → 2860.3).
  // toPrecision(12) keeps 12 significant digits — enough for coordinates, ratios,
  // and monetary values — while eliminating binary-fraction artifacts from JS
  // float arithmetic on PostgreSQL NUMERIC/DECIMAL aggregates.
  if (typeof value === 'number' && !Number.isInteger(value)) {
    return parseFloat(value.toPrecision(12));
  }
  return value;
});

// Read api-docs.html once at startup — avoids blocking the event loop on every request
const _apiDocsRaw = fs.readFileSync(path.join(__dirname, 'public', 'api-docs.html'), 'utf8');

// Parse openapi.yaml → JSON once at startup so Scalar never needs to parse YAML
const _openapiJson = JSON.parse(
  JSON.stringify(parseYaml(fs.readFileSync(path.join(__dirname, 'openapi.yaml'), 'utf8'))),
);

// Trust the single proxy layer (Nginx) in front of this server.
// Required for express-rate-limit to correctly read X-Forwarded-For.
app.set('trust proxy', 1);

// Security headers — sets X-Frame-Options, HSTS, X-Content-Type-Options, etc.
// CSP disabled: the API docs UI and Google Identity Services use inline scripts.
app.use(helmet({ contentSecurityPolicy: false }));

// ---------------------------------------------------------------------------
// Middleware
// ---------------------------------------------------------------------------

const allowedOrigins = process.env.ALLOWED_ORIGINS
  ? process.env.ALLOWED_ORIGINS.split(',').map((o) => o.trim())
  : ['http://localhost:3001', 'http://localhost:3004', 'http://localhost:3008'];

app.use(
  cors({
    origin: (origin, cb) => {
      // Allow requests with no origin (curl, Postman, server-to-server)
      if (!origin) return cb(null, true);
      if (allowedOrigins.includes(origin as string)) return cb(null, true);
      cb(new Error(`CORS: origin '${origin}' not allowed`));
    },
    credentials: true,
  }),
);

// Request size limit — prevents large-payload DoS
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

// Attach a unique request ID to every request
app.use((req: Request, res: Response, next: NextFunction) => {
  req.id = (req.headers['x-request-id'] as string) || randomUUID();
  res.setHeader('X-Request-ID', req.id);
  next();
});

// Rate limiting — auth endpoints are the most sensitive
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: process.env.NODE_ENV === 'production' ? 20 : 200,
  standardHeaders: true,
  legacyHeaders: false,
  validate: { xForwardedForHeader: false },
  message: { success: false, message: 'Too many requests, please try again later.' },
});

const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: process.env.NODE_ENV === 'production' ? 2000 : 5000,
  standardHeaders: true,
  legacyHeaders: false,
  validate: { xForwardedForHeader: false },
  message: { success: false, message: 'Too many requests, please try again later.' },
});

// ---------------------------------------------------------------------------
// Route introspection — walks the Express router stack to list all endpoints.
// Called at request time so new routes are always reflected immediately.
// ---------------------------------------------------------------------------
interface RouteEntry {
  methods: string[];
  path: string;
}
interface RouterLayer {
  route?: { methods: Record<string, boolean>; path: string | string[] };
  handle?: { stack: RouterLayer[] };
  regexp: { source: string };
}

function extractRoutes(app: express.Application): RouteEntry[] {
  const routes: RouteEntry[] = [];

  function walk(stack: RouterLayer[], prefix: string): void {
    stack.forEach((layer) => {
      if (layer.route) {
        const methods = Object.keys(layer.route.methods)
          .filter((m) => layer.route!.methods[m])
          .map((m) => m.toUpperCase());
        const paths = Array.isArray(layer.route.path) ? layer.route.path : [layer.route.path || ''];
        paths.forEach((p) => routes.push({ methods, path: prefix + p }));
      } else if (layer.handle && layer.handle.stack) {
        const match = layer.regexp.source.match(/^\^\\\/([^\\?]*)/);
        const rawSegment = match ? match[1].replace(/\\\//g, '/') : '';
        const segment = rawSegment ? '/' + rawSegment.replace(/\/$/, '') : '';
        walk(layer.handle.stack, prefix + segment);
      }
    });
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  if ((app as any)._router) walk((app as any)._router.stack, '');
  return routes;
}

// ---------------------------------------------------------------------------
// API Docs UI — served from backend/public/api-docs.html
// Dynamic values are injected via window.__API_CONFIG__.
// ---------------------------------------------------------------------------
app.get(['/', '/api/docs'], (req: Request, res: Response) => {
  // Embed the spec directly in data-configuration so Scalar never makes a
  // fetch request — eliminates all nginx/port/URL routing issues.
  const scalarConfig = JSON.stringify({
    theme: 'purple',
    layout: 'sidebar',
    defaultHttpClient: { targetKey: 'javascript', clientKey: 'fetch' },
    searchHotKey: 'k',
    spec: { content: _openapiJson },
  });

  const html = _apiDocsRaw
    .replace(/data-url="[^"]*"\s*/g, '')
    .replace(
      /data-configuration='[\s\S]*?'/g,
      `data-configuration='${scalarConfig.replace(/'/g, '&#39;')}'`,
    );

  res.setHeader('Content-Type', 'text/html');
  res.send(html);
});

// ---------------------------------------------------------------------------
// OpenAPI spec — available at both paths:
//   /api/openapi.yaml  ← used by Scalar (goes through nginx /api proxy in production)
//   /openapi.yaml      ← kept for CLI tools (spectral lint, prism mock)
// ---------------------------------------------------------------------------
app.get(['/api/openapi.yaml', '/openapi.yaml'], (req: Request, res: Response) => {
  res.setHeader('Content-Type', 'text/yaml');
  res.sendFile(path.join(__dirname, 'openapi.yaml'));
});

// Scalar-friendly JSON version — avoids YAML anchor/parser issues in CDN builds
app.get(['/api/openapi.json', '/openapi.json'], (req: Request, res: Response) => {
  res.json(_openapiJson);
});

// ---------------------------------------------------------------------------
// Live route list — returns all currently registered routes as JSON.
// The docs UI fetches this on load so new endpoints appear automatically.
// ---------------------------------------------------------------------------
app.get('/api/routes', (req: Request, res: Response) => {
  res.json({ routes: extractRoutes(app) });
});

// ---------------------------------------------------------------------------
// Health checks
// ---------------------------------------------------------------------------
app.use('/health', healthRoutes);

// ---------------------------------------------------------------------------
// Mount API routes — auth gets strict rate limiting, everything else gets general limiting
// ---------------------------------------------------------------------------
app.use('/api/auth', authLimiter);
app.use('/api', generalLimiter, apiRoutes);

// ---------------------------------------------------------------------------
// Error handlers
// ---------------------------------------------------------------------------
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    error: 'Something went wrong!',
    message:
      process.env.NODE_ENV === 'development' ? (err as Error).message : 'Internal server error',
  });
});

app.use((req: Request, res: Response) => {
  res.status(404).json({ success: false, error: 'Not Found', path: req.path });
});

// ---------------------------------------------------------------------------
// Start server
// ---------------------------------------------------------------------------
const startServer = async () => {
  try {
    await prisma.$connect();
    console.log('✅ Connected to database via Prisma');

    // Populate materialized views on startup so the first requests are fast
    try {
      await Analytics.refreshMaterializedViews();
      console.log('✅ Materialized views refreshed');
    } catch (err: unknown) {
      console.warn('⚠️  Materialized view refresh failed:', (err as Error).message);
    }
    // Keep views fresh — refresh every 5 minutes in the background
    setInterval(
      () => {
        Analytics.refreshMaterializedViews().catch((err) =>
          console.warn('⚠️  Scheduled matview refresh failed:', (err as Error).message),
        );
      },
      5 * 60 * 1000,
    );

    app.listen(PORT, async () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
      console.log(`📊 SDG Dashboard API v2.0.0  |  ${new Date().toISOString()}`);
      console.log(`📖 Docs:     http://localhost:${PORT}/`);
      console.log(`💚 Health:   http://localhost:${PORT}/health`);
      console.log(`🗄️  DB:       http://localhost:${PORT}/health/db`);
      console.log(`🔌 API base: http://localhost:${PORT}/api`);

      // Startup self-test — hits /health internally so any middleware crash
      // (rate limiter, trust proxy, etc.) surfaces immediately in logs
      // rather than on the first real user request.
      try {
        await new Promise<void>((resolve, reject) => {
          http
            .get(`http://127.0.0.1:${PORT}/health`, (res) => {
              if (res.statusCode === 200) {
                resolve();
              } else {
                reject(new Error(`Health returned ${res.statusCode}`));
              }
            })
            .on('error', reject);
        });
        console.log('✅ Startup self-test passed');
      } catch (err: unknown) {
        console.error('⚠️  Startup self-test failed:', (err as Error).message);
        console.error('   Server is still running — check /health manually');
      }
    });
  } catch (error: unknown) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('SIGTERM: closing server');
  await prisma.$disconnect();
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('SIGINT: closing server');
  await prisma.$disconnect();
  process.exit(0);
});

startServer();

export default app;
