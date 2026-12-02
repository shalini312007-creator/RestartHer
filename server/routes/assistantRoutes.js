// server/routes/assistantRoutes.js
// Open to guests and logged-in users. Limited to 40 requests per minute per IP.

const express = require('express');
const rateLimit = require('express-rate-limit');
const { getStart, postMessage } = require('../controllers/assistantController');
const optionalAuth = require('../middleware/optionalAuth');
const AppError = require('../utils/AppError');

const router = express.Router();

const limiter = rateLimit({
  windowMs: 60 * 1000,
  max: 40,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many messages. Please wait a moment and try again' },
});

const validateMessage = (req, res, next) => {
  const message = req.body && req.body.message;
  if (typeof message !== 'string' || message.trim().length === 0 || message.trim().length > 300) {
    return next(new AppError('Please type a message of up to 300 characters', 400));
  }
  next();
};

router.use(limiter);
router.use(optionalAuth);

router.get('/start', getStart);
router.post('/message', validateMessage, postMessage);

module.exports = router;