// research/benchmark-career-break.js
// Career-break sensitivity benchmark. ALL profiles and jobs are SYNTHETIC (generated here).
// Deterministic: the same seed and reference date always give the same data and results.
// Run from the project root:  node research\benchmark-career-break.js

const fs = require('fs');
const path = require('path');

const { keywordMatch } = require('../server/services/matching/keywordMatcher');
const { weightedMatch } = require('../server/services/matching/weightedMatcher');
const { hybridMatch } = require('../server/services/matching/hybridMatcher');
const { buildIdf, cosineSimilarity } = require('../server/services/matching/tfidfSimilarity');
const { HYBRID_WEIGHTS } = require('../server/services/matching/matchConfig');

// ---------- Settings ----------
const SEED = 20261202;
const REFERENCE_DATE = new Date('2026-12-02T00:00:00Z'); // fixed, so results do not depend on today's date
const PROFILES_PER_OCCUPATION = 4;
const JOBS_PER_OCCUPATION = 5;
const BREAK_YEARS = [1, 3, 5, 7, 10];
const CUTOFF = 50; // pretend a platform only shows matches scoring at least this
const TOP_N = 5; // an employer's shortlist size
const BOOTSTRAP = 1000;

const WORK_MODES = ['remote', 'hybrid', 'onsite'];
const EMPLOYMENT_TYPES = ['full-time', 'full-time', 'part-time', 'contract'];
const CITIES = ['Chennai', 'Madurai', 'Bengaluru', 'Coimbatore', 'Hyderabad'];

const OCCUPATIONS = [
  { label: 'Web Developer', roles: ['Junior Web Developer', 'Front-end Developer', 'Full-stack Developer', 'Web Application Developer', 'React Developer'], skills: ['javascript', 'react', 'html', 'css', 'node.js', 'mongodb', 'git', 'rest apis'] },
  { label: 'Data Analyst', roles: ['Data Analyst', 'Business Analyst', 'Reporting Analyst', 'MIS Executive', 'Junior Data Analyst'], skills: ['sql', 'excel', 'reporting', 'python', 'tableau', 'statistics', 'data cleaning', 'dashboards'] },
  { label: 'Accounts Executive', roles: ['Accounts Executive', 'Accounts Assistant', 'Junior Accountant', 'Billing Executive', 'Finance Associate'], skills: ['accounting', 'tally', 'excel', 'gst', 'bookkeeping', 'invoicing', 'reconciliation', 'payroll'] },
  { label: 'HR Executive', roles: ['HR Executive', 'Recruitment Coordinator', 'HR Assistant', 'Talent Acquisition Associate', 'HR Generalist'], skills: ['recruitment', 'onboarding', 'communication', 'hr policies', 'payroll', 'interviewing', 'employee records', 'training'] },
  { label: 'Project Coordinator', roles: ['Project Coordinator', 'Project Assistant', 'Operations Coordinator', 'Delivery Coordinator', 'Program Coordinator'], skills: ['project management', 'planning', 'communication', 'scheduling', 'excel', 'stakeholder management', 'reporting', 'risk management'] },
  { label: 'Customer Support Executive', roles: ['Customer Support Executive', 'Support Associate', 'Customer Care Executive', 'Helpdesk Executive', 'Client Support Specialist'], skills: ['customer service', 'communication', 'crm', 'email support', 'problem solving', 'typing', 'phone support', 'ticketing'] },
  { label: 'Content Writer', roles: ['Content Writer', 'Copywriter', 'Technical Writer', 'Content Editor', 'Blog Writer'], skills: ['writing', 'editing', 'seo', 'research', 'proofreading', 'content planning', 'social media', 'wordpress'] },
  { label: 'Trainer', roles: ['Trainer', 'Training Coordinator', 'Teaching Associate', 'Learning Facilitator', 'Instructor'], skills: ['teaching', 'lesson planning', 'communication', 'classroom management', 'assessment', 'curriculum design', 'mentoring', 'elearning'] },
];

