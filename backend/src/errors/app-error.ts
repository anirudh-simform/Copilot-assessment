/**
 * AppError
 * Custom application error class that carries an HTTP status code.
 * Thrown throughout the service/controller layers and caught by
 * the global error handling middleware.
 */
export class AppError extends Error {
  public readonly statusCode: number;

  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
    this.name = "AppError";

    // Maintain proper prototype chain for instanceof checks
    Object.setPrototypeOf(this, AppError.prototype);
  }
}
