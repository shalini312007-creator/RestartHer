// server/controllers/applicationController.js
// Candidates apply and track. Employers review applications for their own jobs only.

const Application = require('../models/Application');
const Job = require('../models/Job');
const CandidateProfile = require('../models/CandidateProfile');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

// POST /api/applications  (candidate)
const applyToJob = asyncHandler(async (req, res) => {
  const { jobId, coverNote } = req.body;

  const job = await Job.findOne({ _id: jobId, status: 'published' });
  if (!job) throw new AppError('Job not found', 404);

  if (job.source !== 'employer' || !job.employer) {
    throw new AppError(
      'This job is hosted elsewhere. Please apply using its official application link',
      400
    );
  }
  if (job.applicationDeadline && job.applicationDeadline < new Date()) {
    throw new AppError('The application deadline for this job has passed', 400);
  }

  const existing = await Application.findOne({ job: job._id, candidate: req.user._id });
  if (existing) throw new AppError('You have already applied to this job', 409);

  const application = await Application.create({
    job: job._id,
    candidate: req.user._id,
    employer: job.employer,
    coverNote: coverNote ? coverNote.trim() : undefined,
    status: 'submitted',
    statusHistory: [{ status: 'submitted', changedBy: req.user._id }],
  });

  res.status(201).json({ success: true, application: application });
});

// GET /api/applications/mine  (candidate)
const getMyApplications = asyncHandler(async (req, res) => {
  const applications = await Application.find({ candidate: req.user._id })
    .select('-employerNotes -employer')
    .populate('job', 'title companyName location workMode status')
    .sort({ createdAt: -1 });

  res.json({ success: true, count: applications.length, applications });
});

// PUT /api/applications/:id/withdraw  (candidate, own application only)
const withdrawApplication = asyncHandler(async (req, res) => {
  const application = await Application.findOne({ _id: req.params.id, candidate: req.user._id });
  if (!application) throw new AppError('Application not found', 404);

  if (application.status === 'withdrawn') {
    throw new AppError('This application is already withdrawn', 400);
  }

  application.status = 'withdrawn';
  application.statusHistory.push({ status: 'withdrawn', changedBy: req.user._id });
  await application.save();

  res.json({ success: true, message: 'Application withdrawn' });
});

// GET /api/applications/job/:jobId  (employer, own job only)
const getJobApplications = asyncHandler(async (req, res) => {
  const job = await Job.findOne({ _id: req.params.jobId, employer: req.user._id });
  if (!job) throw new AppError('Job not found', 404);

  const applications = await Application.find({ job: job._id })
    .populate('candidate', 'name email')
    .sort({ createdAt: -1 });

  res.json({
    success: true,
    job: { id: job._id, title: job.title },
    count: applications.length,
    applications,
  });
});

// GET /api/applications/:id  (employer, own job's application only)
const getApplication = asyncHandler(async (req, res) => {
  const application = await Application.findOne({ _id: req.params.id, employer: req.user._id })
    .populate('candidate', 'name email')
    .populate('job', 'title companyName');
  if (!application) throw new AppError('Application not found', 404);

  const profile = await CandidateProfile.findOne({ user: application.candidate._id }).lean();

  // Share only what an employer needs. Phone is never shared.
  let candidateProfile = null;
  if (profile) {
    candidateProfile = {
      headline: profile.headline,
      summary: profile.summary,
      currentLocation: profile.currentLocation,
      totalExperienceYears: profile.totalExperienceYears,
      skills: profile.skills,
      experience: profile.experience,
    };
    if (profile.privacy && profile.privacy.showCareerBreakToEmployers) {
      candidateProfile.careerBreak = profile.careerBreak;
    }
  }

  res.json({ success: true, application, candidateProfile });
});

// PUT /api/applications/:id/status  (employer, own job's application only)
const updateStatus = asyncHandler(async (req, res) => {
  const { status, note, employerNotes } = req.body;

  const application = await Application.findOne({ _id: req.params.id, employer: req.user._id });
  if (!application) throw new AppError('Application not found', 404);

  if (application.status === 'withdrawn') {
    throw new AppError('The candidate has withdrawn this application', 400);
  }

  application.status = status;
  application.statusHistory.push({
    status: status,
    changedBy: req.user._id,
    note: note ? note.trim() : undefined,
  });
  if (employerNotes !== undefined) application.employerNotes = employerNotes.trim();
  await application.save();

  res.json({ success: true, application });
});

module.exports = {
  applyToJob,
  getMyApplications,
  withdrawApplication,
  getJobApplications,
  getApplication,
  updateStatus,
};