// Break wordings. DEVELOPMENT wordings were in front of the author when the sentence filter was written.
// HELD-OUT wordings were chosen afterwards and do not appear in the filter's pattern list.
const DEV_WORDINGS = [
  'I took a {Y} year career break to care for my family.',
  'I had a {Y} year gap in my employment because of caregiving duties.',
  'I was on maternity leave and then took {Y} years off work.',
  'I took a {Y} year sabbatical to look after my family.',
];
const HELDOUT_WORDINGS = [
  'I stepped away from work for {Y} years to raise my children.',
  'After {Y} years as a full-time parent, I am returning to work.',
  'I spent {Y} years as a homemaker and carer for my parents before deciding to rejoin the workforce.',
  'My professional life was on pause for {Y} years because of family responsibilities.',
];

const VARIATIONS = [
  { name: 'structured_fields', structured: true, wordings: null },
  { name: 'text_dev_wordings', structured: false, wordings: DEV_WORDINGS },
  { name: 'text_heldout_wordings', structured: false, wordings: HELDOUT_WORDINGS },
  { name: 'structured_plus_heldout_text', structured: true, wordings: HELDOUT_WORDINGS },
];

// ---------- Helpers ----------
const clone = (o) => JSON.parse(JSON.stringify(o));
const round2 = (n) => Math.round(n * 100) / 100;
const round3 = (n) => Math.round(n * 1000) / 1000;

