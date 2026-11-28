// server/services/matching/matchingService.js
// Ranks published jobs for one candidate using Method A, B or C.

const Job = require('../../models/Job');
const CandidateProfile = require('../../models/CandidateProfile');
const { keywordMatch } = require('./keywordMatcher');
const { weightedMatch } = require('./weightedMatcher');
const { hybridMatch } = require('./hybridMatcher');
const { buildIdf } = require('./tfidfSimilarity');

const METHODS = ['keyword', 'weighted', 'hybrid'];

const jobDocumentText = (job) =>
  [
    job.title || '',
    job.description || '',
    (job.requiredSkills || []).join(' '),
    (job.preferredSkills || []).join(' '),
  ].join(' ');

const getOpenJobs = () =>
  Job.find({
    status: 'published',
    $or: [
      { applicationDeadline: { $exists: false } },
      { applicationDeadline: null },
      { applicationDeadline: { $gte: new Date() } },
    ],
  })
    .select('-employer')
    .lean();

const rankJobsForCandidate = async (userId, options) => {
  const opts = options || {};
  const method = METHODS.includes(opts.method) ? opts.method : 'hybrid';
  const limit = Math.min(Math.max(parseInt(opts.limit, 10) || 20, 1), 50);

  let profile = await CandidateProfile.findOne({ user: userId }).lean();
  if (!profile) profile = {};

  const jobs = await getOpenJobs();
  const idf = buildIdf(jobs.map(jobDocumentText));

  const results = jobs.map((job) => {
    let match;
    if (method === 'keyword') match = keywordMatch(profile, job);
    else if (method === 'weighted') match = weightedMatch(profile, job);
    else match = hybridMatch(profile, job, idf);
    return { job: job, match: match };
  });

  results.sort((a, b) => b.match.score - a.match.score);

  return { method: method, total: results.length, results: results.slice(0, limit) };
};

// Match details for a single job (used on the job details page)
const matchOneJob = async (userId, jobId, method) => {
  const job = await Job.findOne({ _id: jobId, status: 'published' }).select('-employer').lean();
  if (!job) return null;

  const profile = (await CandidateProfile.findOne({ user: userId }).lean()) || {};
  const jobs = await getOpenJobs();
  const idf = buildIdf(jobs.map(jobDocumentText));

  const chosen = METHODS.includes(method) ? method : 'hybrid';
  let match;
  if (chosen === 'keyword') match = keywordMatch(profile, job);
  else if (chosen === 'weighted') match = weightedMatch(profile, job);
  else match = hybridMatch(profile, job, idf);

  return { job: job, match: match };
};

module.exports = { rankJobsForCandidate, matchOneJob, METHODS };