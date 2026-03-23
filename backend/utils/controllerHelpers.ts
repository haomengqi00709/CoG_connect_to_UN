/**
 * Shared controller utilities
 * @author Nishitha Thatha Anil
 */
import { Response } from 'express';

const IS_PROD = process.env.NODE_ENV === 'production';

export class AppError extends Error {
  statusCode: number;
  constructor(message: string, statusCode = 500) {
    super(message);
    this.statusCode = statusCode;
    this.name = 'AppError';
  }
}

/** Allowed values for DATE_TRUNC interval parameters. */
const VALID_INTERVALS = new Set([
  'microsecond',
  'millisecond',
  'second',
  'minute',
  'hour',
  'day',
  'week',
  'month',
  'quarter',
  'year',
  'decade',
  'century',
  'millennium',
]);

/**
 * Validate that `interval` is a safe DATE_TRUNC value.
 * Returns the value if valid, throws an AppError(400) otherwise.
 */
export function validateInterval(interval: string): string {
  if (!VALID_INTERVALS.has(interval)) {
    throw new AppError(
      `Invalid interval '${interval}'. Must be one of: day, week, month, quarter, year`,
      400,
    );
  }
  return interval;
}

/**
 * Centralised error responder.
 * Strips error.message from the client response in production.
 */
export function handleError(res: Response, context: string, error: unknown): void {
  console.error(`Error ${context}:`, error);
  const statusCode = error instanceof AppError ? error.statusCode : 500;
  res.status(statusCode).json({
    success: false,
    message: `Error ${context}`,
    error: IS_PROD ? 'Internal server error' : (error as Error).message,
  });
}
