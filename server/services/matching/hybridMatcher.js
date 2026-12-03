// server/services/matching/hybridMatcher.js
// Method C: proposed hybrid matching (weighted factors + TF-IDF text similarity).
// Pure function: no database access, reusable by research scripts.
// Career-break information is never used here. The text-similarity input is built from
// STRUCTURED fields only (skill names, job titles, skills used, target roles), so free text
// such as a summary that mentions a break cannot change the score.

const { weightedMatch } = require('./weightedMatcher');
const { cosineSimilarity } = require('./tfidfSimilarity');
const { HYBRID_WEIGHTS } = require('./matchConfig');

const round2 = (n) => Math.round(n * 100) / 100;

const candidateStructuredText = (candidate) => {
  const parts = [];
  (candidate.skills || []).forEach((s) => parts.push(typeof s === 'string' ? s : s.name));
  (candidate.experience || []).forEach((e) => {
    parts.push(e.title || '');
    (e.skillsUsed || []).forEach((u) => parts.push(u));
  });
  ((candidate.preferences || {}).targetRoles || []).forEach((r) => parts.push(r));
  return parts.join(' ');
};

const jobText = (job) =>
  [
    job.title || '',
    job.description || '',
    (job.requiredSkills || []).join(' '),
    (job.preferredSkills || []).join(' '),
  ].join(' ');

// idf: word weights built from the pool of job texts (use buildIdf from tfidfSimilarity)
const hybridMatch = (candidate, job, idf, weights) => {
  const w = weights || HYBRID_WEIGHTS;
  const base = weightedMatch(candidate, job, {
    requiredSkillCoverage: w.requiredSkillCoverage,
    preferredSkillOverlap: w.preferredSkillOverlap,
    experienceRelevance: w.experienceRelevance,
    preferenceCompatibility: w.preferenceCompatibility,
  });

  const similarity = cosineSimilarity(candidateStructuredText(candidate), jobText(job), idf);

  // Recompute the score with all five factors (skip factors that do not apply)
  const factors = {
    requiredSkillCoverage: base.breakdown.requiredSkillCoverage,
    preferredSkillOverlap: base.breakdown.preferredSkillOverlap,
    experienceRelevance: base.breakdown.experienceRelevance,
    preferenceCompatibility: base.breakdown.preferenceCompatibility,
    semanticSimilarity: round2(similarity * 100),
  };

  let totalWeight = 0;
  let weighted = 0;
  Object.keys(factors).forEach((key) => {
    if (factors[key] !== null) {
      totalWeight += w[key];
      weighted += w[key] * factors[key];
    }
  });
  const score = totalWeight > 0 ? round2(weighted / totalWeight) : 0;

  const explanation = base.explanation.slice();
  explanation.push(
    'Text similarity between your skills, past job titles and target roles and this job is ' +
      factors.semanticSimilarity +
      '% (word-overlap based, not proof of qualification).'
  );

  return {
    method: 'hybrid',
    score: score,
    breakdown: factors,
    matchedRequiredSkills: base.matchedRequiredSkills,
    matchedPreferredSkills: base.matchedPreferredSkills,
    unconfirmedRequiredSkills: base.unconfirmedRequiredSkills,
    notEvidencedRequiredSkills: base.notEvidencedRequiredSkills,
    notEvidencedPreferredSkills: base.notEvidencedPreferredSkills,
    explanation: explanation,
  };
};

module.exports = { hybridMatch };