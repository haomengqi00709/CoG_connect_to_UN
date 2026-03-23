// Express namespace augmentation — adds req.user to all Request objects.
// Import this file anywhere (or include it in tsconfig) to activate.

import { JwtPayload } from './index.js';

declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload;
      id?: string; // injected request ID
    }
  }
}
