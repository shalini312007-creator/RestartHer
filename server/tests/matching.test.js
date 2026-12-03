// server/tests/matching.test.js
// Plain Node tests (no extra packages). Run from the project root:
//   node server\tests\matching.test.js
// These check what the CODE does. They are not evidence about real hiring.

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const { normalizeSkill, normalizeSkillList, tokenize, findSkillsInText } = require('../services/matching/skillNormalizer');
const { WEIGHTED_WEIGHTS, HYBRID_WEIGHTS, assertWeights } = require('../services/matching/matchConfig');
const { keywordMatch } = require('../services/matching/keywordMatcher');
const { weightedMatch } = require('../services/matching/weightedMatcher');
const { hybridMatch } = require('../services/matching/hybridMatcher');
const { buildIdf, cosineSimilarity } = require('../services/matching/tfidfSimilarity');
const { buildGapItems } = require('../services/skillGap/skillGapService');
const { detectIntent } = require('../services/assistant/intents');

const tests = [];
const test = (name, fn) => tests.push({ name: name, fn: fn });
const close = (a, b, eps) => Math.abs(a - b) <= (eps === undefined ? 0.01 : eps);
const clone = (o) => JSON.parse(JSON.stringify(o));

// ---------- Fixtures (synthetic) ----------
const job = {
  title: 'Junior Web Developer',
  description: 'Build websites with JavaScript and React for a small team.',
  requiredSkills: ['javascript', 'react', 'html', 'css'],
  preferredSkills: ['node.js'],
  experienceMinYears: 1,
  workMode: 'hybrid',
  employmentType: 'full-time',
  location: 'Chennai',
};

const candidate = {
  headline: 'Web developer',
  summary: 'Front-end developer with three years of experience.',
  totalExperienceYears: 3,
  skills: [{ name: 'JS' }, { name: 'HTML' }, { name: 'react', confirmed: false }],
  experience: [{ title: 'Front-end Developer', skillsUsed: ['javascript'], isCurrent: true }],
  preferences: { targetRoles: ['Web Developer'], workModes: ['hybrid'] },
};

const IDF = buildIdf([
  job.title + ' ' + job.description,
  'Data Analyst. Analyse data with SQL and Excel.',
  'Accounts Executive. Maintain accounts and invoices.',
]);

const withBreakFields = (c) => {
  const v = clone(c);
  v.careerBreak = { hasBreak: true, reason: 'caregiving', startDate: '2018-01-01T00:00:00.000Z', note: 'family' };
  v.experience[0].isCurrent = false;
  v.experience[0].endDate = '2018-01-01T00:00:00.000Z';
  return v;
};
const withBreakSentence = (c) => {
  const v = clone(c);
  v.summary += ' I took a 7 year career break to care for my family.';
  return v;
};

// ---------- Skill normalizer ----------
test('normalizeSkillList merges synonyms and removes duplicates', () => {
  assert.deepStrictEqual(
    normalizeSkillList(['JS', 'React.js', 'NodeJS', 'HTML5', 'html', 'MS Excel']),
    ['javascript', 'react', 'node.js', 'html', 'excel']
  );
});

test('normalizeSkill handles empty and non-text input', () => {
  assert.strictEqual(normalizeSkill(null), '');
  assert.strictEqual(normalizeSkill(undefined), '');
  assert.strictEqual(normalizeSkill('   '), '');
});

test('tokenize removes filler words', () => {
  assert.deepStrictEqual(tokenize('Build websites with JavaScript and React'), ['build', 'websites', 'javascript', 'react']);
});

test('findSkillsInText matches whole skills only', () => {
  assert.deepStrictEqual(findSkillsInText('I know JavaScript and React.', ['javascript', 'react', 'python']), ['javascript', 'react']);
  assert.deepStrictEqual(findSkillsInText('javascript', ['java']), []);
});

