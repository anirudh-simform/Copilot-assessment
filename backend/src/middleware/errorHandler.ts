import { Request, Response, NextFunction } from "express";
import { ZodError } from "zod";
import { AppError } from "../errors/app-error";

/**
 * Global error handling middleware.
 * Catches all errors forwarded via next(err) and returns a consistent JSON response.
 *
 * - ZodError  → 400 with field-level validation messages
 * - AppError  → uses the attached statusCode and message
 * - Unknown   → 500 Internal Server Error
 */
export const errorHandler = (
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void => {
  // Handle Zod validation errors with field-level detail
  if (err instanceof ZodError) {
    const validationErrors = err.issues.map((e) => ({
      field: e.path.join("."),
      message: e.message,
    }));

    res.status(400).json({
      error: {
        message: "Validation failed",
        statusCode: 400,
        details: validationErrors,
      },
    });
    return;
  }

  // Handle known application errors
  if (err instanceof AppError) {
    console.error(`[AppError] ${err.statusCode}: ${err.message}`);

    res.status(err.statusCode).json({
      error: {
        message: err.message,
        statusCode: err.statusCode,
      },
    });
    return;
  }

  // Handle unexpected / unknown errors
  console.error(`[Error] 500: ${err.message}`);

  res.status(500).json({
    error: {
      message: "Internal Server Error",
      statusCode: 500,
    },
  });
};
