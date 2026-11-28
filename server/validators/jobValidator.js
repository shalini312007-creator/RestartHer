// server/validators/jobValidator.js
// Checks job input from employers before it reaches the database.

const AppError = require('../utils/AppError');

const WORK_MODES = ['remote', 'hybrid', 'onsite'];
const EMPLOYMENT_TYPES = ['full-time', 'part-time', 'contract', 'internship', 'returnship'];
const POLICIES = ['returnship', 'accepts_career_breaks', 'not_stated'];
const STATUSES = ['draft', 'published', 'closed'];

const isText = (value, min, max) =>
  typeof value === 'string' && value.trim().length >= min && value.trim().length <= max;

const isSkillList = (value) =>
  Array.isArray(value) &&
  value.length <= 40 &&
  value.every((s) => typeof s === 'string' && s.trim().length > 0 && s.trim().length <= 60);

const validateJob = (isUpdate) => (req, res, next) => {
  const b = req.body || {};
  const has = (key) => b[key] !== undefined;

  // On create these are required. On update they are checked only if sent.
  const required = ['title', 'companyName', 'description', 'location'];
  if (!isUpdate) {
    for (const key of required) {
      if (!has(key)) return next(new AppError(key + ' is required', 400));
    }
  }

  if (has('title') && !isText(b.title, 3, 120)) {
    return next(new AppError('Title must be between 3 and 120 characters', 400));
  }
  if (has('companyName') && !isText(b.companyName, 1, 120)) {
    return next(new AppError('Company name must be between 1 and 120 characters', 400));
  }
  if (has('description') && !isText(b.description, 30, 8000)) {
    return next(new AppError('Description must be between 30 and 8000 characters', 400));
  }
  if (has('location') && !isText(b.location, 1, 120)) {
    return next(new AppError('Location must be between 1 and 120 characters', 400));
  }
  if (has('requiredSkills') && !isSkillList(b.requiredSkills)) {
    return next(new AppError('Required skills must be a list of up to 40 short skills', 400));
  }
  if (has('preferredSkills') && !isSkillList(b.preferredSkills)) {
    return next(new AppError('Preferred skills must be a list of up to 40 short skills', 400));
  }
  if (has('workMode') && !WORK_MODES.includes(b.workMode)) {
    return next(new AppError('Work mode must be remote, hybrid or onsite', 400));
  }
  if (has('employmentType') && !EMPLOYMENT_TYPES.includes(b.employmentType)) {
    return next(new AppError('Invalid employment type', 400));
  }
  if (has('careerBreakPolicy') && !POLICIES.includes(b.careerBreakPolicy)) {
    return next(new AppError('Invalid career break policy', 400));
  }
  if (has('status') && !STATUSES.includes(b.status)) {
    return next(new AppError('Status must be draft, published or closed', 400));
  }
  if (has('experienceMinYears') && !(Number(b.experienceMinYears) >= 0 && Number(b.experienceMinYears) <= 50)) {
    return next(new AppError('Minimum experience must be between 0 and 50', 400));
  }
  if (has('experienceMaxYears') && !(Number(b.experienceMaxYears) >= 0 && Number(b.experienceMaxYears) <= 50)) {
    return next(new AppError('Maximum experience must be between 0 and 50', 400));
  }
  if (has('applicationDeadline') && Number.isNaN(Date.parse(b.applicationDeadline))) {
    return next(new AppError('Application deadline must be a valid date', 400));
  }
  if (has('applicationUrl')) {
    if (typeof b.applicationUrl !== 'string' || !/^https?:\/\/\S+$/i.test(b.applicationUrl.trim())) {
      return next(new AppError('Application URL must start with http:// or https://', 400));
    }
  }
  if (has('salary')) {
    const s = b.salary;
    if (typeof s !== 'object' || s === null) {
      return next(new AppError('Salary must be an object', 400));
    }
    if (s.min !== undefined && !(Number(s.min) >= 0)) {
      return next(new AppError('Salary minimum must be 0 or more', 400));
    }
    if (s.max !== undefined && !(Number(s.max) >= 0)) {
      return next(new AppError('Salary maximum must be 0 or more', 400));
    }
    if (s.min !== undefined && s.max !== undefined && Number(s.min) > Number(s.max)) {
      return next(new AppError('Salary minimum cannot be more than the maximum', 400));
    }
  }

  next();
};

module.exports = {
  validateCreateJob: validateJob(false),
  validateUpdateJob: validateJob(true),
};