// server/models/Job.js
// Defines how job listings are stored (employer-created or imported).

const mongoose = require('mongoose');

const normalizeSkills = (skills) =>
  Array.from(
    new Set(
      (skills || [])
        .map((s) => String(s).trim().toLowerCase())
        .filter((s) => s.length > 0)
    )
  );

const jobSchema = new mongoose.Schema(
  {
    employer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Job title is required'],
      trim: true,
      minlength: 3,
      maxlength: 120,
    },
    companyName: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
      maxlength: 120,
    },
    description: {
      type: String,
      required: [true, 'Job description is required'],
      trim: true,
      minlength: 30,
      maxlength: 8000,
    },
    requiredSkills: {
      type: [String],
      set: normalizeSkills,
      default: [],
    },
    preferredSkills: {
      type: [String],
      set: normalizeSkills,
      default: [],
    },
    experienceMinYears: { type: Number, min: 0, max: 50, default: 0 },
    experienceMaxYears: { type: Number, min: 0, max: 50 },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
      maxlength: 120,
    },
    workMode: {
      type: String,
      enum: ['remote', 'hybrid', 'onsite'],
      default: 'onsite',
    },
    employmentType: {
      type: String,
      enum: ['full-time', 'part-time', 'contract', 'internship', 'returnship'],
      default: 'full-time',
    },
    // Only what the employer states. Never guessed by the system.
    careerBreakPolicy: {
      type: String,
      enum: ['returnship', 'accepts_career_breaks', 'not_stated'],
      default: 'not_stated',
    },
    salary: {
      disclosed: { type: Boolean, default: false },
      min: { type: Number, min: 0 },
      max: { type: Number, min: 0 },
      currency: { type: String, default: 'INR', trim: true, maxlength: 5 },
    },
    applicationDeadline: { type: Date },
    status: {
      type: String,
      enum: ['draft', 'published', 'closed', 'removed'],
      default: 'draft',
      index: true,
    },

    // Source information (for employer jobs and future imported jobs)
    source: {
      type: String,
      enum: ['employer', 'external'],
      default: 'employer',
    },
    sourceName: { type: String, trim: true },
    externalId: { type: String, trim: true },
    applicationUrl: { type: String, trim: true, maxlength: 500 },
    importedAt: { type: Date },
    lastCheckedAt: { type: Date },
  },
  { timestamps: true }
);

// Text search on title, company and description
jobSchema.index({ title: 'text', companyName: 'text', description: 'text' });

// Prevent importing the same external job twice
jobSchema.index(
  { sourceName: 1, externalId: 1 },
  { unique: true, partialFilterExpression: { externalId: { $type: 'string' } } }
);

module.exports = mongoose.model('Job', jobSchema);