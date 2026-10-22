// server/server.js
// Temporary entry point. In a later step we will split this into app.js and server.js.

require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const connectDB = require('./config/db');

const app = express();
const PORT = process.env.PORT || 5000;

// Health-check route: also reports the database connection state
app.get('/api/health', (req, res) => {
  const dbState = mongoose.connection.readyState === 1 ? 'connected' : 'not connected';
  res.json({
    status: 'ok',
    message: 'ReStartHer server is running',
    database: dbState,
  });
});

// Connect to the database first, then start the server
const start = async () => {
  await connectDB();
  app.listen(PORT, () => {
    console.log('Server running on http://localhost:' + PORT);
  });
};

start();