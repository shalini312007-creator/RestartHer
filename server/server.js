// server/server.js
// Entry point: loads settings, connects to the database, starts the server.

require('dotenv').config();

const connectDB = require('./config/db');
const app = require('./app');

const PORT = process.env.PORT || 5000;

// Stop early with a clear message if a required setting is missing
const required = ['MONGODB_URI', 'JWT_SECRET'];
const missing = required.filter((key) => !process.env[key]);
if (missing.length > 0) {
  console.error('Missing settings in server/.env: ' + missing.join(', '));
  process.exit(1);
}

const start = async () => {
  await connectDB();
  app.listen(PORT, () => {
    console.log('Server running on http://localhost:' + PORT);
  });
};

start();