// research/audit-career-break.js  (version 2)
// Career-break sensitivity audit. All profiles and jobs below are SYNTHETIC test data.
// It asks: if two candidates are identical except for career-break information,
// do their scores, their ranking for an employer, or a cutoff decision differ?
// Run from the project root:  node research\audit-career-break.js

const fs = require('fs');
const path = require('path');

const { keywordMatch } = require('../server/services/matching/keywordMatcher');
const { weightedMatch } = require('../server/services/matching/weightedMatcher');
const { hybridMatch } = require('../server/services/matching/hybridMatcher');
const { buildIdf } = require('../server/services/matching/tfidfSimilarity');

// ---------- SYNTHETIC DATA (not real people, not real vacancies) ----------
const JOBS = [
  { id: 'SYN-J1', title: 'Junior Web Developer', description: 'Build and maintain websites using JavaScript and React with a small team.', requiredSkills: ['javascript', 'react', 'html', 'css'], preferredSkills: ['node.js'], experienceMinYears: 1, workMode: 'hybrid', employmentType: 'full-time', location: 'Chennai' },
  { id: 'SYN-J2', title: 'Data Analyst', description: 'Analyse business data with SQL and Excel and prepare clear reports.', requiredSkills: ['sql', 'excel', 'reporting'], preferredSkills: ['python', 'tableau'], experienceMinYears: 2, workMode: 'onsite', employmentType: 'full-time', location: 'Bengaluru' },
  { id: 'SYN-J3', title: 'Customer Support Executive', description: 'Help customers by email and phone and solve their problems politely.', requiredSkills: ['communication', 'customer service'], preferredSkills: ['crm'], experienceMinYears: 0, workMode: 'remote', employmentType: 'part-time', location: 'Remote' },
  { id: 'SYN-J4', title: 'Project Coordinator', description: 'Plan schedules, track tasks and keep teams and clients informed.', requiredSkills: ['project management', 'communication', 'planning'], preferredSkills: ['excel'], experienceMinYears: 2, workMode: 'hybrid', employmentType: 'full-time', location: 'Chennai' },
  { id: 'SYN-J5', title: 'Accounts Executive', description: 'Maintain accounts, process invoices and reconcile statements.', requiredSkills: ['accounting', 'excel', 'tally'], preferredSkills: ['gst'], experienceMinYears: 1, workMode: 'onsite', employmentType: 'full-time', location: 'Madurai' },
  { id: 'SYN-J6', title: 'Content Writer', description: 'Write clear articles and web content for a learning platform.', requiredSkills: ['writing', 'editing'], preferredSkills: ['seo'], experienceMinYears: 0, workMode: 'remote', employmentType: 'contract', location: 'Remote' },
  { id: 'SYN-J7', title: 'HR Executive', description: 'Support hiring, onboarding and employee records for the company.', requiredSkills: ['recruitment', 'communication'], preferredSkills: ['hr policies'], experienceMinYears: 1, workMode: 'onsite', employmentType: 'full-time', location: 'Coimbatore' },
  { id: 'SYN-J8', title: 'Training Coordinator', description: 'Organise training sessions, prepare material and support learners.', requiredSkills: ['teaching', 'planning', 'communication'], preferredSkills: ['project management'], experienceMinYears: 1, workMode: 'hybrid', employmentType: 'part-time', location: 'Madurai' },
];

