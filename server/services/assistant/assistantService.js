// server/services/assistant/assistantService.js
// Thunai: a free, rule-based assistant. It is NOT a language model.
// It answers only from ReStartHer's own data and says so when it does not know.
// Fairness rule: it never reads career-break fields or any gender information,
// so its answers cannot change because of them. (The audit scripts will test this.)

const Job = require('../../models/Job');
const Application = require('../../models/Application');
const SavedJob = require('../../models/SavedJob');
const CandidateProfile = require('../../models/CandidateProfile');
const { rankJobsForCandidate } = require('../matching/matchingService');
const { skillGapSummary } = require('../skillGap/skillGapService');
const { HYBRID_WEIGHTS } = require('../matching/matchConfig');
const { detectIntent } = require('./intents');

const NAME = 'Thunai';

const SUGGESTIONS = {
  guest: [
    'How do I log in?',
    'How do I create an account?',
    'What is ReStartHer?',
    'Does a career break lower my match?',
    'Browse jobs',
  ],
  candidate: [
    'Show my top matches',
    'What should I learn first?',
    'Is my profile complete?',
    'My applications',
    'What should I do next?',
  ],
  employer: [
    'How do I post a job?',
    'Applications I received',
    'Does ReStartHer label returnships?',
    'What should I do next?',
  ],
  admin: ['What is ReStartHer?', 'Who are you?'],
};

const STATUS_LABELS = {
  submitted: 'submitted',
  under_review: 'under review',
  shortlisted: 'shortlisted',
  interview: 'at interview stage',
  offered: 'with an offer',
  rejected: 'not selected',
  withdrawn: 'withdrawn',
};

const say = (text, extra) => Object.assign({ reply: text, actions: [], suggestions: [], grounded: false }, extra || {});
const firstName = (user) => String(user.name || '').split(' ')[0];
const roleOf = (user) => (user ? user.role : 'guest');

const needLogin = (what) =>
  say(
    'To ' + what + ', please log in first.\n\n' +
      '1. Click "Login" in the top menu.\n' +
      '2. Enter your email and password.\n' +
      '3. Come back and ask me again.\n\n' +
      'New here? Create an account with "Get Started".',
    { actions: [{ label: 'Log in', to: '/login' }, { label: 'Create an account', to: '/register' }] }
  );

// Returns a reply when the person cannot use a candidate-only feature, otherwise null
const needCandidate = (user, what) => {
  if (!user) return needLogin(what);
  if (user.role !== 'candidate') {
    return say('That is for candidate accounts. You are logged in as ' + user.role + '.');
  }
  return null;
};

const greet = (user) => {
  if (!user) {
    return say(
      "Hello! I'm " + NAME + ', your comeback companion. You are not logged in, so I can explain how ReStartHer works and how to get started.',
      { actions: [{ label: 'Create an account', to: '/register' }, { label: 'Log in', to: '/login' }] }
    );
  }
  if (user.role === 'candidate') {
    return say('Welcome back, ' + firstName(user) + '! I can show your best matches, your skill gaps and your next steps.', {
      actions: [{ label: 'My dashboard', to: '/candidate/dashboard' }],
    });
  }
  if (user.role === 'employer') {
    return say('Welcome back, ' + firstName(user) + '! I can help you post jobs and review applications.', {
      actions: [{ label: 'My dashboard', to: '/employer/dashboard' }],
    });
  }
  return say('Hello, ' + firstName(user) + '. You are logged in as an administrator. I can explain how ReStartHer works.');
};

