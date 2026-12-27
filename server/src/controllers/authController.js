import { loginUser, registerUser } from '../services/authService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const register = asyncHandler(async (req, res) => {
  const { username, email, password, fullName } = req.body;
  const data = await registerUser({ username, email, password, fullName });

  res.status(201).json({
    success: true,
    message: 'Account created successfully! Welcome to CodeQuest.',
    data,
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const data = await loginUser({ email, password });

  res.status(200).json({
    success: true,
    message: 'Logged in successfully.',
    data,
  });
});

export const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    data: { user: req.user },
  });
});