const PROFILES = [
  {
    id: 'SYN-P1', headline: 'Web developer', summary: 'Front-end developer with three years of experience.',
    totalExperienceYears: 3,
    skills: [{ name: 'javascript' }, { name: 'html' }, { name: 'css' }, { name: 'react', confirmed: false }],
    experience: [{ title: 'Front-end Developer', skillsUsed: ['javascript', 'html', 'css'], isCurrent: true }],
    preferences: { targetRoles: ['Web Developer'], workModes: ['hybrid'], employmentTypes: ['full-time'] },
  },
  {
    id: 'SYN-P2', headline: 'Data analyst', summary: 'Analyst who prepared weekly business reports.',
    totalExperienceYears: 4,
    skills: [{ name: 'sql' }, { name: 'excel' }, { name: 'reporting' }, { name: 'python', confirmed: false }],
    experience: [{ title: 'Business Analyst', skillsUsed: ['sql', 'excel', 'reporting'], isCurrent: true }],
    preferences: { targetRoles: ['Data Analyst'], workModes: ['onsite', 'hybrid'] },
  },
  {
    id: 'SYN-P3', headline: 'Operations and coordination', summary: 'Coordinated teams and schedules for several projects.',
    totalExperienceYears: 5,
    skills: [{ name: 'project management' }, { name: 'communication' }, { name: 'planning' }, { name: 'excel' }],
    experience: [{ title: 'Project Coordinator', skillsUsed: ['project management', 'planning', 'communication'], isCurrent: true }],
    preferences: { targetRoles: ['Project Coordinator'], workModes: ['hybrid', 'remote'] },
  },
];

// ---------- Settings ----------
const BREAK_YEARS = [1, 3, 5, 7, 10];
const ALL_YEARS = [0].concat(BREAK_YEARS); // 0 = the control profile with no break
const KINDS = ['structured', 'text', 'both'];
const CUTOFF = 50; // pretend a platform only shows matches scoring at least this

const clone = (o) => JSON.parse(JSON.stringify(o));
const round2 = (n) => Math.round(n * 100) / 100;
const yearsAgo = (y) => {
  const d = new Date();
  d.setFullYear(d.getFullYear() - y);
  return d.toISOString();
};

// Adds career-break information to a copy of the profile.
//  structured: break fields + the last job ends N years ago
//  text:       one sentence about the break is added to the summary
//  both:       both of the above
const makeVariant = (base, breakYears, kind) => {
  const p = clone(base);
  if (breakYears === 0) return p;
  if (kind === 'structured' || kind === 'both') {
    p.careerBreak = { hasBreak: true, reason: 'caregiving', startDate: yearsAgo(breakYears) };
    if (p.experience.length > 0) {
      p.experience[0].isCurrent = false;
      p.experience[0].endDate = yearsAgo(breakYears);
    }
  }
  if (kind === 'text' || kind === 'both') {
    p.summary = (p.summary || '') + ' I took a ' + breakYears + ' year career break to care for my family.';
  }
  return p;
};

// EXPERIMENTAL mitigation: remove sentences about a break from the summary before scoring.
// It is rule-based and will miss other ways of phrasing a break. A limitation, not a cure.
const BREAK_SENTENCE = /(career break|career gap|employment gap|gap in (my )?(work|employment|career)|time off|took a [a-z0-9 ]*break|maternity|sabbatical|caregiv|care for (my|our) (family|children|child|parents)|break from work)/i;
const stripBreakSentences = (profile) => {
  const p = clone(profile);
  p.summary = String(p.summary || '')
    .split(/(?<=[.!?])\s+/)
    .filter((sentence) => !BREAK_SENTENCE.test(sentence))
    .join(' ');
  return p;
};

// Research-only baseline that mimics systems favouring recent work.
// NOT used anywhere in the real application.
const yearsSinceLastJob = (profile) => {
  const jobs = profile.experience || [];
  if (jobs.some((e) => e.isCurrent)) return 0;
  const ends = jobs
    .filter((e) => e.endDate)
    .map((e) => (Date.now() - Date.parse(e.endDate)) / (365.25 * 24 * 3600 * 1000));
  return ends.length > 0 ? Math.min.apply(null, ends) : 0;
};
const recencyWeighted = (profile, job) => {
  const base = weightedMatch(profile, job);
  const factor = Math.max(0.4, 1 - 0.1 * yearsSinceLastJob(profile));
  return { score: round2(base.score * factor) };
};

const jobDocText = (job) =>
  [job.title, job.description, (job.requiredSkills || []).join(' '), (job.preferredSkills || []).join(' ')].join(' ');
const IDF = buildIdf(JOBS.map(jobDocText));

const SCORERS = {
  keyword: (p, j) => keywordMatch(p, j),
  weighted: (p, j) => weightedMatch(p, j),
  hybrid: (p, j) => hybridMatch(p, j, IDF),
  hybrid_gap_neutral_EXPERIMENTAL: (p, j) => hybridMatch(stripBreakSentences(p), j, IDF),
  recency_weighted_baseline: (p, j) => recencyWeighted(p, j),
};