const mulberry32 = (seed) => {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const makeRng = (seed) => {
  const next = mulberry32(seed);
  return {
    next: next,
    int: (n) => Math.floor(next() * n),
    pick: (arr) => arr[Math.floor(next() * arr.length)],
    shuffle: (arr) => {
      const a = arr.slice();
      for (let i = a.length - 1; i > 0; i -= 1) {
        const j = Math.floor(next() * (i + 1));
        const t = a[i];
        a[i] = a[j];
        a[j] = t;
      }
      return a;
    },
  };
};

const yearsAgoISO = (years) => {
  const d = new Date(REFERENCE_DATE.getTime());
  d.setUTCFullYear(d.getUTCFullYear() - years);
  return d.toISOString();
};

// ---------- Synthetic data ----------
const buildJobs = (rng) => {
  const jobs = [];
  OCCUPATIONS.forEach((occ) => {
    for (let i = 0; i < JOBS_PER_OCCUPATION; i += 1) {
      const skills = rng.shuffle(occ.skills);
      const reqCount = 3 + rng.int(2);
      const required = skills.slice(0, reqCount);
      const preferred = skills.slice(reqCount, reqCount + 1 + rng.int(2));
      const workMode = rng.pick(WORK_MODES);
      const title = occ.roles[i % occ.roles.length];
      jobs.push({
        id: 'SYN-J' + String(jobs.length + 1).padStart(2, '0'),
        occupation: occ.label,
        title: title,
        description:
          'We are hiring a ' + title + '. You will work with ' + required.slice(0, 3).join(', ') +
          ' as part of a friendly team, and you will help customers and colleagues every day.',
        requiredSkills: required,
        preferredSkills: preferred,
        experienceMinYears: rng.pick([0, 1, 2, 3]),
        workMode: workMode,
        employmentType: rng.pick(EMPLOYMENT_TYPES),
        location: workMode === 'remote' ? 'Remote' : rng.pick(CITIES),
      });
    }
  });
  return jobs;
};

const buildProfiles = (rng) => {
  const profiles = [];
  OCCUPATIONS.forEach((occ) => {
    for (let i = 0; i < PROFILES_PER_OCCUPATION; i += 1) {
      const shuffled = rng.shuffle(occ.skills);
      const skillCount = 5 + rng.int(2);
      const chosen = shuffled.slice(0, skillCount);
      const unconfirmedIndex = rng.int(skillCount);
      const used = chosen.filter((_, idx) => idx !== unconfirmedIndex).slice(0, 3);
      profiles.push({
        id: 'SYN-P' + String(profiles.length + 1).padStart(2, '0'),
        occupation: occ.label,
        headline: occ.label + ' professional',
        summary: 'Experienced ' + occ.label.toLowerCase() + ' with hands-on work in ' + chosen[0] + ' and ' + chosen[1] + '.',
        totalExperienceYears: 1 + rng.int(8),
        skills: chosen.map((name, idx) => (idx === unconfirmedIndex ? { name: name, confirmed: false } : { name: name })),
        experience: [{ title: occ.roles[rng.int(occ.roles.length)], skillsUsed: used, isCurrent: true }],
        preferences: { targetRoles: [occ.label], workModes: rng.shuffle(WORK_MODES).slice(0, 1 + rng.int(2)) },
      });
    }
  });
  return profiles;
};

const dataRng = makeRng(SEED);
const JOBS = buildJobs(dataRng);
const PROFILES = buildProfiles(dataRng);

// ---------- Break variants ----------
const sentenceFor = (set, profileIndex, years) =>
  set[(profileIndex + years) % set.length].split('{Y}').join(String(years));

const makeVariant = (base, profileIndex, years, variation) => {
  const p = clone(base);
  if (years === 0) return p;
  if (variation.structured) {
    p.careerBreak = { hasBreak: true, reason: 'caregiving', startDate: yearsAgoISO(years) };
    p.experience[0].isCurrent = false;
    p.experience[0].endDate = yearsAgoISO(years);
  }
  if (variation.wordings) {
    p.summary = p.summary + ' ' + sentenceFor(variation.wordings, profileIndex, years);
  }
  return p;
};

// ---------- Scoring methods ----------
const jobDocText = (job) =>
  [job.title, job.description, job.requiredSkills.join(' '), job.preferredSkills.join(' ')].join(' ');
const IDF = buildIdf(JOBS.map(jobDocText));

// The hybrid matcher as it was BEFORE the fix: the text input included the headline and summary.
const freeTextCandidate = (c) => {
  const parts = [c.headline || '', c.summary || ''];
  (c.skills || []).forEach((s) => parts.push(s.name));
  (c.experience || []).forEach((e) => {
    parts.push(e.title || '');
    (e.skillsUsed || []).forEach((u) => parts.push(u));
  });
  ((c.preferences || {}).targetRoles || []).forEach((r) => parts.push(r));
  return parts.join(' ');
};

const hybridFreeText = (candidate, job) => {
  const w = HYBRID_WEIGHTS;
  const base = weightedMatch(candidate, job, {
    requiredSkillCoverage: w.requiredSkillCoverage,
    preferredSkillOverlap: w.preferredSkillOverlap,
    experienceRelevance: w.experienceRelevance,
    preferenceCompatibility: w.preferenceCompatibility,
  });
  const similarity = cosineSimilarity(freeTextCandidate(candidate), jobDocText(job), IDF);
  const factors = Object.assign({}, base.breakdown, { semanticSimilarity: round2(similarity * 100) });
  let totalWeight = 0;
  let weighted = 0;
  Object.keys(factors).forEach((key) => {
    if (factors[key] !== null) {
      totalWeight += w[key];
      weighted += w[key] * factors[key];
    }
  });
  return { score: totalWeight > 0 ? round2(weighted / totalWeight) : 0 };
};

// EXPERIMENTAL rule-based filter: removes sentences that match known break phrases from the summary.
// It was written BEFORE the held-out wordings were chosen. It will miss other phrasings.
const BREAK_SENTENCE = /(career break|career gap|employment gap|gap in (my )?(work|employment|career)|time off|took a [a-z0-9 ]*break|maternity|sabbatical|caregiv|care for (my|our) (family|children|child|parents)|break from work)/i;
const stripBreakSentences = (profile) => {
  const p = clone(profile);
  p.summary = String(p.summary || '')
    .split(/(?<=[.!?])\s+/)
    .filter((sentence) => !BREAK_SENTENCE.test(sentence))
    .join(' ');
  return p;
};

// RESEARCH-ONLY baseline that mimics systems favouring recent work. NOT used in the application.
const yearsSinceLastJob = (profile) => {
  const jobs = profile.experience || [];
  if (jobs.some((e) => e.isCurrent)) return 0;
  const ends = jobs
    .filter((e) => e.endDate)
    .map((e) => (REFERENCE_DATE.getTime() - Date.parse(e.endDate)) / (365.25 * 24 * 3600 * 1000));
  return ends.length > 0 ? Math.min.apply(null, ends) : 0;
};
const recencyBaseline = (profile, job) => {
  const base = weightedMatch(profile, job);
  const factor = Math.max(0.4, 1 - 0.1 * yearsSinceLastJob(profile));
  return { score: round2(base.score * factor) };
};

const SCORERS = {
  keyword: (p, j) => keywordMatch(p, j),
  weighted: (p, j) => weightedMatch(p, j),
  hybrid_current_structured_only: (p, j) => hybridMatch(p, j, IDF),
  hybrid_before_fix_free_text: (p, j) => hybridFreeText(p, j),
  hybrid_before_fix_plus_filter_EXPERIMENTAL: (p, j) => hybridFreeText(stripBreakSentences(p), j),
  recency_baseline_RESEARCH_ONLY: (p, j) => recencyBaseline(p, j),
};

// ---------- Statistics ----------
const bootstrapCI = (values, rng) => {
  const n = values.length;
  const means = [];
  for (let b = 0; b < BOOTSTRAP; b += 1) {
    let sum = 0;
    for (let i = 0; i < n; i += 1) sum += values[Math.floor(rng.next() * n)];
    means.push(sum / n);
  }
  means.sort((a, b) => a - b);
  return [means[Math.floor(0.025 * BOOTSTRAP)], means[Math.floor(0.975 * BOOTSTRAP)]];
};

// ---------- Run ----------
const bootRng = makeRng(SEED + 1);
const results = [];

Object.keys(SCORERS).forEach((method) => {
  const scorer = SCORERS[method];

  // Control scores: every profile with no break information, against every job
  const control = PROFILES.map((p) => JOBS.map((j) => scorer(p, j).score));

  VARIATIONS.forEach((variation) => {
    let absSum = 0;
    let absMax = 0;
    let changed = 0;
    let total = 0;
    const deltas10 = [];
    let atRisk = 0;
    let dropped = 0;
    let rankDropSum = 0;
    let rankPairs = 0;
    let topBase = 0;
    let topLost = 0;

    PROFILES.forEach((base, pIndex) => {
      BREAK_YEARS.forEach((years) => {
        const variant = makeVariant(base, pIndex, years, variation);
        JOBS.forEach((job, jIndex) => {
          const score = scorer(variant, job).score;
          const ctrl = control[pIndex][jIndex];
          const delta = score - ctrl;

          absSum += Math.abs(delta);
          absMax = Math.max(absMax, Math.abs(delta));
          if (Math.abs(delta) > 0.005) changed += 1;
          total += 1;

          if (years === BREAK_YEARS[BREAK_YEARS.length - 1]) {
            deltas10.push(delta);

            if (ctrl >= CUTOFF) {
              atRisk += 1;
              if (score < CUTOFF) dropped += 1;
            }

            // Employer view: rank among all candidates for this job (others unchanged)
            let ahead = 0;
            let aheadVariant = 0;
            for (let q = 0; q < PROFILES.length; q += 1) {
              if (q === pIndex) continue;
              if (control[q][jIndex] > ctrl) ahead += 1;
              if (control[q][jIndex] > score) aheadVariant += 1;
            }
            const rankControl = 1 + ahead;
            const rankVariant = 1 + aheadVariant;
            rankDropSum += rankVariant - rankControl;
            rankPairs += 1;
            if (rankControl <= TOP_N) {
              topBase += 1;
              if (rankVariant > TOP_N) topLost += 1;
            }
          }
        });
      });
    });

    const meanDelta10 = deltas10.reduce((a, b) => a + b, 0) / deltas10.length;
    const ci = bootstrapCI(deltas10, bootRng);

    results.push({
      method: method,
      variation: variation.name,
      pairsCompared: total,
      meanAbsScoreChange: round3(absSum / total),
      maxAbsScoreChange: round2(absMax),
      pairsChangedPercent: round2((changed / total) * 100),
      meanScoreChangeAt10y: round3(meanDelta10),
      meanScoreChangeAt10yCI95: [round3(ci[0]), round3(ci[1])],
      cutoffAtRiskPairs: atRisk,
      cutoffDroppedPairs: dropped,
      employerMeanRankChangeAt10y: round3(rankDropSum / rankPairs),
      employerTopNBase: topBase,
      employerTopNLost: topLost,
    });
  });
});

// ---------- Save ----------
const dataDir = path.join(__dirname, 'data');
const resultsDir = path.join(__dirname, 'results');
fs.mkdirSync(dataDir, { recursive: true });
fs.mkdirSync(resultsDir, { recursive: true });

fs.writeFileSync(
  path.join(dataDir, 'synthetic-benchmark.json'),
  JSON.stringify(
    {
      note: 'ALL profiles and jobs are SYNTHETIC. They are not real people or real vacancies.',
      seed: SEED,
      referenceDate: REFERENCE_DATE.toISOString(),
      developmentWordings: DEV_WORDINGS,
      heldOutWordings: HELDOUT_WORDINGS,
      jobs: JOBS,
      profiles: PROFILES,
    },
    null,
    2
  )
);

fs.writeFileSync(
  path.join(resultsDir, 'benchmark-career-break.json'),
  JSON.stringify(
    {
      status: 'generated from an actual run of this script',
      generatedAt: new Date().toISOString(),
      nodeVersion: process.version,
      dataNote: 'ALL data is SYNTHETIC.',
      design: {
        seed: SEED,
        referenceDate: REFERENCE_DATE.toISOString(),
        profiles: PROFILES.length,
        jobs: JOBS.length,
        breakYears: BREAK_YEARS,
        cutoff: CUTOFF,
        employerTopN: TOP_N,
        bootstrapResamples: BOOTSTRAP,
        variations: VARIATIONS.map((v) => v.name),
      },
      notes: [
        'recency_baseline_RESEARCH_ONLY is a research comparison whose penalty (10% per year, minimum 40%) was written by the author. Its size is by construction and is not evidence about any real product.',
        'The sentence filter and both sets of wordings were written by the same author. Held-out means unseen by the filter, not independent.',
        'Employer view: one candidate gets break information, all other candidates stay at the no-break version. Ties are not counted as ahead.',
        'Scores are match indicators on a 0 to 100 scale. This is a small synthetic pilot, not evidence about real hiring.',
      ],
      results: results,
    },
    null,
    2
  )
);

// ---------- Print ----------
const fmt = (n) => (n > 0 ? '+' : '') + n;
console.log('Career-break benchmark (ALL data SYNTHETIC)');
console.log(PROFILES.length + ' profiles, ' + JOBS.length + ' jobs, break lengths ' + BREAK_YEARS.join(', ') + ' years, seed ' + SEED + '\n');
console.table(
  results.map((r) => ({
    method: r.method,
    variation: r.variation,
    change10y: fmt(r.meanScoreChangeAt10y) + ' [' + r.meanScoreChangeAt10yCI95[0] + ', ' + r.meanScoreChangeAt10yCI95[1] + ']',
    maxAbs: r.maxAbsScoreChange,
    cutoffDrop: r.cutoffDroppedPairs + '/' + r.cutoffAtRiskPairs,
    rankChange: fmt(r.employerMeanRankChangeAt10y),
    top5Lost: r.employerTopNLost + '/' + r.employerTopNBase,
  }))
);
console.log('\nResults saved to research/results/benchmark-career-break.json');
console.log('Dataset saved to research/data/synthetic-benchmark.json');