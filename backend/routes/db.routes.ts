/**
 * Database Explorer Routes
 * Base path: /api/db
 * Read-only: all queries run inside a transaction that is immediately
 * rolled back, so even a data-modifying CTE cannot persist changes.
 * @author Nishitha Thatha Anil
 */
import express, { Request, Response, NextFunction, Router } from 'express';
const router: Router = express.Router();
import { query, getClient } from '../config/database.js';
import authenticate from '../middleware/authenticate.js';

// GET /api/db/stats is public — table count and DB size are non-sensitive metadata
// used by the dev-tools status widget (no JWT required).
// All other /api/db routes require a valid JWT.

// ---------------------------------------------------------------------------
// GET /api/db/stats  (public)
// Overall database statistics: table sizes, index counts, view list
// ---------------------------------------------------------------------------
router.get('/stats', async (req: Request, res: Response) => {
  try {
    const [dbSizeRes, tableCountRes, viewsRes, indexCountRes] = await Promise.all([
      query(`SELECT pg_size_pretty(pg_database_size(current_database())) AS db_size,
                    current_database() AS db_name`),
      query(`SELECT COUNT(*) AS table_count
             FROM information_schema.tables
             WHERE table_schema = 'public' AND table_type = 'BASE TABLE'`),
      query(`SELECT table_name AS view_name
             FROM information_schema.views
             WHERE table_schema = 'public'
             ORDER BY table_name`),
      query(`SELECT COUNT(*) AS index_count
             FROM pg_indexes
             WHERE schemaname = 'public'`),
    ]);

    res.json({
      success: true,
      data: {
        db_name: dbSizeRes.rows[0].db_name,
        db_size: dbSizeRes.rows[0].db_size,
        table_count: parseInt(tableCountRes.rows[0].table_count),
        index_count: parseInt(indexCountRes.rows[0].index_count),
        views: viewsRes.rows.map((r) => r.view_name),
      },
    });
  } catch (err: unknown) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
});

// ---------------------------------------------------------------------------
// All routes below require a valid JWT
// ---------------------------------------------------------------------------
router.use(authenticate);

/**
 * Execute sql inside a transaction that is always rolled back.
 * This guarantees read-only semantics even for data-modifying CTEs.
 */
async function runReadOnly(sql: string) {
  const client = await getClient();
  try {
    await client.query('BEGIN');
    const result = await client.query(sql);
    return result;
  } finally {
    await client.query('ROLLBACK');
    client.release();
  }
}

// ---------------------------------------------------------------------------
// GET /api/db/tables
// List all tables with row counts and disk size
// ---------------------------------------------------------------------------
router.get('/tables', async (req: Request, res: Response) => {
  try {
    const result = await query(`
      SELECT
        t.table_name,
        obj_description(c.oid, 'pg_class') AS description,
        pg_size_pretty(pg_total_relation_size(c.oid)) AS total_size,
        pg_total_relation_size(c.oid) AS size_bytes,
        (SELECT COUNT(*) FROM information_schema.columns col
         WHERE col.table_schema = 'public' AND col.table_name = t.table_name) AS column_count,
        s.n_live_tup AS row_estimate
      FROM information_schema.tables t
      JOIN pg_class c ON c.relname = t.table_name
      LEFT JOIN pg_stat_user_tables s ON s.relname = t.table_name
      WHERE t.table_schema = 'public'
        AND t.table_type = 'BASE TABLE'
      ORDER BY s.n_live_tup DESC NULLS LAST, t.table_name
    `);

    res.json({ success: true, data: result.rows });
  } catch (err: unknown) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
});

// ---------------------------------------------------------------------------
// GET /api/db/tables/:name
// Column metadata + paginated row preview for a single table
// ---------------------------------------------------------------------------
router.get('/tables/:name', async (req: Request, res: Response) => {
  const { name } = req.params as Record<string, string>;
  const page = Math.max(1, parseInt(String(req.query.page ?? '0'), 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(String(req.query.limit ?? '0'), 10) || 25));
  const offset = (page - 1) * limit;

  // Validate table name: only alphanumeric + underscores to prevent injection
  if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(name)) {
    return res.status(400).json({ success: false, error: 'Invalid table name' });
  }

  // Case-insensitive lookup — new Prisma schema uses PascalCase table names
  // (e.g. "User", "Post") while the UI may send lowercase. Fetch the canonical
  // name from the catalog so subsequent queries use the correct case.
  const existsRes = await query(
    `SELECT table_name FROM information_schema.tables
     WHERE table_schema = 'public' AND table_type = 'BASE TABLE'
       AND lower(table_name) = lower($1)`,
    [name],
  );
  if (!existsRes.rows.length) {
    return res.status(404).json({ success: false, error: 'Table not found' });
  }
  const canonicalName: string = existsRes.rows[0].table_name; // exact case as stored in PG

  try {
    const [colRes, rowRes, countRes] = await Promise.all([
      // Column metadata
      query(
        `
        SELECT
          c.column_name,
          c.data_type,
          c.character_maximum_length,
          c.is_nullable,
          c.column_default,
          CASE WHEN pk.column_name IS NOT NULL THEN true ELSE false END AS is_primary_key
        FROM information_schema.columns c
        LEFT JOIN (
          SELECT ku.column_name
          FROM information_schema.table_constraints tc
          JOIN information_schema.key_column_usage ku
            ON tc.constraint_name = ku.constraint_name
           AND tc.table_schema = ku.table_schema
          WHERE tc.constraint_type = 'PRIMARY KEY'
            AND tc.table_schema = 'public'
            AND tc.table_name = $1
        ) pk ON pk.column_name = c.column_name
        WHERE c.table_schema = 'public' AND c.table_name = $1
        ORDER BY c.ordinal_position
      `,
        [canonicalName],
      ),
      // Row data — use canonicalName (correct case) so PG finds the quoted table
      query(`SELECT * FROM "${canonicalName}" LIMIT $1 OFFSET $2`, [limit, offset]),
      // Total count
      query(`SELECT COUNT(*) AS total FROM "${canonicalName}"`),
    ]);

    res.json({
      success: true,
      data: {
        table_name: canonicalName,
        columns: colRes.rows,
        rows: rowRes.rows,
        pagination: {
          page,
          limit,
          total: parseInt(countRes.rows[0].total),
          total_pages: Math.ceil(parseInt(countRes.rows[0].total) / limit),
        },
      },
    });
  } catch (err: unknown) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
});

