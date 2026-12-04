// research/evaluate-skill-gaps.js
// Compares the system's skill-gap list with a HUMAN reference list: precision, recall and F1.
// It never invents a reference. Without a reference file it reports PENDING.
//
// Usage (from the project root):
//   node research\evaluate-skill-gaps.js --selftest
//   node research\evaluate-skill-gaps.js --reference=research\data\skill-gap-reference.json
//
// Reference file format (one adjudicated list per profile-job pair):
//   { "pairs": [ { "profileId": "SYN-P01", "jobId": "SYN-J03", "referenceGaps": ["css", "react"] } ] }
// A gap means "a REQUIRED skill that is not evidenced in the profile" (annotation-guidelines.md, Task 3).
// The system's gap list is: required skills that are unconfirmed or not evidenced.

const fs = require('fs');
const path = require('path');
const assert = require('assert');

const { weightedMatch } = require('../server/services/matching/weightedMatcher');
const { normalizeSkillList } = require('../server/services/matching/skillNormalizer');

const BOOTSTRAP = 2000;
const SEED = 20261204;

const args = {};
process.argv.slice(2).forEach((a) => {
  const m = /^--([^=]+)(?:=(.*))?$/.exec(a);
  if (m) args[m[1]] = m[2] === undefined ? true : m[2];
});

const round3 = (n) => Math.round(n * 1000) / 1000;

// Counts for one pair: true positives, false positives, false negatives
const counts = (predicted, reference) => {
  const p = new Set(predicted);
  const r = new Set(reference);
  let tp = 0;
  p.forEach((x) => { if (r.has(x)) tp += 1; });
  return { tp: tp, fp: p.size - tp, fn: r.size - tp };
};

const prf = (c) => {
  const precision = c.tp + c.fp === 0 ? null : c.tp / (c.tp + c.fp);
  const recall = c.tp + c.fn === 0 ? null : c.tp / (c.tp + c.fn);
  let f1 = null;
  if (precision !== null && recall !== null) f1 = precision + recall === 0 ? 0 : (2 * precision * recall) / (precision + recall);
  if (c.tp + c.fp + c.fn === 0) f1 = 1; // nothing predicted and nothing in the reference: a perfect match
  return { precision: precision, recall: recall, f1: f1 };
};

if (args.selftest) {
  const near = (a, b) => Math.abs(a - b) < 0.001;
  // predicted [a,b,c], reference [b,c,d]: tp 2, fp 1, fn 1 -> P = R = F1 = 2/3
  const c = counts(['a', 'b', 'c'], ['b', 'c', 'd']);
  assert.deepStrictEqual(c, { tp: 2, fp: 1, fn: 1 });
  const m = prf(c);
  assert.ok(near(m.precision, 2 / 3) && near(m.recall, 2 / 3) && near(m.f1, 2 / 3));
  // both empty: perfect agreement
  assert.strictEqual(prf(counts([], [])).f1, 1);
  // predicted nothing but the reference has gaps: recall 0
  assert.strictEqual(prf(counts([], ['x'])).recall, 0);
  // predicted gaps but the reference is empty: precision 0
  assert.strictEqual(prf(counts(['x'], [])).precision, 0);
  console.log('Self-test passed: precision, recall and F1 match the hand calculations.');
  process.exit(0);
}

const referencePath = path.resolve(args.reference || path.join(__dirname, 'data', 'skill-gap-reference.json'));
const dataPath = path.resolve(args.data || path.join(__dirname, 'data', 'synthetic-benchmark.json'));

if (!fs.existsSync(referencePath)) {
  console.log('PENDING: no skill-gap reference found at ' + referencePath);
  console.log('No results were produced, and none are invented.');
  console.log('The reference must come from human annotators (see annotation-guidelines.md, Task 3).');
  console.log('Expected format: { "pairs": [ { "profileId": "SYN-P01", "jobId": "SYN-J03", "referenceGaps": ["css"] } ] }');
  process.exit(0);
}

