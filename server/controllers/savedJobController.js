// server/controllers/savedJobController.js
// Candidates save, list and remove bookmarked jobs.

const SavedJob = require('../models/SavedJob');
const Job = require('../models/Job');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const isValidId = (id) => /^[a-f\d]{24}$/i.test(String(id));

// POST /api/saved-jobs/:jobId  (candidate)
const saveJob = asyncHandler(async (req, res) => {
  if (!isValidId(req.params.jobId)) throw new AppError('Invalid job id', 400);

  const job = await Job.findOne({ _id: req.params.jobId, status: 'published' });
  if (!job) throw new AppError('Job not found', 404);

  const existing = await SavedJob.findOne({ candidate: req.user._id, job: job._id });
  if (existing) throw new AppError('Job is already saved', 409);

  await SavedJob.create({ candidate: req.user._id, job: job._id });
  res.status(201).json({ success: true, message: 'Job saved' });
});

// GET /api/saved-jobs  (candidate)
const getSavedJobs = asyncHandler(async (req, res) => {
  const saved = await SavedJob.find({ candidate: req.user._id })
    .populate({
      path: 'job',
      select: '-employer',
    })
    .sort({ createdAt: -1 });

  // Hide jobs that have since been closed or removed
  const jobs = saved
    .filter((s) => s.job && s.job.status === 'published')
    .map((s) => ({ savedAt: s.createdAt, job: s.job }));

  res.json({ success: true, count: jobs.length, savedJobs: jobs });
});

// DELETE /api/saved-jobs/:jobId  (candidate)
const removeSavedJob = asyncHandler(async (req, res) => {
  if (!isValidId(req.params.jobId)) throw new AppError('Invalid job id', 400);

  const removed = await SavedJob.findOneAndDelete({
    candidate: req.user._id,
    job: req.params.jobId,
  });
  if (!removed) throw new AppError('Saved job not found', 404);

  res.json({ success: true, message: 'Job removed from saved jobs' });
});

module.exports = { saveJob, getSavedJobs, removeSavedJob };