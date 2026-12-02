// server/middleware/optionalAuth.js
// Reads the login token if there is one. Visitors without a token continue as guests.

const jwt = require('jsonwebtoken');
const User = require('../models/User');

const optionalAuth = async (req, res, next) => {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return next();

  try {
    const decoded = jwt.verify(header.split(' ')[1], process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);
    if (user && user.isActive) req.user = user;
  } catch (e) {
    // An invalid or expired token is treated as a guest
  }
  next();
};

module.exports = optionalAuth;