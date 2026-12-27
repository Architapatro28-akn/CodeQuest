/**
 * Custom error class carrying an HTTP status code and optional validation details.
 * Thrown inside services/controllers and formatted centrally by errorMiddleware.
 */
export class ApiError extends Error {
  constructor(statusCode, message, details = null) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}