// ---------------------------------------------------------------------------
// POST /api/db/query
// Execute a read-only SQL query
// ---------------------------------------------------------------------------
router.post('/query', async (req: Request, res: Response) => {
  const { sql } = req.body;

  if (!sql || typeof sql !== 'string' || !sql.trim()) {
    return res.status(400).json({ success: false, error: 'SQL query is required' });
  }

  if (sql.trim().length > 10000) {
    return res
      .status(400)
      .json({ success: false, error: 'Query too long (max 10,000 characters)' });
  }

  const start = Date.now();
  try {
    const result = await runReadOnly(sql);
    const duration = Date.now() - start;

    res.json({
      success: true,
      data: {
        rows: result.rows,
        row_count: result.rowCount,
        columns: result.fields ? result.fields.map((f: { name: string }) => f.name) : [],
        duration_ms: duration,
      },
    });
  } catch (err: unknown) {
    res.status(400).json({ success: false, error: (err as Error).message });
  }
});

// ---------------------------------------------------------------------------
// GET /api/db/query-stats
// pg_stat_statements: slowest and most-called queries
// Returns { enabled: false } if extension is not installed
// ---------------------------------------------------------------------------
router.get('/query-stats', async (req: Request, res: Response) => {
  try {
    // Check extension is present before querying it
    const extCheck = await query(
      `SELECT EXISTS(SELECT 1 FROM pg_extension WHERE extname = 'pg_stat_statements') AS enabled`,
    );
    if (!extCheck.rows[0].enabled) {
      return res.json({ success: true, data: { enabled: false } });
    }

    const [slowest, mostCalled, totalTime] = await Promise.all([
      // Top 15 slowest queries by mean execution time
      query(`
        SELECT
          LEFT(query, 120)                           AS query_preview,
          calls,
          ROUND(mean_exec_time::numeric, 2)          AS mean_ms,
          ROUND(total_exec_time::numeric, 2)         AS total_ms,
          ROUND(min_exec_time::numeric, 2)           AS min_ms,
          ROUND(max_exec_time::numeric, 2)           AS max_ms,
          rows
        FROM pg_stat_statements
        WHERE query NOT LIKE '%pg_stat_statements%'
          AND query NOT LIKE '%pg_extension%'
          AND calls > 0
        ORDER BY mean_exec_time DESC
        LIMIT 15
      `),
      // Top 15 most frequently called
      query(`
        SELECT
          LEFT(query, 120)                           AS query_preview,
          calls,
          ROUND(mean_exec_time::numeric, 2)          AS mean_ms,
          ROUND(total_exec_time::numeric, 2)         AS total_ms,
          rows
        FROM pg_stat_statements
        WHERE query NOT LIKE '%pg_stat_statements%'
          AND query NOT LIKE '%pg_extension%'
          AND calls > 0
        ORDER BY calls DESC
        LIMIT 15
      `),
      // Top 15 by cumulative total time (biggest overall cost)
      query(`
        SELECT
          LEFT(query, 120)                           AS query_preview,
          calls,
          ROUND(total_exec_time::numeric, 2)         AS total_ms,
          ROUND(mean_exec_time::numeric, 2)          AS mean_ms,
          rows
        FROM pg_stat_statements
        WHERE query NOT LIKE '%pg_stat_statements%'
          AND query NOT LIKE '%pg_extension%'
          AND calls > 0
        ORDER BY total_exec_time DESC
        LIMIT 15
      `),
    ]);

    res.json({
      success: true,
      data: {
        enabled: true,
        slowest: slowest.rows,
        most_called: mostCalled.rows,
        total_time: totalTime.rows,
      },
    });
  } catch (err: unknown) {
    res.status(500).json({ success: false, error: (err as Error).message });
  }
});

export default router;
