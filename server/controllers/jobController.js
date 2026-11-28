// server/controllers/jobController.js
// Job search (public) and job management (employer, own jobs only).

const Job = require('../models/Job');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

// Fields an employer is allowed to set. Anything else in the body is ignored.
const ALLOWED_FIELDS = [
  'title',
  'companyName',
  'description',
  'requiredSkills',
  'preferredSkills',
  'experienceMinYears',
  'experienceMaxYears',
  'location',
  'workMode',
  'employmentType',
  'careerBreakPolicy',
  'salary',
  'applicationDeadline',
  'applicationUrl',
  'status',
];

const pickAllowed = (body) => {
  const data = {};
  ALLOWED_FIELDS.forEach((key) => {
    if (body[key] !== undefined) data[key] = body[key];
  });
  return data;
};

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// GET /api/jobs  (public: published jobs only)
const searchJobs = asyncHandler(async (req, res) => {
  const {
    q,
    location,
    workMode,
    employmentType,
    careerBreakPolicy,
    skill,
    page = 1,
    limit = 10,
  } = req.query;

  const filter = { status: 'published' };

  // Hide jobs whose deadline has passed
  filter.$or = [
    { applicationDeadline: { $exists: false } },
    { applicationDeadline: null },
    { applicationDeadline: { $gte: new Date() } },
  ];

  const andConditions = [];

  if (typeof q === 'string' && q.trim()) {
    const regex = new RegExp(escapeRegex(q.trim().slice(0, 60)), 'i');
    andConditions.push({
      $or: [{ title: regex }, { companyName: regex }, { description: regex }],
    });
  }
  if (typeof location === 'string' && location.trim()) {
    filter.location = new RegExp(escapeRegex(location.trim().slice(0, 60)), 'i');
  }
  if (['remote', 'hybrid', 'onsite'].includes(workMode)) filter.workMode = workMode;
  if (
    ['full-time', 'part-time', 'contract', 'internship', 'returnship'].includes(employmentType)
  ) {
    filter.employmentType = employmentType;
  }
  if (['returnship', 'accepts_career_breaks', 'not_stated'].includes(careerBreakPolicy)) {
    filter.careerBreakPolicy = careerBreakPolicy;
  }
  if (typeof skill === 'string' && skill.trim()) {
    const s = skill.trim().toLowerCase();
    andConditions.push({ $or: [{ requiredSkills: s }, { preferredSkills: s }] });
  }
  if (andConditions.length > 0) filter.$and = andConditions;

  const pageNum = Math.max(parseInt(page, 10) || 1, 1);
  const limitNum = Math.min(Math.max(parseInt(limit, 10) || 10, 1), 50);

  const [jobs, total] = await Promise.all([
    Job.find(filter)
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .select('-employer'),
    Job.countDocuments(filter),
  ]);

  res.json({
    success: true,
    total,
    page: pageNum,
    pages: Math.ceil(total / limitNum),
    jobs,
  });
});

// GET /api/jobs/:id  (public: published jobs only)
const getJob = asyncHandler(async (req, res) => {
  const job = await Job.findOne({ _id: req.params.id, status: 'published' }).select('-employer');
  if (!job) throw new AppError('Job not found', 404);
  res.json({ success: true, job });
});

// GET /api/jobs/mine/list  (employer: own jobs, any status)
const getMyJobs = asyncHandler(async (req, res) => {
  const jobs = await Job.find({ employer: req.user._id }).sort({ createdAt: -1 });
  res.json({ success: true, count: jobs.length, jobs });
});

// GET /api/jobs/mine/:id  (employer: one own job, any status)
const getMyJob = asyncHandler(async (req, res) => {
  const job = await Job.findOne({ _id: req.params.id, employer: req.user._id });
  if (!job) throw new AppError('Job not found', 404);
  res.json({ success: true, job });
});

// POST /api/jobs  (employer)
const createJob = asyncHandler(async (req, res) => {
  const data = pickAllowed(req.body);
  const job = await Job.create({
    ...data,
    employer: req.user._id,
    source: 'employer',
  });
  res.status(201).json({ success: true, job });
});

// PUT /api/jobs/:id  (employer, own job only)
const updateJob = asyncHandler(async (req, res) => {
  const job = await Job.findOne({ _id: req.params.id, employer: req.user._id });
  if (!job) throw new AppError('Job not found', 404);

  job.set(pickAllowed(req.body));
  await job.save();

  res.json({ success: true, job });
});

// DELETE /api/jobs/:id  (employer, own job only)
const deleteJob = asyncHandler(async (req, res) => {
  const job = await Job.findOneAndDelete({ _id: req.params.id, employer: req.user._id });
  if (!job) throw new AppError('Job not found', 404);
  res.json({ success: true, message: 'Job deleted' });
});

module.exports = {
  searchJobs,
  getJob,
  getMyJobs,
  getMyJob,
  createJob,
  updateJob,
  deleteJob,
};