// ---------- Configuration ----------
test('weight sets add up to 1 and cannot be changed', () => {
  const sum = (w) => Object.values(w).reduce((a, b) => a + b, 0);
  assert.ok(close(sum(WEIGHTED_WEIGHTS), 1, 1e-9));
  assert.ok(close(sum(HYBRID_WEIGHTS), 1, 1e-9));
  assert.ok(Object.isFrozen(WEIGHTED_WEIGHTS));
  assert.ok(Object.isFrozen(HYBRID_WEIGHTS));
});

test('assertWeights rejects weights that do not add up to 1', () => {
  assert.throws(() => assertWeights('X', { a: 0.5, b: 0.4 }), /must add up to 1/);
  assert.doesNotThrow(() => assertWeights('X', { a: 0.5, b: 0.5 }));
});

// ---------- Weighted matcher ----------
test('weighted matcher: worked example (calculated by hand)', () => {
  // required coverage 2 of 4 = 50; preferred 0 of 1 = 0;
  // experience = average of 1 (3 years vs 1 needed) and 2/3 (title words) = 83.33; preferences 100.
  // score = 0.5*50 + 0.2*0 + 0.15*83.33 + 0.15*100 = 52.5
  const r = weightedMatch(candidate, job);
  assert.strictEqual(r.breakdown.requiredSkillCoverage, 50);
  assert.strictEqual(r.breakdown.preferredSkillOverlap, 0);
  assert.ok(close(r.breakdown.experienceRelevance, 83.33));
  assert.strictEqual(r.breakdown.preferenceCompatibility, 100);
  assert.ok(close(r.score, 52.5), 'score was ' + r.score);
});

test('weighted matcher: confirmed, unconfirmed and not-evidenced skills are kept apart', () => {
  const r = weightedMatch(candidate, job);
  assert.deepStrictEqual(r.matchedRequiredSkills, ['javascript', 'html']);
  assert.deepStrictEqual(r.unconfirmedRequiredSkills, ['react']);
  assert.deepStrictEqual(r.notEvidencedRequiredSkills, ['css']);
  assert.deepStrictEqual(r.matchedPreferredSkills, []);
  assert.deepStrictEqual(r.notEvidencedPreferredSkills, ['node.js']);
});

test('weighted matcher: a missing skill is "not evidenced", never "lacking"', () => {
  const r = weightedMatch(candidate, job);
  assert.ok(r.explanation.some((line) => line.includes('not evidenced')));
  assert.ok(r.explanation.some((line) => line.includes('not yet confirmed')));
  assert.ok(!('missingRequiredSkills' in r));
});

test('weighted matcher: factors that do not apply are skipped and weights rescaled', () => {
  const emptyJob = { title: 'Helper', requiredSkills: [], preferredSkills: [], workMode: 'remote' };
  const r = weightedMatch({ skills: [], preferences: {} }, emptyJob);
  assert.strictEqual(r.breakdown.requiredSkillCoverage, null);
  assert.strictEqual(r.breakdown.preferredSkillOverlap, null);
  assert.strictEqual(r.breakdown.preferenceCompatibility, null);
  assert.ok(close(r.breakdown.experienceRelevance, 50));
  assert.ok(close(r.score, 50));
});

test('all three methods give scores from 0 to 100 and never crash on empty profiles', () => {
  const profiles = [{}, { skills: [] }, candidate, withBreakFields(candidate)];
  profiles.forEach((p) => {
    [keywordMatch(p, job), weightedMatch(p, job), hybridMatch(p, job, IDF)].forEach((r) => {
      assert.ok(typeof r.score === 'number' && r.score >= 0 && r.score <= 100, r.method + ' gave ' + r.score);
    });
  });
});

// ---------- Hybrid matcher ----------
test('hybrid matcher: score is a number and the explanation says it is not proof of qualification', () => {
  const r = hybridMatch(candidate, job, IDF);
  assert.strictEqual(r.method, 'hybrid');
  assert.ok(r.explanation.some((line) => line.includes('not proof of qualification')));
  assert.ok(r.breakdown.semanticSimilarity >= 0 && r.breakdown.semanticSimilarity <= 100);
});

