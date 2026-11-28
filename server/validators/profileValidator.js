// server/validators/profileValidator.js
// Checks candidate profile input before it reaches the database.

const AppError = require('../utils/AppError');

const SKILL_EVIDENCE = ['self_declared', 'work_experience', 'course_or_certificate', 'resume_extracted'];
const SKILL_LEVELS = ['beginner', 'intermediate', 'advanced'];
const WORK_MODES = ['remote', 'hybrid', 'onsite'];
const EMPLOYMENT_TYPES = ['full-time', 'part-time', 'contract', 'internship', 'returnship'];
const BREAK_REASONS = ['caregiving', 'health', 'relocation', 'education', 'other', ''];

const isOptionalText = (value, max) =>
  value === undefined || (typeof value === 'string' && value.trim().length <= max);

const isShortList = (value, maxItems, maxLength) =>
  Array.isArray(value) &&
  value.length <= maxItems &&
  value.every((s) => typeof s === 'string' && s.trim().length > 0 && s.trim().length <= maxLength);

const isValidDate = (value) => value === undefined || value === null || !Number.isNaN(Date.parse(value));

const validateProfile = (req, res, next) => {
  const b = req.body || {};
  const has = (key) => b[key] !== undefined;

  if (!isOptionalText(b.headline, 140)) {
    return next(new AppError('Headline must be at most 140 characters', 400));
  }
  if (!isOptionalText(b.summary, 2000)) {
    return next(new AppError('Summary must be at most 2000 characters', 400));
  }
  if (!isOptionalText(b.phone, 20)) {
    return next(new AppError('Phone must be at most 20 characters', 400));
  }
  if (!isOptionalText(b.currentLocation, 120)) {
    return next(new AppError('Location must be at most 120 characters', 400));
  }
  if (has('totalExperienceYears') && !(Number(b.totalExperienceYears) >= 0 && Number(b.totalExperienceYears) <= 60)) {
    return next(new AppError('Total experience must be between 0 and 60 years', 400));
  }

  if (has('skills')) {
    if (!Array.isArray(b.skills) || b.skills.length > 60) {
      return next(new AppError('Skills must be a list of up to 60 items', 400));
    }
    for (const s of b.skills) {
      if (!s || typeof s.name !== 'string' || s.name.trim().length === 0 || s.name.trim().length > 60) {
        return next(new AppError('Each skill needs a name of up to 60 characters', 400));
      }
      if (s.evidence !== undefined && !SKILL_EVIDENCE.includes(s.evidence)) {
        return next(new AppError('Invalid skill evidence type', 400));
      }
      if (s.level !== undefined && !SKILL_LEVELS.includes(s.level)) {
        return next(new AppError('Invalid skill level', 400));
      }
      if (s.confirmed !== undefined && typeof s.confirmed !== 'boolean') {
        return next(new AppError('Skill confirmed must be true or false', 400));
      }
    }
  }

  if (has('experience')) {
    if (!Array.isArray(b.experience) || b.experience.length > 30) {
      return next(new AppError('Experience must be a list of up to 30 items', 400));
    }
    for (const e of b.experience) {
      if (!e || typeof e.title !== 'string' || e.title.trim().length === 0 || e.title.trim().length > 120) {
        return next(new AppError('Each experience needs a title of up to 120 characters', 400));
      }
      if (!isOptionalText(e.company, 120) || !isOptionalText(e.description, 2000)) {
        return next(new AppError('Experience company or description is too long', 400));
      }
      if (!isValidDate(e.startDate) || !isValidDate(e.endDate)) {
        return next(new AppError('Experience dates must be valid dates', 400));
      }
      if (e.skillsUsed !== undefined && !isShortList(e.skillsUsed, 30, 60)) {
        return next(new AppError('Skills used must be a list of short skills', 400));
      }
    }
  }

  if (has('careerBreak')) {
    const c = b.careerBreak;
    if (typeof c !== 'object' || c === null) {
      return next(new AppError('Career break must be an object', 400));
    }
    if (c.hasBreak !== undefined && typeof c.hasBreak !== 'boolean') {
      return next(new AppError('Career break hasBreak must be true or false', 400));
    }
    if (c.reason !== undefined && !BREAK_REASONS.includes(c.reason)) {
      return next(new AppError('Invalid career break reason', 400));
    }
    if (!isValidDate(c.startDate) || !isValidDate(c.endDate)) {
      return next(new AppError('Career break dates must be valid dates', 400));
    }
    if (!isOptionalText(c.note, 500)) {
      return next(new AppError('Career break note must be at most 500 characters', 400));
    }
  }

  if (has('preferences')) {
    const p = b.preferences;
    if (typeof p !== 'object' || p === null) {
      return next(new AppError('Preferences must be an object', 400));
    }
    if (p.targetRoles !== undefined && !isShortList(p.targetRoles, 10, 80)) {
      return next(new AppError('Target roles must be a list of up to 10 items', 400));
    }
    if (p.preferredLocations !== undefined && !isShortList(p.preferredLocations, 10, 80)) {
      return next(new AppError('Preferred locations must be a list of up to 10 items', 400));
    }
    if (p.workModes !== undefined && !(Array.isArray(p.workModes) && p.workModes.every((m) => WORK_MODES.includes(m)))) {
      return next(new AppError('Invalid work mode in preferences', 400));
    }
    if (
      p.employmentTypes !== undefined &&
      !(Array.isArray(p.employmentTypes) && p.employmentTypes.every((t) => EMPLOYMENT_TYPES.includes(t)))
    ) {
      return next(new AppError('Invalid employment type in preferences', 400));
    }
  }

  if (has('privacy')) {
    const pr = b.privacy;
    if (
      typeof pr !== 'object' ||
      pr === null ||
      (pr.showCareerBreakToEmployers !== undefined && typeof pr.showCareerBreakToEmployers !== 'boolean')
    ) {
      return next(new AppError('Invalid privacy settings', 400));
    }
  }

  next();
};

module.exports = { validateProfile };