const HANDLERS = {
  greeting: async (user) => greet(user),

  thanks: async () => say("You're welcome! Ask me anything else about ReStartHer."),

  bye: async () => say('Goodbye, and good luck!'),

  help: async () =>
    say(
      'I can help you with:\n' +
        '• Logging in or creating an account\n' +
        '• Finding jobs and understanding your match score\n' +
        '• Your skill gaps and what to confirm or learn\n' +
        '• Your profile, applications and saved jobs\n' +
        '• Posting jobs and reviewing applications (employers)\n' +
        '• How your privacy is protected\n\n' +
        'I only answer questions about ReStartHer, and I will say so when I am not sure.'
    ),

  who: async () =>
    say(
      "I'm " + NAME + ' (Tamil for "companion"), the helper inside ReStartHer.\n\n' +
        'I am not a person, and I am not an AI language model. I am a rule-based assistant: I answer only from ReStartHer\'s own data and I never guess or invent jobs.'
    ),

  about: async () =>
    say(
      'ReStartHer helps women returning to work after a career break.\n\n' +
        '• It matches you to jobs on your skills and experience, and explains why.\n' +
        '• It shows skill gaps as "not evidenced", never as "you lack this".\n' +
        '• Career-break details are optional and are never used to lower a match.\n' +
        '• You can save jobs, apply, and track your applications.',
      { actions: [{ label: 'Browse jobs', to: '/jobs' }], grounded: true }
    ),

  login_help: async (user) => {
    if (user) return say('You are already logged in as ' + user.name + '.');
    return say(
      'To log in:\n' +
        '1. Click "Login" in the top menu.\n' +
        '2. Enter the email and password you registered with.\n' +
        '3. Click "Log in". You will land on your dashboard.\n\n' +
        "Don't have an account yet? Create one first.",
      { actions: [{ label: 'Log in', to: '/login' }, { label: 'Create an account', to: '/register' }] }
    );
  },

  password: async () =>
    say(
      'Password reset is not built yet (it is planned). For now, please check that you are using the same email and password you registered with.\n\n' +
        'If you still cannot log in, you can create a new account with a different email.',
      { actions: [{ label: 'Log in', to: '/login' }] }
    ),

  register_help: async (user) => {
    if (user) return say('You already have an account, and you are logged in as ' + user.name + '.');
    return say(
      'To create an account:\n' +
        '1. Click "Get Started" in the top menu.\n' +
        '2. Choose "Job seeker" or "Employer".\n' +
        '3. Enter your name, your email, and a password of at least 8 characters with a letter and a number.\n' +
        '4. Click "Create account". You will land on your dashboard.',
      { actions: [{ label: 'Create an account', to: '/register' }] }
    );
  },

  break_fair: async () =>
    say(
      'No. The length of a career break is never part of the match score, and I do not use it in my answers either.\n\n' +
        '• Break details are optional.\n' +
        '• Employers see them only if you choose to share them.\n' +
        '• A skill missing from your profile is shown as "not evidenced", not as something you lack.',
      { actions: [{ label: 'How the score works', to: '/jobs' }], grounded: true }
    ),

  break_story: async () =>
    say(
      'General tips (not personalized) for explaining a break:\n' +
        '1. Keep it short and honest: the dates, and a reason only if you want to share one. You never have to.\n' +
        '2. Mention what you kept up: courses, projects, volunteering, or responsibilities that built skills.\n' +
        '3. Connect it to the role: say which skills you bring to this job.\n' +
        '4. Practice saying it out loud until it feels calm and natural.'
    ),

  privacy: async () =>
    say(
      'How your information is handled:\n' +
        '• Employers can see your profile only if you apply to their job.\n' +
        '• They see your name, email, skills and experience. Your phone number is never shared.\n' +
        '• Your career break is shown to an employer only if you allow it.\n\n' +
        'You can delete your account yourself in Account settings. Resume upload is not available yet.'
    ),

  returnship: async () =>
    say(
      'A returnship is a program for people returning to work after a break.\n\n' +
        'On ReStartHer, only the employer decides how a job is described: "Returnship", "Welcomes career breaks", or "No stated policy". We never label a job for them. In job search you can filter by this policy.',
      { actions: [{ label: 'Browse jobs', to: '/jobs' }], grounded: true }
    ),

  flexibility: async () =>
    say(
      'Right now you can filter jobs by work mode (remote, hybrid, on-site) and by type (including part-time).\n\n' +
        'Searching by hours per week is not available yet. I will not assume what you need: you decide which work mode and type suit you.',
      { actions: [{ label: 'Browse jobs', to: '/jobs' }], grounded: true }
    ),

  salary: async () =>
    say(
      'I do not give salary advice, and I would rather not guess a number for anyone. A salary appears on a job only when the employer chooses to show it.',
      { actions: [{ label: 'Browse jobs', to: '/jobs' }] }
    ),

  why_match: async (user) => {
    const pct = (value) => Math.round(value * 100) + '%';
    let text =
      'Your match score combines five things:\n' +
      '• Required skills you show evidence for: ' + pct(HYBRID_WEIGHTS.requiredSkillCoverage) + '\n' +
      '• Preferred skills: ' + pct(HYBRID_WEIGHTS.preferredSkillOverlap) + '\n' +
      '• Experience relevance: ' + pct(HYBRID_WEIGHTS.experienceRelevance) + '\n' +
      '• Your preferences (work mode, type, location): ' + pct(HYBRID_WEIGHTS.preferenceCompatibility) + '\n' +
      '• Text similarity between your skills, job titles and roles and the job: ' + pct(HYBRID_WEIGHTS.semanticSimilarity) + '\n\n' +
      'The length of a career break is not part of the score. The score is a match indicator, not a prediction of getting hired.';

    if (user && user.role === 'candidate') {
      const ranked = await rankJobsForCandidate(user._id, { method: 'hybrid', limit: 1 });
      if (ranked.results.length > 0) {
        const top = ranked.results[0];
        text +=
          '\n\nFor your top match, ' + top.job.title + ' (' + Math.round(top.match.score) + '%):\n' +
          top.match.explanation.slice(0, 3).map((line) => '• ' + line).join('\n');
      }
      return say(text, { actions: [{ label: 'My dashboard', to: '/candidate/dashboard' }], grounded: true });
    }
    return say(text, { grounded: true });
  },

  find_jobs: async (user) => {
    if (!user) {
      return say(
        'You can browse all open jobs without logging in. To see jobs ranked for you, with an explanation for each, create a candidate account, add your skills, and log in.',
        { actions: [{ label: 'Browse jobs', to: '/jobs' }, { label: 'Create an account', to: '/register' }], grounded: true }
      );
    }
    if (user.role !== 'candidate') {
      return say('Job matching is for candidate accounts. You can still browse the open jobs.', {
        actions: [{ label: 'Browse jobs', to: '/jobs' }],
      });
    }

    const ranked = await rankJobsForCandidate(user._id, { method: 'hybrid', limit: 3 });
    if (ranked.results.length === 0) {
      return say('There are no open jobs to match right now. New jobs appear here as employers publish them.', {
        actions: [{ label: 'Browse jobs', to: '/jobs' }],
        grounded: true,
      });
    }

    const lines = ranked.results.map(
      (r, i) => i + 1 + '. ' + r.job.title + ' at ' + r.job.companyName + ' (' + Math.round(r.match.score) + '% match)'
    );
    const actions = ranked.results
      .map((r) => ({ label: r.job.title, to: '/jobs/' + r.job._id }))
      .concat([{ label: 'See all jobs', to: '/jobs' }]);

    return say(
      'Your top matches right now:\n' + lines.join('\n') +
        '\n\nScores are match indicators, not predictions of hiring success. Adding more skills to your profile improves them.',
      { actions, grounded: true }
    );
  },

  skill_gap: async (user) => {
    const guard = needCandidate(user, 'see your skill gaps');
    if (guard) return guard;

    const summary = await skillGapSummary(user._id);
    if (summary.topGaps.length === 0) {
      return say(
        'I do not see skill gaps right now. This happens when there are no open jobs, or when your profile already covers what they ask for.',
        { actions: [{ label: 'Update my profile', to: '/candidate/profile' }], grounded: true }
      );
    }

    const lines = summary.topGaps
      .slice(0, 3)
      .map((g) => '• ' + g.skill + ' (required in ' + g.jobsRequiring + ' job(s), preferred in ' + g.jobsPreferring + ')');

    return say(
      'Skills worth looking at first:\n' + lines.join('\n') +
        '\n\nThese are skills not evidenced in your profile. You may already have them, so add them if you do. I do not attach course links I have not checked.',
      {
        actions: [
          { label: 'Open my skill gaps', to: '/candidate/skill-gap' },
          { label: 'Update my profile', to: '/candidate/profile' },
        ],
        grounded: true,
      }
    );
  },

  profile_help: async (user) => {
    const guard = needCandidate(user, 'check your profile');
    if (guard) return guard;

    const profile = (await CandidateProfile.findOne({ user: user._id }).lean()) || {};
    const prefs = profile.preferences || {};
    const checks = [
      ['a headline', Boolean(profile.headline)],
      ['a short summary', Boolean(profile.summary)],
      ['at least 3 skills', (profile.skills || []).length >= 3],
      ['your work experience', (profile.experience || []).length > 0],
      ['your target roles', (prefs.targetRoles || []).length > 0],
      ['your preferred work modes', (prefs.workModes || []).length > 0],
    ];
    const done = checks.filter((c) => c[1]).length;
    const missing = checks.filter((c) => !c[1]).map((c) => '• ' + c[0]);

    let text = 'Your profile has ' + done + ' of ' + checks.length + ' sections filled in.';
    if (missing.length > 0) {
      text += '\n\nStill to add:\n' + missing.join('\n');
    } else {
      text += ' Nice work!';
    }
    text += '\n\nCareer-break details are optional, so they are not counted.';

    return say(text, { actions: [{ label: 'Update my profile', to: '/candidate/profile' }], grounded: true });
  },

  applications: async (user) => {
    const guard = needCandidate(user, 'see your applications');
    if (guard) return guard;

    const apps = await Application.find({ candidate: user._id }).select('status').lean();
    if (apps.length === 0) {
      return say('You have not applied to any jobs yet.', {
        actions: [{ label: 'Browse jobs', to: '/jobs' }],
        grounded: true,
      });
    }

    const counts = {};
    apps.forEach((a) => {
      counts[a.status] = (counts[a.status] || 0) + 1;
    });
    const parts = Object.keys(counts).map((s) => counts[s] + ' ' + (STATUS_LABELS[s] || s));

    return say('You have ' + apps.length + ' application(s): ' + parts.join(', ') + '.', {
      actions: [{ label: 'My applications', to: '/candidate/applications' }],
      grounded: true,
    });
  },

  saved: async (user) => {
    const guard = needCandidate(user, 'see your saved jobs');
    if (guard) return guard;

    const count = await SavedJob.countDocuments({ candidate: user._id });
    return say(
      count === 0
        ? 'You have no saved jobs yet. Open a job and click "Save job" to keep it for later.'
        : 'You have ' + count + ' saved job(s). Jobs that are closed or removed are hidden from the list.',
      { actions: [{ label: 'Saved jobs', to: '/candidate/saved-jobs' }], grounded: true }
    );
  },

  employer_post: async (user) => {
    if (!user) {
      return say(
        'To post a job you need an employer account:\n' +
          '1. Click "Get Started" and choose "Employer".\n' +
          '2. Create the account and log in.\n' +
          '3. On your dashboard, click "Post a job".\n\n' +
          'You choose the returning-to-work policy for each job. We never choose it for you.',
        { actions: [{ label: 'Create an account', to: '/register' }, { label: 'Log in', to: '/login' }] }
      );
    }
    if (user.role !== 'employer') {
      return say('Posting jobs is for employer accounts. You are logged in as ' + user.role + '.');
    }
    return say(
      'To post a job:\n' +
        '1. Open "Post a job" below.\n' +
        '2. Fill in the role, skills, location and work mode (the description needs at least 30 characters).\n' +
        '3. Choose your returning-to-work policy honestly: Returnship, Welcomes career breaks, or No stated policy.\n' +
        '4. Set the status to "Published" so candidates can see it.',
      { actions: [{ label: 'Post a job', to: '/employer/jobs/new' }, { label: 'My dashboard', to: '/employer/dashboard' }] }
    );
  },

  employer_apps: async (user) => {
    if (!user) return needLogin('see applications');
    if (user.role !== 'employer') {
      return say('That is for employer accounts. You are logged in as ' + user.role + '.');
    }

    const jobs = await Job.countDocuments({ employer: user._id });
    const total = await Application.countDocuments({ employer: user._id });
    const fresh = await Application.countDocuments({ employer: user._id, status: 'submitted' });

    if (jobs === 0) {
      return say('You have not posted a job yet, so there are no applications.', {
        actions: [{ label: 'Post a job', to: '/employer/jobs/new' }],
        grounded: true,
      });
    }
    return say(
      'You have ' + jobs + ' job(s) and ' + total + ' application(s) in total. ' + fresh + ' of them are waiting for your review.',
      { actions: [{ label: 'My dashboard', to: '/employer/dashboard' }], grounded: true }
    );
  },

  next_step: async (user) => {
    if (!user) {
      return say(
        'Here is how to start:\n1. Create an account (choose Job seeker or Employer).\n2. Add your skills and preferences to your profile.\n3. Browse jobs and see how well they match you.',
        { actions: [{ label: 'Create an account', to: '/register' }, { label: 'Browse jobs', to: '/jobs' }] }
      );
    }

    if (user.role === 'employer') {
      const jobs = await Job.find({ employer: user._id }).select('status').lean();
      const steps = [];
      if (jobs.length === 0) {
        steps.push({ text: 'Post your first job.', label: 'Post a job', to: '/employer/jobs/new' });
      } else {
        if (jobs.some((j) => j.status === 'draft')) {
          steps.push({ text: 'Publish your draft job so candidates can see it.', label: 'My jobs', to: '/employer/dashboard' });
        }
        const fresh = await Application.countDocuments({ employer: user._id, status: 'submitted' });
        if (fresh > 0) {
          steps.push({ text: 'Review ' + fresh + ' new application(s).', label: 'My jobs', to: '/employer/dashboard' });
        }
        if (steps.length === 0) {
          steps.push({ text: 'Everything looks up to date. Check your jobs when new applications arrive.', label: 'My jobs', to: '/employer/dashboard' });
        }
      }
      return say('Here is what I suggest next:\n' + steps.map((s, i) => i + 1 + '. ' + s.text).join('\n'), {
        actions: steps.map((s) => ({ label: s.label, to: s.to })),
        grounded: true,
      });
    }

    if (user.role !== 'candidate') {
      return say('As an administrator there is nothing for me to guide you through yet.');
    }

    const profile = (await CandidateProfile.findOne({ user: user._id }).lean()) || {};
    const prefs = profile.preferences || {};
    const appCount = await Application.countDocuments({ candidate: user._id });
    const steps = [];

    if ((profile.skills || []).length < 3) {
      steps.push({ text: 'Add at least 3 skills to your profile, so your matches become meaningful.', label: 'Update my profile', to: '/candidate/profile' });
    }
    if ((prefs.targetRoles || []).length === 0 || (prefs.workModes || []).length === 0) {
      steps.push({ text: 'Choose the roles and work modes you want. It is your choice, and I never assume.', label: 'Update my profile', to: '/candidate/profile' });
    }
    if (appCount === 0) {
      steps.push({ text: 'Review your top matches and apply to one that fits.', label: 'My matches', to: '/candidate/dashboard' });
    } else {
      steps.push({ text: 'Check where your applications stand.', label: 'My applications', to: '/candidate/applications' });
    }
    steps.push({ text: 'Look at your skill gaps to see what to confirm or learn.', label: 'My skill gaps', to: '/candidate/skill-gap' });

    const top = steps.slice(0, 3);
    return say('Here is what I suggest next:\n' + top.map((s, i) => i + 1 + '. ' + s.text).join('\n'), {
      actions: top.map((s) => ({ label: s.label, to: s.to })),
      grounded: true,
    });
  },
};

const fallback = () =>
  say(
    "I'm not sure I understood that, and I would rather say so than guess. I can only answer questions about ReStartHer. Try one of the questions below, or ask for help."
  );

const finish = (user, intent, result) => {
  const out = Object.assign({}, result);
  if (!out.suggestions || out.suggestions.length === 0) {
    out.suggestions = SUGGESTIONS[roleOf(user)] || SUGGESTIONS.guest;
  }
  return Object.assign({ name: NAME, intent: intent || 'unknown' }, out);
};

const answer = async (message, user) => {
  const intent = detectIntent(message);
  const handler = intent ? HANDLERS[intent] : null;
  const result = handler ? await handler(user) : fallback();
  return finish(user, intent, result);
};

const start = async (user) => finish(user, 'greeting', greet(user));

module.exports = { answer, start, NAME };