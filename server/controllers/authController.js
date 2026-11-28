// server/controllers/authController.js
// Handles register, login and "who am I".

const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const signToken = (userId) =>
  jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

const userResponse = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
});

// POST /api/auth/register
const register = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body;

  const existing = await User.findOne({ email: email.trim().toLowerCase() });
  if (existing) {
    throw new AppError('That email is already registered', 409);
  }

  // Only candidate or employer can self-register. Admin is never allowed here.
  const user = await User.create({
    name: name.trim(),
    email: email.trim(),
    password,
    role: role === 'employer' ? 'employer' : 'candidate',
  });

  res.status(201).json({
    success: true,
    token: signToken(user._id),
    user: userResponse(user),
  });
});

// POST /api/auth/login
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password');

  // Same message for wrong email or wrong password, so attackers learn nothing
  if (!user || !(await user.matchPassword(password))) {
    throw new AppError('Invalid email or password', 401);
  }
  if (!user.isActive) {
    throw new AppError('This account has been suspended', 403);
  }

  res.json({
    success: true,
    token: signToken(user._id),
    user: userResponse(user),
  });
});

// GET /api/auth/me  (needs login)
const getMe = asyncHandler(async (req, res) => {
  res.json({ success: true, user: userResponse(req.user) });
});

module.exports = { register, login, getMe };