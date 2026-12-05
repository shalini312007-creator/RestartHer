// server/routes/accountRoutes.js
// Any logged-in user. At most 10 attempts per 15 minutes from one IP.

const express = require('express');
const rateLimit = require('express-rate-limit');
const { deleteAccount } = require('../controllers/accountController');
const { protect } = require('../middleware/auth');
const AppError = require('../utils/AppError');

const router = express.Router();

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many attempts. Please try again after 15 minutes' },
});

const validatePassword = (req, res, next) => {
  const password = req.body && req.body.password;
  if (typeof password !== 'string' || password.length === 0 || password.length > 200) {
    return next(new AppError('Please enter your password to confirm', 400));
  }
  next();
};

router.delete('/', limiter, protect, validatePassword, deleteAccount);

module.exports = router;