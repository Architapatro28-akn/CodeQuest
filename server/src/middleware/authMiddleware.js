import { findUserPublicById } from '../models/userModel.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { verifyToken } from '../utils/jwt.js';

/**
 * Protects routes by requiring a valid "Authorization: Bearer <token>" header.
 * Attaches the current public user object (never password_hash) to req.user.
 */
export const requireAuth = asyncHandler(async (req, _res, next) => {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    throw new ApiError(401, 'Authentication required. Please log in.');
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    throw new ApiError(401, 'Authentication token is missing.');
  }

  const decoded = verifyToken(token);
  const user = await findUserPublicById(decoded.sub);
  if (!user) {
    throw new ApiError(401, 'Account no longer exists. Please log in again.');
  }

  req.user = user;
  next();
});

/**
 * Optionally attaches req.user if a valid Bearer token is present.
 * Never rejects unauthenticated or invalid-token requests on public pages.
 */
export async function optionalAuth(req, _res, next) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    req.user = null;
    return next();
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    req.user = null;
    return next();
  }

  try {
    const decoded = verifyToken(token);
    const user = await findUserPublicById(decoded.sub);
    req.user = user || null;
  } catch {
    req.user = null;
  }
  return next();
}

