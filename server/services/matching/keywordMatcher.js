// server/services/matching/keywordMatcher.js
// Method A: keyword baseline (rule-based word overlap, not an AI model).
// Pure function: no database access, reusable by research scripts.

const { tokenize } = require('./skillNormalizer');

// Turns a candidate profile into one list of words
const candidateText = (candidate) => {
  const parts = [];
  parts.push(candidate.headline || '');
  parts.push(candidate.summary || '');
  (candidate.skills || []).forEach((s) => parts.push(typeof s === 'string' ? s : s.name));
  (candidate.experience || []).forEach((e) => {
    parts.push(e.title || '');
    parts.push(e.description || '');
    (e.skillsUsed || []).forEach((u) => parts.push(u));
  });
  ((candidate.preferences || {}).targetRoles || []).forEach((r) => parts.push(r));
  return parts.join(' ');
};

// Turns a job into one list of words
const jobText = (job) =>
  [
    job.title || '',
    job.description || '',
    (job.requiredSkills || []).join(' '),
    (job.preferredSkills || []).join(' '),
  ].join(' ');

// Returns { score (0-100), method, matchedKeywords }
const keywordMatch = (candidate, job) => {
  const candidateWords = new Set(tokenize(candidateText(candidate)));
  const jobWords = Array.from(new Set(tokenize(jobText(job))));

  if (jobWords.length === 0) {
    return { method: 'keyword', score: 0, matchedKeywords: [] };
  }

  const matched = jobWords.filter((w) => candidateWords.has(w));
  const score = Math.round((matched.length / jobWords.length) * 10000) / 100;

  return { method: 'keyword', score: score, matchedKeywords: matched };
};

module.exports = { keywordMatch };