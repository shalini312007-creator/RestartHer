// server/models/SavedJob.js
// A job a candidate has bookmarked.

const mongoose = require('mongoose');

const savedJobSchema = new mongoose.Schema(
  {
    candidate: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    job: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      required: true,
    },
  },
  { timestamps: true }
);

// A candidate can save a job only once
savedJobSchema.index({ candidate: 1, job: 1 }, { unique: true });

module.exports = mongoose.model('SavedJob', savedJobSchema);