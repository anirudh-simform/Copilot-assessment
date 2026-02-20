import { Request, Response, NextFunction } from "express";

/**
 * asyncHandler
 * Wraps an async Express route handler so that any rejected promise
 * is automatically forwarded to the next error-handling middleware.
 * Eliminates the need for try/catch blocks in every controller.
 *
 * @param fn - An async Express request handler
 * @returns A wrapped handler that catches errors and calls next(err)
 */
export const asyncHandler = (
  fn: (req: Request, res: Response, next: NextFunction) => Promise<void>,
) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};
