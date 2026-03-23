/**
 * Prisma client singleton
 * Single instance shared across all models — prevents connection pool exhaustion.
 * @author Nishitha Thatha Anil
 */
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient({
  log:
    process.env.LOG_QUERIES === 'true'
      ? [
          { emit: 'stdout', level: 'query' },
          { emit: 'stdout', level: 'warn' },
        ]
      : [{ emit: 'stdout', level: 'error' }],
});

/**
 * Run a parameterised SQL query and return all rows typed as T[].
 * Mirrors the old db.query() API so models stay readable.
 *
 * @param sql    Parameterised SQL using $1, $2, … placeholders
 * @param params Values for the placeholders
 */
export const query = <T = Record<string, unknown>>(
  sql: string,
  params: unknown[] = [],
): Promise<T[]> => prisma.$queryRawUnsafe(sql, ...params) as Promise<T[]>;

/**
 * Run a non-SELECT statement (DDL, REFRESH MATERIALIZED VIEW, etc.).
 * Returns the number of affected rows.
 */
export const execute = (sql: string, params: unknown[] = []): Promise<number> =>
  prisma.$executeRawUnsafe(sql, ...params);

/**
 * Wrap operations in a single transaction.
 * Any thrown error automatically rolls back.
 */
export const transaction = <T>(
  fn: (
    tx: Omit<
      PrismaClient,
      '$connect' | '$disconnect' | '$on' | '$transaction' | '$use' | '$extends'
    >,
  ) => Promise<T>,
): Promise<T> => prisma.$transaction(fn);

export { prisma };