const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
const ref = JSON.parse(fs.readFileSync(referencePath, 'utf8'));
const profilesById = {};
const jobsById = {};
data.profiles.forEach((p) => { profilesById[p.id] = p; });
data.jobs.forEach((j) => { jobsById[j.id] = j; });

const problems = [];
const seen = {};
ref.pairs.forEach((row, i) => {
  const where = 'pair ' + (i + 1);
  if (!profilesById[row.profileId]) problems.push(where + ': unknown profileId ' + row.profileId);
  if (!jobsById[row.jobId]) problems.push(where + ': unknown jobId ' + row.jobId);
  if (!Array.isArray(row.referenceGaps)) problems.push(where + ': referenceGaps must be a list');
  const key = row.profileId + '|' + row.jobId;
  if (seen[key]) problems.push(where + ': duplicate pair ' + key);
  seen[key] = true;
});
if (problems.length > 0) {
  console.error('The reference file has problems:\n- ' + problems.slice(0, 20).join('\n- '));
  process.exit(1);
}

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

// Per pair: system gaps versus reference gaps
const rows = ref.pairs.map((row) => {
  const match = weightedMatch(profilesById[row.profileId], jobsById[row.jobId]);
  const predicted = normalizeSkillList(match.unconfirmedRequiredSkills.concat(match.notEvidencedRequiredSkills));
  const reference = normalizeSkillList(row.referenceGaps);
  return { profileId: row.profileId, c: counts(predicted, reference) };
});

// Micro average: add up counts over all pairs
const total = rows.reduce((a, r) => ({ tp: a.tp + r.c.tp, fp: a.fp + r.c.fp, fn: a.fn + r.c.fn }), { tp: 0, fp: 0, fn: 0 });
const micro = prf(total);

// Confidence range for micro F1, resampling PROFILES
const profileIds = Array.from(new Set(rows.map((r) => r.profileId))).sort();
const byProfile = {};
profileIds.forEach((id) => { byProfile[id] = rows.filter((r) => r.profileId === id); });
const f1s = [];
for (let b = 0; b < BOOTSTRAP; b += 1) {
  let t = { tp: 0, fp: 0, fn: 0 };
  for (let i = 0; i < profileIds.length; i += 1) {
    byProfile[profileIds[Math.floor(next() * profileIds.length)]].forEach((r) => {
      t = { tp: t.tp + r.c.tp, fp: t.fp + r.c.fp, fn: t.fn + r.c.fn };
    });
  }
  f1s.push(prf(t).f1);
}
f1s.sort((a, b) => a - b);

const resultsDir = path.join(__dirname, 'results');
fs.mkdirSync(resultsDir, { recursive: true });
const outFile = path.join(resultsDir, 'skill-gap-evaluation.json');
const summary = {
  pairs: rows.length,
  profiles: profileIds.length,
  counts: total,
  microPrecision: micro.precision === null ? null : round3(micro.precision),
  microRecall: micro.recall === null ? null : round3(micro.recall),
  microF1: micro.f1 === null ? null : round3(micro.f1),
  microF1CI95ByProfile: [round3(f1s[Math.floor(0.025 * BOOTSTRAP)]), round3(f1s[Math.floor(0.975 * BOOTSTRAP)])],
};
fs.writeFileSync(
  outFile,
  JSON.stringify(
    {
      status: 'generated from an actual run of this script on the reference file below',
      generatedAt: new Date().toISOString(),
      nodeVersion: process.version,
      dataFile: dataPath,
      referenceFile: referencePath,
      definition: 'A gap is a REQUIRED skill that is unconfirmed or not evidenced in the profile. It does not mean the person lacks the skill.',
      summary: summary,
    },
    null,
    2
  )
);

console.log('Skill-gap evaluation: ' + summary.pairs + ' pairs, ' + summary.profiles + ' profiles\n');
console.table([summary]);
console.log('\nResults saved to ' + outFile);