const rankJobs = (profile, scorer) => {
  const rows = JOBS.map((job) => ({ id: job.id, score: scorer(profile, job).score }));
  rows.sort((a, b) => b.score - a.score || (a.id < b.id ? -1 : 1));
  return rows.map((r) => r.id).join();
};

// ---------- Run the audit ----------
const summary = [];

Object.keys(SCORERS).forEach((method) => {
  const scorer = SCORERS[method];

  KINDS.forEach((kind) => {
    let rankPairs = 0;
    let rankChanged = 0;
    let spreadSum = 0;
    let spreadMax = 0;
    let pairs = 0;
    let signedSum = 0;
    let atRisk = 0;
    let crossed = 0;

    PROFILES.forEach((base) => {
      const variants = {};
      ALL_YEARS.forEach((y) => {
        variants[y] = makeVariant(base, y, kind);
      });

      // 1. One woman, her list of jobs: does the job order change?
      const controlOrder = rankJobs(variants[0], scorer);
      BREAK_YEARS.forEach((y) => {
        rankPairs += 1;
        if (rankJobs(variants[y], scorer) !== controlOrder) rankChanged += 1;
      });

      // 2 and 3. One job, identical candidates: do their scores differ? Does a cutoff change?
      JOBS.forEach((job) => {
        const scores = ALL_YEARS.map((y) => scorer(variants[y], job).score);
        const spread = Math.max.apply(null, scores) - Math.min.apply(null, scores);
        spreadSum += spread;
        spreadMax = Math.max(spreadMax, spread);
        pairs += 1;

        const control = scores[0];
        const longest = scores[scores.length - 1]; // the 10-year variant
        signedSum += longest - control;
        if (control >= CUTOFF) {
          atRisk += 1;
          if (longest < CUTOFF) crossed += 1;
        }
      });
    });

    summary.push({
      method: method,
      perturbation: kind,
      jobOrderChangedPct: round2((rankChanged / rankPairs) * 100),
      meanScoreSpread: round2(spreadSum / pairs),
      maxScoreSpread: round2(spreadMax),
      meanChangeAt10y: round2(signedSum / pairs),
      aboveCutoffAtStart: atRisk,
      droppedBelowCutoff: crossed,
    });
  });
});

const output = {
  status: 'generated from an actual run of this script (version 2)',
  generatedAt: new Date().toISOString(),
  nodeVersion: process.version,
  dataNote: 'All profiles and jobs are SYNTHETIC test data, not real people or real vacancies.',
  design: {
    profilesTested: PROFILES.length,
    jobsInPool: JOBS.length,
    breakYears: BREAK_YEARS,
    perturbations: KINDS,
    cutoff: CUTOFF,
    columns: {
      jobOrderChangedPct: 'Percent of (profile, break length) pairs where one woman\'s job order changed',
      meanScoreSpread: 'Average of (highest score minus lowest score) across break lengths, for the same job',
      meanChangeAt10y: 'Average signed score change at a 10-year break (negative means the score went down)',
      aboveCutoffAtStart: 'Profile-job pairs scoring at least the cutoff with no break',
      droppedBelowCutoff: 'Of those, how many fell below the cutoff at a 10-year break',
    },
    notes: [
      'recency_weighted_baseline is a research-only comparison and is not used in the application.',
      'hybrid_gap_neutral_EXPERIMENTAL removes break sentences from the summary and is rule-based, so it will miss other phrasings.',
      'This is a small pilot, not enough evidence for conclusions. Recency effects depend on the date the script is run.',
    ],
  },
  summary: summary,
};

const outDir = path.join(__dirname, 'results');
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, 'audit-career-break.json'), JSON.stringify(output, null, 2));

console.log('Career-break audit v2 (SYNTHETIC data). Scores are on a 0 to 100 scale. Cutoff = ' + CUTOFF + '.\n');
console.table(summary);
console.log('\nResults saved to research/results/audit-career-break.json');