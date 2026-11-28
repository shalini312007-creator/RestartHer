// server/middleware/errorHandler.js
// One central place that turns every error into a safe, consistent JSON reply.

// Runs when no route matches the requested URL
const notFound = (req, res, next) => {
    const error = new Error('Route not found: ' + req.method + ' ' + req.originalUrl);
    error.statusCode = 404;
    next(error);
  };
  
  // Runs whenever an error is passed to next(error) or thrown in a route
  // eslint-disable-next-line no-unused-vars
  const errorHandler = (err, req, res, next) => {
    let statusCode = err.statusCode || 500;
    let message = err.message || 'Something went wrong';
  
    // Mongoose validation error (for example, a required field is missing)
    if (err.name === 'ValidationError') {
      statusCode = 400;
      message = Object.values(err.errors)
        .map((e) => e.message)
        .join(', ');
    }
  
    // Duplicate value on a unique field (for example, an email already used)
    if (err.code === 11000) {
      statusCode = 409;
      const field = Object.keys(err.keyValue || {})[0] || 'value';
      message = 'That ' + field + ' is already registered';
    }
  
    // Invalid MongoDB id in a URL
    if (err.name === 'CastError') {
      statusCode = 400;
      message = 'Invalid ' + err.path;
    }
  
    // Login token problems
    if (err.name === 'JsonWebTokenError') {
      statusCode = 401;
      message = 'Invalid login token';
    }
    if (err.name === 'TokenExpiredError') {
      statusCode = 401;
      message = 'Your login has expired. Please log in again';
    }
  
    // Never leak technical details for unexpected server errors in production
    if (statusCode === 500 && process.env.NODE_ENV === 'production') {
      message = 'Something went wrong on the server';
    }
  
    if (statusCode === 500) {
      console.error(err);
    }
  
    const body = { success: false, message: message };
    if (process.env.NODE_ENV !== 'production' && statusCode === 500) {
      body.stack = err.stack;
    }
  
    res.status(statusCode).json(body);
  };
  
  module.exports = { notFound, errorHandler };