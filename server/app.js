// server/app.js
// The final Express app: security middleware, routes and error handling.
// Later features only add one route line here.

const express = require('express');
const mongoose = require('mongoose');
const helmet = require('helmet');
const cors = require('cors');
const mongoSanitize = require('express-mongo-sanitize');

const authRoutes = require('./routes/authRoutes');
const jobRoutes = require('./routes/jobRoutes');
const profileRoutes = require('./routes/profileRoutes');
const recommendationRoutes = require('./routes/recommendationRoutes');
const skillGapRoutes = require('./routes/skillGapRoutes');
const applicationRoutes = require('./routes/applicationRoutes');
const savedJobRoutes = require('./routes/savedJobRoutes');
const assistantRoutes = require('./routes/assistantRoutes');
const accountRoutes = require('./routes/accountRoutes');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();

// Security headers
app.use(helmet());

// Only the React app may call this API
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    credentials: true,
  })
);

// Read JSON bodies (max 1 MB) and block database operator injection
app.use(express.json({ limit: '1mb' }));
app.use(mongoSanitize());

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    message: 'ReStartHer server is running',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'not connected',
  });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/recommendations', recommendationRoutes);
app.use('/api/skill-gap', skillGapRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/saved-jobs', savedJobRoutes);
app.use('/api/assistant', assistantRoutes);
app.use('/api/account', accountRoutes);

// Errors (must stay last)
app.use(notFound);
app.use(errorHandler);

module.exports = app;