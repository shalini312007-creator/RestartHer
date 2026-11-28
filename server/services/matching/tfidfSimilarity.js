// server/services/matching/tfidfSimilarity.js
// TF-IDF cosine similarity between two texts (statistical method, not a pretrained model).
// Pure functions: no database access, reusable by research scripts.

const { tokenize } = require('./skillNormalizer');

// Builds inverse-document-frequency weights from a list of texts
const buildIdf = (documents) => {
  const n = documents.length;
  const docFrequency = new Map();

  documents.forEach((doc) => {
    new Set(tokenize(doc)).forEach((term) => {
      docFrequency.set(term, (docFrequency.get(term) || 0) + 1);
    });
  });

  const idf = new Map();
  docFrequency.forEach((count, term) => {
    idf.set(term, Math.log((1 + n) / (1 + count)) + 1);
  });
  return idf;
};

// Turns a text into a weighted word vector
const vectorize = (text, idf) => {
  const counts = new Map();
  tokenize(text).forEach((term) => {
    counts.set(term, (counts.get(term) || 0) + 1);
  });

  const vector = new Map();
  counts.forEach((count, term) => {
    const weight = idf.has(term) ? idf.get(term) : 1;
    vector.set(term, count * weight);
  });
  return vector;
};

// Returns a number from 0 to 1 (1 = identical word usage)
const cosineSimilarity = (textA, textB, idf) => {
  const a = vectorize(textA, idf);
  const b = vectorize(textB, idf);

  let dot = 0;
  let normA = 0;
  let normB = 0;

  a.forEach((value, term) => {
    normA += value * value;
    if (b.has(term)) dot += value * b.get(term);
  });
  b.forEach((value) => {
    normB += value * value;
  });

  if (normA === 0 || normB === 0) return 0;
  return Math.round((dot / (Math.sqrt(normA) * Math.sqrt(normB))) * 10000) / 10000;
};

module.exports = { buildIdf, cosineSimilarity };