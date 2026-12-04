// research/evaluate-ranking.js
// Computes Precision@K, Recall@K and NDCG@K for the keyword, weighted and hybrid matchers
// from HUMAN relevance labels. It never invents labels. Without a labels file it reports PENDING.
//
// Usage (from the project root):
//   node research\evaluate-ranking.js --selftest
//   node research\evaluate-ranking.js --labels=research\data\relevance-labels.json --split=development
//   node research\evaluate-ranking.js --split=test --final     (open the test split ONCE, after everything is frozen)
//
// Labels file format (one final, adjudicated label per profile-job pair):
//   { "labels": [ { "profileId": "SYN-P01", "jobId": "SYN-J03", "relevance": 2, "split": "development" } ] }
// relevance is 0 to 3 (see annotation-guidelines.md). split is development, validation or test.
// A row with no split counts as development.

const fs = require('fs');
const path = require('path');
const assert = require('assert');

const { keywordMatch } = require('../server/services/matching/keywordMatcher');
const { weightedMatch } = require('../server/services/matching/weightedMatcher');
const { hybridMatch } = require('../server/services/matching/hybridMatcher');
const { buildIdf } = require('../server/services/matching/tfidfSimilarity');

const THRESHOLD = 2; // relevance >= 2 counts as "relevant" for precision and recall
const KS = [3, 5];
const BOOTSTRAP = 2000;
const SEED = 20261203;

const args = {};
process.argv.slice(2).forEach((a) => {
  const m = /^--([^=]+)(?:=(.*))?$/.exec(a);
  if (m) args[m[1]] = m[2] === undefined ? true : m[2];
});

const round3 = (n) => Math.round(n * 1000) / 1000;
const mean = (v) => v.reduce((a, b) => a + b, 0) / v.length;

// ---------- Metrics (rels = graded relevance of jobs, listed in ranked order) ----------
const precisionAtK = (rels, k) => {
  const hits = rels.slice(0, k).filter((r) => r >= THRESHOLD).length;
  return hits / Math.min(k, rels.length);
};

const recallAtK = (rels, k) => {
  const total = rels.filter((r) => r >= THRESHOLD).length;
  if (total === 0) return null;
  return rels.slice(0, k).filter((r) => r >= THRESHOLD).length / total;
};

const ndcgAtK = (rels, k) => {
  const dcg = (list) => list.slice(0, k).reduce((sum, r, i) => sum + r / Math.log2(i + 2), 0);
  const ideal = dcg(rels.slice().sort((a, b) => b - a));
  if (ideal === 0) return null;
  return dcg(rels) / ideal;
};

// ---------- Self-test (small examples calculated by hand) ----------
if (args.selftest) {
  const near = (a, b) => Math.abs(a - b) < 0.001;
  // Ranked relevance [0, 3, 1, 2], K = 2
  // P@2 = 1/2 (only the 3 is relevant), R@2 = 1/2 (relevant are 3 and 2, one found)
  // DCG@2 = 0/1 + 3/log2(3) = 1.8928, IDCG@2 = 3/1 + 2/log2(3) = 4.2619, NDCG@2 = 0.4441
  assert.strictEqual(precisionAtK([0, 3, 1, 2], 2), 0.5);
  assert.strictEqual(recallAtK([0, 3, 1, 2], 2), 0.5);
  assert.ok(near(ndcgAtK([0, 3, 1, 2], 2), 0.4441));
  // A perfect ranking has NDCG 1
  assert.ok(near(ndcgAtK([3, 2, 1, 0], 3), 1));
  // No relevant jobs: recall and NDCG are undefined (null), precision is 0
  assert.strictEqual(recallAtK([0, 1, 0], 3), null);
  assert.strictEqual(ndcgAtK([0, 0, 0], 3), null);
  assert.strictEqual(precisionAtK([0, 1, 0], 3), 0);
  // Fewer labelled jobs than K: precision divides by the number of jobs
  assert.strictEqual(precisionAtK([3, 0], 5), 0.5);
  console.log('Self-test passed: precision, recall and NDCG match the hand calculations.');
  process.exit(0);
}

