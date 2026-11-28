// server/services/matching/weightedMatcher.js
// Method B: weighted skill matching (rule-based, not an AI model).
// Pure function: no database access, reusable by research scripts.
// Career-break information is never used here.

const { normalizeSkill, normalizeSkillList, tokenize } = require('./skillNormalizer');
const { WEIGHTED_WEIGHTS } = require('./matchConfig');

const round2 = (n) => Math.round(n * 100) / 100;

// Splits the candidate's skills into confirmed (evidenced) and unconfirmed ones
const candidateSkillSets = (candidate) => {
  const confirmed = new Set();
  const unconfirmed = new Set();

  (candidate.skills || []).forEach((s) => {
    const name = normalizeSkill(typeof s === 'string' ? s : s.name);
    if (!name) return;
    if (typeof s === 'object' && s.confirmed === false) unconfirmed.add(name);
    else confirmed.add(name);
  });

  // Skills the candidate listed as used in past roles also count as evidence
  (candidate.experience || []).forEach((e) => {
    normalizeSkillList(e.skillsUsed || []).forEach((n) => confirmed.add(n));
  });

  return { confirmed, unconfirmed };
};

const experienceFactor = (candidate, job) => {
  const parts = [];

  const minYears = Number(job.experienceMinYears) || 0;
  const years = Number(candidate.totalExperienceYears) || 0;
  parts.push(minYears <= 0 ? 1 : Math.min(years / minYears, 1));

  const titleWords = new Set(tokenize(job.title || ''));
  if (titleWords.size > 0) {
    const roleText = [];
    ((candidate.preferences || {}).targetRoles || []).forEach((r) => roleText.push(r));
    (candidate.experience || []).forEach((e) => roleText.push(e.title || ''));
    roleText.push(candidate.headline || '');
    const candidateWords = new Set(tokenize(roleText.join(' ')));
    let hit = 0;
    titleWords.forEach((w) => {
      if (candidateWords.has(w)) hit += 1;
    });
    parts.push(hit / titleWords.size);
  }

  return parts.reduce((a, b) => a + b, 0) / parts.length;
};

// Returns a number 0-1, or null when the candidate stated no preferences
const preferenceFactor = (candidate, job) => {
  const prefs = candidate.preferences || {};
  const checks = [];

  if ((prefs.workModes || []).length > 0) {
    checks.push(prefs.workModes.includes(job.workMode) ? 1 : 0);
  }
  if ((prefs.employmentTypes || []).length > 0) {
    checks.push(prefs.employmentTypes.includes(job.employmentType) ? 1 : 0);
  }
  if ((prefs.preferredLocations || []).length > 0) {
    const jobLocation = String(job.location || '').toLowerCase();
    const ok =
      job.workMode === 'remote' ||
      prefs.preferredLocations.some((l) => {
        const loc = String(l).toLowerCase().trim();
        return loc && (jobLocation.includes(loc) || loc.includes(jobLocation));
      });
    checks.push(ok ? 1 : 0);
  }

  if (checks.length === 0) return null;
  return checks.reduce((a, b) => a + b, 0) / checks.length;
};

// Returns the full explainable result
const weightedMatch = (candidate, job, weights) => {
  const w = weights || WEIGHTED_WEIGHTS;
  const { confirmed, unconfirmed } = candidateSkillSets(candidate);

  const required = normalizeSkillList(job.requiredSkills);
  const preferred = normalizeSkillList(job.preferredSkills).filter((s) => !required.includes(s));

  const matchedRequired = required.filter((s) => confirmed.has(s));
  const matchedPreferred = preferred.filter((s) => confirmed.has(s));
  const unconfirmedRequired = required.filter((s) => !confirmed.has(s) && unconfirmed.has(s));
  const notEvidencedRequired = required.filter((s) => !confirmed.has(s) && !unconfirmed.has(s));
  const notEvidencedPreferred = preferred.filter((s) => !confirmed.has(s));

  // Each factor is a number 0-1, or null when it does not apply to this job
  const factors = {
    requiredSkillCoverage: required.length > 0 ? matchedRequired.length / required.length : null,
    preferredSkillOverlap: preferred.length > 0 ? matchedPreferred.length / preferred.length : null,
    experienceRelevance: experienceFactor(candidate, job),
    preferenceCompatibility: preferenceFactor(candidate, job),
  };

  // Rescale the weights of the factors that apply
  let totalWeight = 0;
  let weighted = 0;
  Object.keys(factors).forEach((key) => {
    if (factors[key] !== null) {
      totalWeight += w[key];
      weighted += w[key] * factors[key];
    }
  });
  const score = totalWeight > 0 ? round2((weighted / totalWeight) * 100) : 0;

  const breakdown = {};
  Object.keys(factors).forEach((key) => {
    breakdown[key] = factors[key] === null ? null : round2(factors[key] * 100);
  });

  const explanation = [];
  if (required.length > 0) {
    explanation.push(
      'You show evidence for ' + matchedRequired.length + ' of ' + required.length + ' required skills.'
    );
  }
  if (matchedPreferred.length > 0) {
    explanation.push('You also match ' + matchedPreferred.length + ' preferred skill(s).');
  }
  if (unconfirmedRequired.length > 0) {
    explanation.push(
      'Skills found in your resume but not yet confirmed by you: ' + unconfirmedRequired.join(', ') + '.'
    );
  }
  if (notEvidencedRequired.length > 0) {
    explanation.push(
      'Required skills not evidenced in your profile (you may still have them): ' +
        notEvidencedRequired.join(', ') + '.'
    );
  }

  return {
    method: 'weighted',
    score: score,
    breakdown: breakdown,
    matchedRequiredSkills: matchedRequired,
    matchedPreferredSkills: matchedPreferred,
    unconfirmedRequiredSkills: unconfirmedRequired,
    notEvidencedRequiredSkills: notEvidencedRequired,
    notEvidencedPreferredSkills: notEvidencedPreferred,
    explanation: explanation,
  };
};

module.exports = { weightedMatch };