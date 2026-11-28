// server/models/CandidateProfile.js
// One profile per candidate: skills, experience, preferences, optional career break.

const mongoose = require('mongoose');

const skillSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, lowercase: true, maxlength: 60 },
    // How the skill is known: from the candidate, from past work, or from a course
    evidence: {
      type: String,
      enum: ['self_declared', 'work_experience', 'course_or_certificate', 'resume_extracted'],
      default: 'self_declared',
    },
    // Resume-extracted skills stay unconfirmed until the candidate approves them
    confirmed: { type: Boolean, default: true },
    level: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced'],
      default: 'intermediate',
    },
  },
  { _id: false }
);

const experienceSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 120 },
  company: { type: String, trim: true, maxlength: 120 },
  startDate: { type: Date },
  endDate: { type: Date },
  isCurrent: { type: Boolean, default: false },
  description: { type: String, trim: true, maxlength: 2000 },
  skillsUsed: { type: [String], default: [] },
});

const candidateProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    headline: { type: String, trim: true, maxlength: 140 },
    summary: { type: String, trim: true, maxlength: 2000 },
    phone: { type: String, trim: true, maxlength: 20 },
    currentLocation: { type: String, trim: true, maxlength: 120 },
    totalExperienceYears: { type: Number, min: 0, max: 60, default: 0 },

    skills: { type: [skillSchema], default: [] },
    experience: { type: [experienceSchema], default: [] },

    // Voluntary. Never used to reduce a job match score.
    careerBreak: {
      hasBreak: { type: Boolean, default: false },
      reason: {
        type: String,
        enum: ['caregiving', 'health', 'relocation', 'education', 'other', ''],
        default: '',
      },
      startDate: { type: Date },
      endDate: { type: Date },
      note: { type: String, trim: true, maxlength: 500 },
    },

    preferences: {
      targetRoles: { type: [String], default: [] },
      preferredLocations: { type: [String], default: [] },
      workModes: {
        type: [String],
        enum: ['remote', 'hybrid', 'onsite'],
        default: [],
      },
      employmentTypes: {
        type: [String],
        enum: ['full-time', 'part-time', 'contract', 'internship', 'returnship'],
        default: [],
      },
    },

    // Privacy: employers see the profile only for jobs the candidate applied to
    privacy: {
      showCareerBreakToEmployers: { type: Boolean, default: false },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('CandidateProfile', candidateProfileSchema);