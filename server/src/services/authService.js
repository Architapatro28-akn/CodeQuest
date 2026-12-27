import bcrypt from 'bcryptjs';
import {
  createUser,
  findUserByEmailOrUsername,
  findUserByEmailWithPassword,
  formatPublicUser,
} from '../models/userModel.js';
import { ApiError } from '../utils/ApiError.js';
import { signToken } from '../utils/jwt.js';

const SALT_ROUNDS = 10;

export async function registerUser({ username, email, password, fullName }) {
  const normalizedEmail = email.trim().toLowerCase();
  const normalizedUsername = username.trim().toLowerCase();

  const existing = await findUserByEmailOrUsername(normalizedEmail, normalizedUsername);
  if (existing) {
    if (existing.email === normalizedEmail) {
      throw new ApiError(409, 'An account with this email already exists.');
    }
    throw new ApiError(409, 'That username is already taken.');
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  const user = await createUser({
    username: normalizedUsername,
    email: normalizedEmail,
    passwordHash,
    fullName: fullName.trim(),
    role: 'student', // Public registration always creates a student account
  });

  const token = signToken({ sub: user.id, role: user.role });
  return { user, token };
}

export async function loginUser({ email, password }) {
  const normalizedEmail = email.trim().toLowerCase();
  const record = await findUserByEmailWithPassword(normalizedEmail);

  if (!record) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  const isPasswordValid = await bcrypt.compare(password, record.password_hash);
  if (!isPasswordValid) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  const user = formatPublicUser(record);
  const token = signToken({ sub: user.id, role: user.role });
  return { user, token };
}
