/**
 * Wraps an async Express handler so any rejected Promise is passed to next(err)
 * instead of causing an unhandled rejection or hanging request.
 */
export const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};
