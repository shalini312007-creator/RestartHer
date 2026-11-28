// server/services/matching/matchConfig.js
// Configurable weights for the matching methods. Each set of weights must add up to 1.
// Career-break duration is intentionally NOT a factor anywhere in matching.

const WEIGHTED_WEIGHTS = {
    requiredSkillCoverage: 0.5,
    preferredSkillOverlap: 0.2,
    experienceRelevance: 0.15,
    preferenceCompatibility: 0.15,
  };
  
  // Hybrid = weighted factors + text similarity (TF-IDF cosine, a statistical method, not a pretrained model)
  const HYBRID_WEIGHTS = {
    requiredSkillCoverage: 0.4,
    preferredSkillOverlap: 0.15,
    experienceRelevance: 0.15,
    preferenceCompatibility: 0.1,
    semanticSimilarity: 0.2,
  };
  
  const sumOf = (weights) => Object.values(weights).reduce((a, b) => a + b, 0);
  
  const assertWeights = (name, weights) => {
    const total = sumOf(weights);
    if (Math.abs(total - 1) > 0.0001) {
      throw new Error(name + ' must add up to 1, but they add up to ' + total);
    }
  };
  
  assertWeights('WEIGHTED_WEIGHTS', WEIGHTED_WEIGHTS);
  assertWeights('HYBRID_WEIGHTS', HYBRID_WEIGHTS);
  
  module.exports = {
    WEIGHTED_WEIGHTS: Object.freeze(WEIGHTED_WEIGHTS),
    HYBRID_WEIGHTS: Object.freeze(HYBRID_WEIGHTS),
    SCORE_RANGE: Object.freeze({ min: 0, max: 100 }),
    assertWeights,
  };