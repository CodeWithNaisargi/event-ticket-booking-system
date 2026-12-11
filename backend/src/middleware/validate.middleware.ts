import { NextFunction, Request, Response } from 'express';
import { ZodTypeAny } from 'zod';

interface ValidationSchemas {
  body?: ZodTypeAny;
  query?: ZodTypeAny;
  params?: ZodTypeAny;
}

/**
 * Validates request body, query, and params against Zod schemas.
 * Stores parsed query/params on res.locals to remain compatible with Express 5 getters.
 */
export function validate(schemas: ValidationSchemas) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (schemas.body) {
      req.body = schemas.body.parse(req.body);
    }
    if (schemas.query) {
      res.locals.query = schemas.query.parse(req.query);
    }
    if (schemas.params) {
      res.locals.params = schemas.params.parse(req.params);
    }
    next();
  };
}
