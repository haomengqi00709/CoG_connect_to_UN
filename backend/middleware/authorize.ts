/**
 * Role-based Authorization Middleware
 * All guards run after authenticate — req.user is guaranteed to be set.
 * @author Nishitha Thatha Anil
 */
import { Request, Response, NextFunction } from 'express';

/** ADMIN only. */
export const authorizeAdmin = (req: Request, res: Response, next: NextFunction): void => {
  if (req.user?.userType !== 'ADMIN') {
    res.status(403).json({ success: false, message: 'Admin access required' });
    return;
  }
  next();
};

/** EXPERT or ADMIN. */
export const authorizeExpert = (req: Request, res: Response, next: NextFunction): void => {
  const role = req.user?.userType;
  if (role !== 'EXPERT' && role !== 'ADMIN') {
    res.status(403).json({ success: false, message: 'Expert access required' });
    return;
  }
  next();
};

/** ANALYST or ADMIN. */
export const authorizeAnalyst = (req: Request, res: Response, next: NextFunction): void => {
  const role = req.user?.userType;
  if (role !== 'ANALYST' && role !== 'ADMIN') {
    res.status(403).json({ success: false, message: 'Analyst access required' });
    return;
  }
  next();
};

/** MODERATOR, ANALYST, or ADMIN. */
export const authorizeModerator = (req: Request, res: Response, next: NextFunction): void => {
  const role = req.user?.userType;
  if (role !== 'MODERATOR' && role !== 'ANALYST' && role !== 'ADMIN') {
    res.status(403).json({ success: false, message: 'Moderator access required' });
    return;
  }
  next();
};
