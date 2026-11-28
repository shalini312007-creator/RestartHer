// server/validators/authValidator.js
// Checks registration and login input before it reaches the database.

const AppError = require('../utils/AppError');

const EMAIL_REGEX = /^\S+@\S+\.\S+$/;
const PUBLIC_ROLES = ['candidate', 'employer'];

const validateRegister = (req, res, next) => {
  const { name, email, password, role } = req.body || {};

  if (typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 80) {
    return next(new AppError('Name must be between 2 and 80 characters', 400));
  }
  if (typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
    return next(new AppError('Please enter a valid email address', 400));
  }
  if (typeof password !== 'string' || password.length < 8 || password.length > 72) {
    return next(new AppError('Password must be between 8 and 72 characters', 400));
  }
  if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
    return next(new AppError('Password must contain at least one letter and one number', 400));
  }
  if (role !== undefined && !PUBLIC_ROLES.includes(role)) {
    return next(new AppError('Role must be candidate or employer', 400));
  }

  next();
};

const validateLogin = (req, res, next) => {
  const { email, password } = req.body || {};

  if (typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
    return next(new AppError('Please enter a valid email address', 400));
  }
  if (typeof password !== 'string' || password.length === 0) {
    return next(new AppError('Password is required', 400));
  }

  next();
};

module.exports = { validateRegister, validateLogin };