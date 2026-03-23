/**
 * Raw pg pool — retained exclusively for db.routes.ts (forced-ROLLBACK sandbox).
 * All other database access goes through config/prisma.ts.
 * @author Nishitha Thatha Anil
 */
import { Pool, PoolClient, QueryResult } from 'pg';

const isProduction = process.env.NODE_ENV === 'production';

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: isProduction ? { rejectUnauthorized: false } : false,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
});

pool.on('error', (err: Error) => {
  console.error('❌ Unexpected error on idle PostgreSQL client', err.message);
});

const SLOW_QUERY_THRESHOLD_MS = parseInt(process.env.SLOW_QUERY_THRESHOLD_MS ?? '500', 10);

export const query = async (text: string, params?: unknown[]): Promise<QueryResult> => {
  const start = Date.now();
  try {
    const res = await pool.query(text, params);
    const duration = Date.now() - start;
    if (duration >= SLOW_QUERY_THRESHOLD_MS) {
      const preview = text.replace(/\s+/g, ' ').trim().slice(0, 120);
      console.warn(`⚠️  SLOW QUERY (${duration}ms) rows=${res.rowCount}: ${preview}`);
    } else if (process.env.LOG_QUERIES === 'true') {
      console.log('Executed query', { text, duration, rows: res.rowCount });
    }
    return res;
  } catch (error) {
    console.error(`Database query error (${Date.now() - start}ms):`, (error as Error).message);
    throw error;
  }
};

export const getClient = async (): Promise<PoolClient> => {
  try {
    return await pool.connect();
  } catch (error) {
    console.error('Error getting database client:', (error as Error).message);
    throw error;
  }
};
