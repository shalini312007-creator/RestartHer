// server/controllers/recommendationController.js
// Ranked job recommendations for the logged-in candidate.

const { rankJobsForCandidate, matchOneJob, METHODS } = require('../services/matching/matchingService');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

// GET /api/recommendations?method=hybrid&limit=20  (candidate)
const getRecommendations = asyncHandler(async (req, res) => {
  const { method, limit } = req.query;

  if (method !== undefined && !METHODS.includes(method)) {
    throw new AppError('Method must be keyword, weighted or hybrid', 400);
  }

  const data = await rankJobsForCandidate(req.user._id, { method, limit });

  res.json({
    success: true,
    note: 'Scores are illustrative match indicators, not validated predictions of hiring success.',
    ...data,
  });
});

// GET /api/recommendations/job/:id?method=hybrid  (candidate)
const getJobMatch = asyncHandler(async (req, res) => {
  const { method } = req.query;

  if (method !== undefined && !METHODS.includes(method)) {
    throw new AppError('Method must be keyword, weighted or hybrid', 400);
  }

  const data = await matchOneJob(req.user._id, req.params.id, method);
  if (!data) throw new AppError('Job not found', 404);

  res.json({ success: true, ...data });
});

module.exports = { getRecommendations, getJobMatch };