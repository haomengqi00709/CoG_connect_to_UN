/**
 * Zod validation middleware factory.
 *
 * Usage:
 *   router.post('/path', validate(MySchema), handler)
 *
 * On success:
 *   req.body is replaced with the parsed + transformed output.
 *   The handler can safely cast:  const body = req.body as z.infer<typeof MySchema>
 *
 * On failure:
 *   Returns HTTP 400 with a structured errors array:
 *   { success: false, message: 'Validation failed', errors: [{ field, message }] }
 */

import { Request, Response, NextFunction } from 'express';
import { ZodSchema } from 'zod';

export const validate =
  <T>(schema: ZodSchema<T>) =>
  (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: result.error.issues.map((issue) => ({
          field: issue.path.join('.') || 'body',
          message: issue.message,
        })),
      });
      return;
    }

    req.body = result.data;
    next();
  };
