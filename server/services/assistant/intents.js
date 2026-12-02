// server/services/assistant/intents.js
// Works out what the person is asking, using keyword phrases (rule-based, no AI model).
// Order matters: more specific intents come first, and ties go to the earlier one.

const normalize = (text) =>
  ' ' +
  String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim() +
  ' ';

const INTENTS = [
  { name: 'password', weight: 1.2, keys: ['forgot password', 'reset password', 'forgot my password', 'lost password', 'password reset'] },
  { name: 'login_help', keys: ['login', 'log in', 'sign in', 'signin'] },
  { name: 'register_help', keys: ['register', 'sign up', 'signup', 'create account', 'create an account', 'new account', 'join', 'get started', 'registration'] },
  { name: 'who', keys: ['who are you', 'your name', 'what are you', 'are you a bot', 'are you human', 'are you ai', 'what is thunai', 'thunai'] },
  { name: 'about', keys: ['what is restarther', 'about restarther', 'what is this', 'what do you do', 'how does it work', 'how it works', 'tell me about this'] },
  { name: 'break_story', keys: ['explain my career break', 'explain my break', 'explain the gap', 'explain my gap', 'explain gap', 'interview', 'interview tips', 'tell them about my break'] },
  { name: 'break_fair', keys: ['career break', 'career gap', 'employment gap', 'resume gap', 'gap in my resume', 'break lower', 'lower my match', 'penalize', 'penalise', 'discriminate', 'discrimination', 'unfair', 'fair', 'bias', 'biased'] },
  { name: 'privacy', keys: ['privacy', 'private', 'who can see', 'data safe', 'my data', 'phone number', 'resume', 'cv', 'delete my data', 'delete account'] },
  { name: 'returnship', keys: ['returnship', 'returnships', 'label', 'labelled', 'labeled'] },
  { name: 'flexibility', keys: ['part time', 'flexible', 'flexibility', 'remote', 'work from home', 'wfh', 'hours', 'school hours', '20 hours', 'hybrid', 'work mode'] },
  { name: 'salary', keys: ['salary', 'pay', 'negotiate', 'negotiation', 'how much', 'ctc', 'package', 'lpa'] },
  { name: 'why_match', keys: ['why match', 'why this job', 'why this match', 'match score', 'my score', 'how is score', 'how is my score', 'how does matching work', 'how matching works', 'explain score', 'explain match', 'explain my match', 'what does score mean', 'score'] },
  { name: 'skill_gap', keys: ['learn', 'what should i learn', 'learn first', 'skill gap', 'skill gaps', 'missing skills', 'upskill', 'improve my matches', 'course', 'courses', 'roadmap', 'what skills'] },
  { name: 'profile_help', keys: ['profile', 'complete profile', 'profile complete', 'add skills', 'my skills', 'update profile', 'my experience'] },
  { name: 'employer_apps', keys: ['applications received', 'applications i received', 'received applications', 'who applied', 'candidates applied', 'shortlist', 'shortlisted candidates', 'view applicants', 'applicants'] },
  { name: 'applications', keys: ['my applications', 'applications', 'application status', 'applied', 'withdraw', 'track application', 'track my applications'] },
  { name: 'saved', keys: ['saved jobs', 'save job', 'save a job', 'bookmark', 'bookmarks', 'saved'] },
  { name: 'employer_post', keys: ['post a job', 'post job', 'hire', 'hiring', 'employer', 'employers', 'create job', 'list a job', 'publish job'] },
  { name: 'find_jobs', keys: ['find job', 'find jobs', 'find a job', 'search job', 'search jobs', 'browse jobs', 'jobs', 'job openings', 'openings', 'vacancies', 'recommended jobs', 'recommend', 'suggest jobs', 'top matches', 'my matches', 'show matches', 'best jobs', 'jobs for me'] },
  { name: 'next_step', weight: 1.1, keys: ['what next', 'what should i do', 'next step', 'where do i start', 'where to start', 'guide me', 'directions', 'what to do next'] },
  { name: 'help', weight: 0.8, keys: ['help', 'what can you do', 'options', 'menu'] },
  { name: 'thanks', weight: 0.5, keys: ['thanks', 'thank you', 'thx'] },
  { name: 'bye', weight: 0.5, keys: ['bye', 'goodbye'] },
  { name: 'greeting', weight: 0.5, keys: ['hello', 'hi', 'hey', 'hii', 'vanakkam', 'good morning', 'good afternoon', 'good evening'] },
];

// Normalize every key once
const PREPARED = INTENTS.map((intent) => ({
  name: intent.name,
  weight: intent.weight || 1,
  keys: intent.keys.map(normalize),
}));

const detectIntent = (message) => {
  const text = normalize(message);
  let best = null;
  let bestScore = 0;

  PREPARED.forEach((intent) => {
    let score = 0;
    intent.keys.forEach((key) => {
      if (text.includes(key)) {
        score += key.trim().split(' ').length * intent.weight;
      }
    });
    if (score > bestScore) {
      best = intent.name;
      bestScore = score;
    }
  });

  return best;
};

module.exports = { detectIntent };