// client/src/pages/public/Home.jsx
// Landing page. No invented statistics, testimonials, logos or vacancies.

import { Link } from 'react-router-dom';
import {
  ClipboardList,
  Compass,
  Rocket,
  Building2,
  Check,
  X,
  ArrowRight,
  Wallet,
  Clock,
  MessageCircle,
  Lightbulb,
} from 'lucide-react';
import HeroIllustration from '../../components/HeroIllustration.jsx';
import './Home.css';

const STEPS = [
  {
    icon: ClipboardList,
    title: 'Assess your skills',
    text: 'Add your experience and skills. A skill you have not listed is shown as unconfirmed, never as missing.',
  },
  {
    icon: Compass,
    title: 'Discover opportunities',
    text: 'See jobs ranked for you, with a clear explanation of why each one matches.',
  },
  {
    icon: Rocket,
    title: 'Restart your career',
    text: 'Follow your skill-gap report, apply, and track every application in one place.',
  },
];

const HOME_SKILLS = [
  { icon: Wallet, title: 'Budgeting and planning', text: 'Managing a household budget' },
  { icon: Clock, title: 'Time management', text: 'Juggling many schedules at once' },
  { icon: MessageCircle, title: 'Communication', text: 'Coordinating with schools, doctors and family' },
  { icon: Lightbulb, title: 'Problem solving', text: 'Handling the unexpected, calmly' },
];

const WE_DO = [
  'Match you on skills and experience',
  'Explain every recommendation',
  'Keep career-break details optional',
  'Let you correct and confirm your own skills',
];

const WE_NEVER = [
  'Lower a match because of a break',
  'Judge you by age, family status or a photo',
  'Show your phone number to employers',
  'Label a job a returnship on an employer’s behalf',
];

function Home() {
  return (
    <>
      <section className="h-hero">
        <div className="container h-hero__inner">
          <div>
            <span className="h-eyebrow">For women returning to work</span>
            <h1 className="h-hero__title">
              You never stopped being capable.
              <br />
              <em>You&rsquo;re ready to rise again.</em>
            </h1>
            <p className="h-hero__lead">
              Raised a family, cared for parents, recovered, studied or relocated? That is real
              experience. ReStartHer matches you to roles on your skills, shows you why, and
              guides your next step.
            </p>
            <div className="h-actions">
              <Link to="/jobs" className="h-btn h-btn--primary">
                Find your next opportunity <ArrowRight size={18} aria-hidden="true" />
              </Link>
              <Link to="/register" className="h-btn h-btn--outline">Hire career returners</Link>
            </div>
            <ul className="h-points">
              <li><Check size={16} aria-hidden="true" /> Explainable matches</li>
              <li><Check size={16} aria-hidden="true" /> Break details optional</li>
              <li><Check size={16} aria-hidden="true" /> Ask Thunai anytime</li>
            </ul>
          </div>
          <div className="h-hero__visual">
            <HeroIllustration />
          </div>
        </div>
      </section>

      <section className="h-section container">
        <div className="h-promise">
          <div>
            <span className="h-kicker">Our promise</span>
            <h2 className="h-title">A career break is not a gap in your ability.</h2>
            <p className="h-muted">
              Many hiring tools quietly punish time away. ReStartHer is built the other way
              round: your skills are what we look at, and you stay in control of the rest.
            </p>
          </div>
          <div className="h-lists">
            <div className="h-listcard h-listcard--yes">
              <h3>What we do</h3>
              <ul>
                {WE_DO.map((text) => (
                  <li key={text}><Check size={18} aria-hidden="true" /> {text}</li>
                ))}
              </ul>
            </div>
            <div className="h-listcard h-listcard--no">
              <h3>What we never do</h3>
              <ul>
                {WE_NEVER.map((text) => (
                  <li key={text}><X size={18} aria-hidden="true" /> {text}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="h-section h-section--tint">
        <div className="container">
          <span className="h-kicker h-center">Skills you may already have</span>
          <h2 className="h-title h-center">Running a home or caring for family is real work.</h2>
          <p className="h-muted h-center h-narrow">
            Here are examples of experience you can add to your profile, if it applies to you.
            Every comeback is different: family, health, study, relocation or something else.
            You decide what to add. Nothing is added for you.
          </p>
          <div className="h-grid h-grid--4">
            {HOME_SKILLS.map((s) => (
              <article className="h-card" key={s.title}>
                <span className="h-badge"><s.icon size={22} aria-hidden="true" /></span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </article>
            ))}
          </div>

          <div className="h-ready">
            <h2>Ready to restart?</h2>
            <p>Create your profile, add your skills, and see how they match open roles.</p>
            <Link to="/register" className="h-btn h-btn--primary">Create your profile</Link>
          </div>
        </div>
      </section>

      <section className="h-section container">
        <span className="h-kicker h-center">How it works</span>
        <h2 className="h-title h-center">Three steps, built around what you already know</h2>
        <div className="h-grid h-grid--3">
          {STEPS.map((s, i) => (
            <article className="h-card h-card--step" key={s.title}>
              <span className="h-card__num">{i + 1}</span>
              <span className="h-badge"><s.icon size={24} aria-hidden="true" /></span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="h-section container">
        <div className="h-thunai">
          <span className="h-badge h-badge--accent"><MessageCircle size={24} aria-hidden="true" /></span>
          <div>
            <h2>Questions? Ask Thunai.</h2>
            <p>
              Thunai is your comeback companion, and it is a rule-based helper, not an AI language
              model. It answers only from ReStartHer and tells you when it is not sure. Use the
              &ldquo;Ask Thunai&rdquo; button at the top of the page.
            </p>
          </div>
        </div>
      </section>

      <section className="container h-employer-wrap">
        <div className="h-employer">
          <span className="h-badge h-badge--light"><Building2 size={26} aria-hidden="true" /></span>
          <div className="h-employer__text">
            <h2>Hiring? Create a genuinely inclusive opportunity.</h2>
            <p>
              Post a role and state your policy: a returnship, open to career breaks, or no stated
              policy. Only what you state is shown.
            </p>
          </div>
          <Link to="/register" className="h-btn h-btn--accent">Post a job</Link>
        </div>
      </section>
    </>
  );
}

export default Home;