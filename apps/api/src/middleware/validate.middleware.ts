import type { NextFunction, Request, Response } from 'express';
import type { ZodSchema } from 'zod';

import { ValidationError } from '@gatekeeper/shared';

/**
 * Validates the specified request property against a Zod schema.
 * Stores the parsed result on req.validated for query/params (since they may be read-only).
 * For body, replaces req.body directly.
 */
export function validate(schema: ZodSchema, source: 'body' | 'query' | 'params' = 'body') {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      const errors = result.error.errors.map((e) => ({
        path: e.path.join('.'),
        message: e.message,
      }));
      next(new ValidationError('Validation failed', errors));
      return;
    }

    if (source === 'body') {
      req.body = result.data;
    } else {
      // Store validated data separately since query/params may be read-only
      if (!('validatedQuery' in req)) {
        Object.defineProperty(req, 'validatedQuery', { value: undefined, writable: true });
      }
      if (!('validatedParams' in req)) {
        Object.defineProperty(req, 'validatedParams', { value: undefined, writable: true });
      }
      if (source === 'query') {
        (req as Record<string, unknown>).validatedQuery = result.data;
      } else {
        (req as Record<string, unknown>).validatedParams = result.data;
      }
    }
    next();
  };
}
