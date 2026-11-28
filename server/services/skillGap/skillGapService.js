// server/services/skillGap/skillGapService.js
// Turns match results into a prioritized, explainable skill-gap report.
// Career-break information is never used.

const { matchOneJob, rankJobsForCandidate } = require('../matching/matchingService');
const CandidateProfile = require('../../models/CandidateProfile');
const { tokenize } = require('../matching/skillNormalizer');

const RESOURCES_NOTE =
  'No verified external resources are attached yet. Links are added only after they are checked.';

const buildLearning = (skill) => ({
  topic: 'Learn the fundamentals of ' + skill,
  practiceTask: 'Build one small practice project or exercise that uses ' + skill + ' and add it to your profile as evidence.',
  resources: [],
  resourcesNote: RESOURCES_NOTE,
});

const wordsOf = (skill) => tokenize(skill);

// Builds the ordered gap list for one job from a weighted match result
const buildGapItems = (match, job, profile) => {
  const titleWords = new Set(tokenize(job.title || ''));
  const targetWords = new Set(
    tokenize((((profile || {}).preferences || {}).targetRoles || []).join(' '))
  );

  const items = [];

  const add = (skill, status, isRequired) => {
    let priorityScore = isRequired ? 100 : 40;
    const words = wordsOf(skill);
    if (words.some((w) => titleWords.has(w))) priorityScore += 20;
    if (words.some((w) => targetWords.has(w))) priorityScore += 10;
    if (status === 'unconfirmed') priorityScore -= 5;

    items.push({
      skill: skill,
      requirement: isRequired ? 'required' : 'preferred',
      status: status,
      priority: priorityScore >= 100 ? 'high' : priorityScore >= 60 ? 'medium' : 'low',
      priorityScore: priorityScore,
      suggestedAction:
        status === 'unconfirmed'
          ? 'Found in your resume. Confirm it in your profile if you have this skill.'
          : 'Not evidenced in your profile. Add it if you already have it, or learn it.',
      learning: buildLearning(skill),
    });
  };

  match.unconfirmedRequiredSkills.forEach((s) => add(s, 'unconfirmed', true));
  match.notEvidencedRequiredSkills.forEach((s) => add(s, 'not_evidenced', true));
  match.notEvidencedPreferredSkills.forEach((s) => add(s, 'not_evidenced', false));

  items.sort((a, b) => b.priorityScore - a.priorityScore);
  return items;
};

// Skill-gap report for one job
const skillGapForJob = async (userId, jobId) => {
  const data = await matchOneJob(userId, jobId, 'weighted');
  if (!data) return null;

  const profile = (await CandidateProfile.findOne({ user: userId }).lean()) || {};
  const gaps = buildGapItems(data.match, data.job, profile);

  return {
    job: { id: data.job._id, title: data.job.title, companyName: data.job.companyName },
    matchScore: data.match.score,
    matchedRequiredSkills: data.match.matchedRequiredSkills,
    matchedPreferredSkills: data.match.matchedPreferredSkills,
    gaps: gaps,
    note: 'Gaps show skills not evidenced in your profile. They do not prove you lack the skill, and resume text cannot measure real ability.',
  };
};

// Most common gaps across the candidate's top-ranked jobs
const skillGapSummary = async (userId) => {
  const ranked = await rankJobsForCandidate(userId, { method: 'weighted', limit: 20 });
  const profile = (await CandidateProfile.findOne({ user: userId }).lean()) || {};
  const tally = new Map();

  ranked.results.forEach((r) => {
    buildGapItems(r.match, r.job, profile).forEach((g) => {
      const entry = tally.get(g.skill) || {
        skill: g.skill,
        jobsRequiring: 0,
        jobsPreferring: 0,
        status: g.status,
        learning: g.learning,
      };
      if (g.requirement === 'required') entry.jobsRequiring += 1;
      else entry.jobsPreferring += 1;
      tally.set(g.skill, entry);
    });
  });

  const topGaps = Array.from(tally.values()).sort(
    (a, b) =>
      b.jobsRequiring - a.jobsRequiring || b.jobsPreferring - a.jobsPreferring
  );

  return { jobsAnalyzed: ranked.total, topGaps: topGaps.slice(0, 15) };
};

module.exports = { skillGapForJob, skillGapSummary, buildGapItems };