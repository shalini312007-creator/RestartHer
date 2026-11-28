// server/utils/AppError.js
// An error that carries an HTTP status code, e.g. new AppError('Not allowed', 403).

class AppError extends Error {
    constructor(message, statusCode) {
      super(message);
      this.statusCode = statusCode || 500;
      this.isOperational = true;
      Error.captureStackTrace(this, this.constructor);
    }
  }
  
  module.exports = AppError;