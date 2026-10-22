// server/config/db.js
// Connects the backend to MongoDB Atlas using Mongoose 6.

const mongoose = require('mongoose');

// Silences the Mongoose 6 deprecation warning
mongoose.set('strictQuery', true);

const connectDB = async () => {
  const uri = process.env.MONGODB_URI;

  if (!uri || uri.indexOf('PLACEHOLDER') !== -1) {
    console.error('MONGODB_URI is missing or still a placeholder. Check server/.env');
    process.exit(1);
  }

  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 10000,
    });

    console.log(
      'MongoDB connected: ' + conn.connection.host + ' / database: ' + conn.connection.name
    );
  } catch (error) {
    console.error('MongoDB connection failed: ' + error.message);
    process.exit(1);
  }
};

module.exports = connectDB;