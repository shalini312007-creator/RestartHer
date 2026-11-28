// server/validators/applicationValidator.js
// Checks application input before it reaches the database.

const AppError = require('../utils/AppError');

// Statuses an employer may set. "submitted" and "withdrawn" are not employer actions.
const EMPLOYER_STATUSES = ['under_review', 'shortlisted', 'interview', 'offered', 'rejected'];

const validateApply = (req, res, next) => {
  const { jobId, coverNote } = req.body || {};

  if (typeof jobId !== 'string' || !/^[a-f\d]{24}$/i.test(jobId)) {
    return next(new AppError('A valid job id is required', 400));
  }
  if (coverNote !== undefined && (typeof coverNote !== 'string' || coverNote.trim().length > 2000)) {
    return next(new AppError('Cover note must be at most 2000 characters', 400));
  }
  next();
};

const validateStatusUpdate = (req, res, next) => {
  const { status, note, employerNotes } = req.body || {};

  if (!EMPLOYER_STATUSES.includes(status)) {
    return next(new AppError('Status must be one of: ' + EMPLOYER_STATUSES.join(', '), 400));
  }
  if (note !== undefined && (typeof note !== 'string' || note.trim().length > 500)) {
    return next(new AppError('Note must be at most 500 characters', 400));
  }
  if (employerNotes !== undefined && (typeof employerNotes !== 'string' || employerNotes.trim().length > 2000)) {
    return next(new AppError('Employer notes must be at most 2000 characters', 400));
  }
  next();
};

module.exports = { validateApply, validateStatusUpdate };