import { validationResult } from 'express-validator';
import { ApiError } from '../utils/ApiError.js';

/**
 * Checks express-validator results and throws a 400 error listing every invalid field.
 */
export function validateMiddleware(req, _res, next) {
  const result = validationResult(req);
  if (result.isEmpty()) {
    return next();
  }

  const details = result.array().map((err) => ({
    field: err.path,
    message: err.msg,
  }));

  return next(new ApiError(400, 'Please fix the validation errors and try again.', details));
}
