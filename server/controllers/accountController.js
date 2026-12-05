// server/controllers/accountController.js
// A logged-in person deletes their own account and its data. Needs their password.

const User = require('../models/User');
const CandidateProfile = require('../models/CandidateProfile');
const Job = require('../models/Job');
const Application = require('../models/Application');
const SavedJob = require('../models/SavedJob');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

// DELETE /api/account  (any logged-in user except admin)
const deleteAccount = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('+password');
  if (!user) throw new AppError('Account not found', 404);

  if (user.role === 'admin') {
    throw new AppError('Administrator accounts cannot be deleted here', 403);
  }
  if (!(await user.matchPassword(req.body.password))) {
    throw new AppError('That password is not correct', 401);
  }

  // Children are deleted first, the account last, so a failed attempt can simply be retried
  if (user.role === 'candidate') {
    await Application.deleteMany({ candidate: user._id });
    await SavedJob.deleteMany({ candidate: user._id });
    await CandidateProfile.deleteMany({ user: user._id });
  } else if (user.role === 'employer') {
    const jobs = await Job.find({ employer: user._id }).select('_id').lean();
    const jobIds = jobs.map((j) => j._id);
    await Application.deleteMany({ job: { $in: jobIds } });
    await Application.deleteMany({ employer: user._id });
    await SavedJob.deleteMany({ job: { $in: jobIds } });
    await Job.deleteMany({ employer: user._id });
  }

  await User.deleteOne({ _id: user._id });

  res.json({ success: true, message: 'Your account and its data have been deleted' });
});

module.exports = { deleteAccount };