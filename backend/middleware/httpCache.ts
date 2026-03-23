/**
 * HTTP Cache-Control middleware factory
 * @author Nishitha Thatha Anil
 *
 * httpCache(300, 3600) → public, max-age=300, stale-while-revalidate=3600
 * httpCache(60)        → public, max-age=60
 * httpCache(0)         → no-store  (use for authenticated/private responses)
 */
import { Request, Response, NextFunction } from 'express';

const httpCache =
  (maxAge: number, swr = 0) =>
  (_req: Request, res: Response, next: NextFunction): void => {
    if (maxAge === 0) {
      res.set('Cache-Control', 'no-store');
    } else {
      const directive =
        swr > 0
          ? `public, max-age=${maxAge}, stale-while-revalidate=${swr}`
          : `public, max-age=${maxAge}`;
      res.set('Cache-Control', directive);
    }
    next();
  };

export default httpCache;