// ---------- Career-break invariance (the paper's central claim about the code) ----------
test('weighted score ignores career-break fields and break sentences', () => {
  const base = weightedMatch(candidate, job).score;
  assert.strictEqual(weightedMatch(withBreakFields(candidate), job).score, base);
  assert.strictEqual(weightedMatch(withBreakSentence(candidate), job).score, base);
  assert.strictEqual(weightedMatch(withBreakFields(withBreakSentence(candidate)), job).score, base);
});

test('hybrid score ignores career-break fields and break sentences', () => {
  const base = hybridMatch(candidate, job, IDF).score;
  assert.strictEqual(hybridMatch(withBreakFields(candidate), job, IDF).score, base);
  assert.strictEqual(hybridMatch(withBreakSentence(candidate), job, IDF).score, base);
  assert.strictEqual(hybridMatch(withBreakFields(withBreakSentence(candidate)), job, IDF).score, base);
});

test('keyword score ignores career-break fields (it does read the summary, so break sentences are NOT guaranteed neutral)', () => {
  const base = keywordMatch(candidate, job).score;
  assert.strictEqual(keywordMatch(withBreakFields(candidate), job).score, base);
});

test('matching, skill-gap and assistant code never reference the careerBreak field', () => {
  ['../services/matching', '../services/skillGap', '../services/assistant'].forEach((folder) => {
    const dir = path.join(__dirname, folder);
    fs.readdirSync(dir)
      .filter((f) => f.endsWith('.js'))
      .forEach((f) => {
        const text = fs.readFileSync(path.join(dir, f), 'utf8');
        assert.ok(!/careerBreak/.test(text), folder + '/' + f + ' mentions careerBreak');
      });
  });
});

// ---------- Text similarity ----------
test('TF-IDF similarity: identical is 1, unrelated is 0, related is in between', () => {
  const docs = ['web developer javascript react', 'data analyst sql excel', 'web developer html css'];
  const idf = buildIdf(docs);
  assert.ok(close(cosineSimilarity(docs[0], docs[0], idf), 1, 0.0001));
  assert.strictEqual(cosineSimilarity('web developer javascript', docs[1], idf), 0);
  assert.ok(cosineSimilarity('web developer javascript', docs[0], idf) > 0.5);
  assert.strictEqual(cosineSimilarity('', docs[0], idf), 0);
});

// ---------- Skill gaps ----------
test('skill gaps are ordered by priority and never invent learning links', () => {
  const items = buildGapItems(weightedMatch(candidate, job), job, candidate);
  assert.deepStrictEqual(items.map((i) => i.skill), ['css', 'react', 'node.js']);
  assert.deepStrictEqual(items.map((i) => i.priority), ['high', 'medium', 'low']);
  assert.strictEqual(items[1].status, 'unconfirmed');
  assert.strictEqual(items[0].status, 'not_evidenced');
  items.forEach((i) => {
    assert.ok(Array.isArray(i.learning.resources) && i.learning.resources.length === 0);
  });
});

// ---------- Thunai intent detection ----------
const INTENT_CASES = [
  ['How do I log in?', 'login_help'],
  ['How do I create an account?', 'register_help'],
  ['What is ReStartHer?', 'about'],
  ['Does a career break lower my match?', 'break_fair'],
  ['What should I learn first?', 'skill_gap'],
  ['Show my top matches', 'find_jobs'],
  ['Who are you?', 'who'],
  ['I forgot my password', 'password'],
  ['hello', 'greeting'],
  ['what is the weather', null],
  ['', null],
];
test('Thunai understands its suggested questions and admits when it does not understand', () => {
  INTENT_CASES.forEach((c) => {
    assert.strictEqual(detectIntent(c[0]), c[1], 'for "' + c[0] + '"');
  });
});

// ---------- Run ----------
let passed = 0;
let failed = 0;
tests.forEach((t) => {
  try {
    t.fn();
    passed += 1;
    console.log('PASS  ' + t.name);
  } catch (err) {
    failed += 1;
    console.log('FAIL  ' + t.name);
    console.log('      ' + String(err.message).split('\n')[0]);
  }
});

console.log('\n' + passed + ' passed, ' + failed + ' failed (' + tests.length + ' tests)');
process.exit(failed > 0 ? 1 : 0);