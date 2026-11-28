// server/models/Application.js
// A candidate's application to a job, with status history.

const mongoose = require('mongoose');

const STATUSES = ['submitted', 'under_review', 'shortlisted', 'interview', 'offered', 'rejected', 'withdrawn'];

const statusHistorySchema = new mongoose.Schema(
  {
    status: { type: String, enum: STATUSES, required: true },
    changedAt: { type: Date, default: Date.now },
    changedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    note: { type: String, trim: true, maxlength: 500 },
  },
  { _id: false }
);

const applicationSchema = new mongoose.Schema(
  {
    job: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      required: true,
      index: true,
    },
    candidate: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    employer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    coverNote: { type: String, trim: true, maxlength: 2000 },
    status: { type: String, enum: STATUSES, default: 'submitted', index: true },
    statusHistory: { type: [statusHistorySchema], default: [] },
    // Visible to the employer only, never to the candidate
    employerNotes: { type: String, trim: true, maxlength: 2000 },
  },
  { timestamps: true }
);

// One application per candidate per job
applicationSchema.index({ job: 1, candidate: 1 }, { unique: true });

module.exports = mongoose.model('Application', applicationSchema);
module.exports.STATUSES = STATUSES;