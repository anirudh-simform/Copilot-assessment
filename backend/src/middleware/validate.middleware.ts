import { Request, Response, NextFunction } from "express";
import { z } from "zod";

/**
 * validate
 * A reusable middleware factory that validates a specific part of the
 * incoming request (body, query, or params) against a Zod schema.
 *
 * On success, the parsed (and potentially transformed/defaulted) data
 * replaces the original req[source] so downstream handlers receive
 * clean, typed data.
 *
 * On failure, the ZodError is forwarded to the global error handler
 * via next(err).
 *
 * @param schema - The Zod schema to validate against
 * @param source - Which part of the request to validate: 'body', 'query', or 'params'
 * @returns Express middleware function
 *
 * @example
 * router.post('/', validate(createTaskSchema, 'body'), createTask);
 * router.get('/', validate(taskQuerySchema, 'query'), getAllTasks);
 * router.get('/:id', validate(uuidParamSchema, 'params'), getTaskById);
 */
export const validate = (
  schema: z.ZodType,
  source: "body" | "query" | "params",
) => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req[source]);

    if (!result.success) {
      return next(result.error);
    }

    // Replace the original data with the parsed (clean) version
    (req as unknown as Record<string, unknown>)[source] = result.data;
    next();
  };
};