// ---------- Random numbers (seeded, so confidence ranges are reproducible) ----------
const mulberry32 = (seed) => {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
const next = mulberry32(SEED);

const hash = (s) => {
  let h = 5381;
  for (let i = 0; i < s.length; i += 1) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0;
  return h;
};

// Confidence range for a mean, resampling PROFILES (values with null are skipped)
const bootstrapCI = (values) => {
  const v = values.filter((x) => x !== null);
  if (v.length === 0) return [null, null];
  const means = [];
  for (let b = 0; b < BOOTSTRAP; b += 1) {
    let sum = 0;
    for (let i = 0; i < v.length; i += 1) sum += v[Math.floor(next() * v.length)];
    means.push(sum / v.length);
  }
  means.sort((a, b) => a - b);
  return [means[Math.floor(0.025 * BOOTSTRAP)], means[Math.floor(0.975 * BOOTSTRAP)]];
};

const summarize = (values) => {
  const v = values.filter((x) => x !== null);
  if (v.length === 0) return { n: 0, mean: null, ci95: [null, null] };
  const ci = bootstrapCI(values);
  return { n: v.length, mean: round3(mean(v)), ci95: [round3(ci[0]), round3(ci[1])] };
};

// ---------- Load inputs ----------
const labelsPath = path.resolve(args.labels || path.join(__dirname, 'data', 'relevance-labels.json'));
const dataPath = path.resolve(args.data || path.join(__dirname, 'data', 'synthetic-benchmark.json'));
const split = args.split || 'development';

if ((split === 'test' || split === 'all') && !args.final) {
  console.error('The test split must be opened only ONCE, after all settings are frozen.');
  console.error('Add --final if you are sure. Use --split=development or --split=validation until then.');
  process.exit(1);
}
if (args.final) console.log('FINAL RUN: this uses the sealed test split. Do not change any settings after seeing these numbers.\n');

if (!fs.existsSync(labelsPath)) {
  console.log('PENDING: no relevance labels found at ' + labelsPath);
  console.log('No results were produced, and none are invented.');
  console.log('Labels must come from human annotators (see annotation-guidelines.md).');
  console.log('Expected format: { "labels": [ { "profileId": "SYN-P01", "jobId": "SYN-J03", "relevance": 2, "split": "development" } ] }');
  process.exit(0);
}

const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
const labelFile = JSON.parse(fs.readFileSync(labelsPath, 'utf8'));
const profilesById = {};
const jobsById = {};
data.profiles.forEach((p) => { profilesById[p.id] = p; });
data.jobs.forEach((j) => { jobsById[j.id] = j; });

// Check the labels carefully before using them
const problems = [];
const seen = {};
labelFile.labels.forEach((row, i) => {
  const where = 'label ' + (i + 1);
  if (!profilesById[row.profileId]) problems.push(where + ': unknown profileId ' + row.profileId);
  if (!jobsById[row.jobId]) problems.push(where + ': unknown jobId ' + row.jobId);
  if (![0, 1, 2, 3].includes(row.relevance)) problems.push(where + ': relevance must be 0, 1, 2 or 3');
  const key = row.profileId + '|' + row.jobId;
  if (seen[key]) problems.push(where + ': duplicate pair ' + key + ' (use one final adjudicated label per pair)');
  seen[key] = true;
});
if (problems.length > 0) {
  console.error('The labels file has problems:\n- ' + problems.slice(0, 20).join('\n- '));
  process.exit(1);
}

const wanted = labelFile.labels.filter((row) => {
  const rowSplit = row.split || 'development';
  return split === 'all' || rowSplit === split;
});
if (wanted.length === 0) {
  console.log('PENDING: the labels file has no rows for split "' + split + '". Nothing to evaluate.');
  process.exit(0);
}

// ---------- Score and rank ----------
const IDF = buildIdf(data.jobs.map((j) => [j.title, j.description, j.requiredSkills.join(' '), j.preferredSkills.join(' ')].join(' ')));
const METHODS = {
  keyword: (p, j) => keywordMatch(p, j).score,
  weighted: (p, j) => weightedMatch(p, j).score,
  hybrid_current: (p, j) => hybridMatch(p, j, IDF).score,
};

const byProfile = {};
wanted.forEach((row) => {
  if (!byProfile[row.profileId]) byProfile[row.profileId] = [];
  byProfile[row.profileId].push(row);
});
const profileIds = Object.keys(byProfile).sort();

const perMethod = {};
Object.keys(METHODS).forEach((method) => {
  perMethod[method] = {};
  KS.forEach((k) => {
    perMethod[method][k] = { precision: [], recall: [], ndcg: [] };
  });

  profileIds.forEach((pid) => {
    const items = byProfile[pid].map((row) => ({
      rel: row.relevance,
      score: METHODS[method](profilesById[pid], jobsById[row.jobId]),
      tie: hash(pid + '|' + row.jobId), // neutral, fixed tie-break
    }));
    items.sort((a, b) => b.score - a.score || a.tie - b.tie);
    const rels = items.map((it) => it.rel);
    KS.forEach((k) => {
      perMethod[method][k].precision.push(precisionAtK(rels, k));
      perMethod[method][k].recall.push(recallAtK(rels, k));
      perMethod[method][k].ndcg.push(ndcgAtK(rels, k));
    });
  });
});

// ---------- Summaries and paired differences ----------
const results = {};
Object.keys(METHODS).forEach((method) => {
  results[method] = {};
  KS.forEach((k) => {
    const m = perMethod[method][k];
    results[method]['K' + k] = { precision: summarize(m.precision), recall: summarize(m.recall), ndcg: summarize(m.ndcg) };
  });
});

const PAIRS = [['hybrid_current', 'keyword'], ['weighted', 'keyword'], ['hybrid_current', 'weighted']];
const differences = [];
PAIRS.forEach((pair) => {
  KS.forEach((k) => {
    ['precision', 'recall', 'ndcg'].forEach((metric) => {
      const a = perMethod[pair[0]][k][metric];
      const b = perMethod[pair[1]][k][metric];
      const diff = a.map((x, i) => (x === null || b[i] === null ? null : x - b[i]));
      differences.push(Object.assign({ comparison: pair[0] + ' minus ' + pair[1], k: k, metric: metric }, summarize(diff)));
    });
  });
});

// ---------- Save and print ----------
const resultsDir = path.join(__dirname, 'results');
fs.mkdirSync(resultsDir, { recursive: true });
const outFile = path.join(resultsDir, 'ranking-evaluation-' + split + '.json');
fs.writeFileSync(
  outFile,
  JSON.stringify(
    {
      status: 'generated from an actual run of this script on the labels file below',
      generatedAt: new Date().toISOString(),
      nodeVersion: process.version,
      dataFile: dataPath,
      labelsFile: labelsPath,
      split: split,
      finalRun: Boolean(args.final),
      relevantMeans: 'relevance >= ' + THRESHOLD,
      profilesEvaluated: profileIds.length,
      labelledPairs: wanted.length,
      confidence: '95% range by resampling profiles (' + BOOTSTRAP + ' resamples). n is the number of profiles with a defined value.',
      notes: [
        'Only labelled jobs are ranked. Jobs without a label are ignored.',
        'Ties are ordered by a fixed neutral key.',
        'Recall and NDCG are skipped for profiles with no relevant job.',
      ],
      results: results,
      pairedDifferences: differences,
    },
    null,
    2
  )
);

console.log('Ranking evaluation, split "' + split + '": ' + profileIds.length + ' profiles, ' + wanted.length + ' labelled pairs\n');
const rows = [];
Object.keys(results).forEach((method) => {
  KS.forEach((k) => {
    const r = results[method]['K' + k];
    const f = (s) => (s.mean === null ? 'n/a' : s.mean + ' [' + s.ci95[0] + ', ' + s.ci95[1] + ']');
    rows.push({ method: method, K: k, precision: f(r.precision), recall: f(r.recall), ndcg: f(r.ndcg) });
  });
});
console.table(rows);
console.log('\nResults saved to ' + outFile);