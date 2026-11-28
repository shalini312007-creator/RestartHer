// server/controllers/skillGapController.js
// Skill-gap reports for the logged-in candidate.

const { skillGapForJob, skillGapSummary } = require('../services/skillGap/skillGapService');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

// GET /api/skill-gap/job/:id  (candidate)
const getJobGap = asyncHandler(async (req, res) => {
  const report = await skillGapForJob(req.user._id, req.params.id);
  if (!report) throw new AppError('Job not found', 404);
  res.json({ success: true, report });
});

// GET /api/skill-gap/summary  (candidate)
const getGapSummary = asyncHandler(async (req, res) => {
  const summary = await skillGapSummary(req.user._id);
  res.json({ success: true, summary });
});

module.exports = { getJobGap, getGapSummary };