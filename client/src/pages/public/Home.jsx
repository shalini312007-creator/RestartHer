// client/src/pages/public/Home.jsx
import { Link } from 'react-router-dom';
import {
  ClipboardList,
  Compass,
  Rocket,
  Search,
  Target,
  HeartHandshake,
  Lock,
  Building2,
} from 'lucide-react';
import HeroIllustration from '../../components/HeroIllustration.jsx';
import './Home.css';

const steps = [
  {
    icon: ClipboardList,
    title: 'Assess Skills',
    text: 'Add your experience and skills. A skill you have not listed is shown as unconfirmed, never as missing.',
  },
  {
    icon: Compass,
    title: 'Discover Opportunities',
    text: 'See jobs ranked for you, with a clear explanation of why each one matches.',
  },
  {
    icon: Rocket,
    title: 'Restart Your Career',
    text: 'Follow your skill-gap report, apply, and track every application in one place.',
  },
];

const features = [
  {
    icon: Search,
    title: 'Explainable matching',
    text: 'Every recommendation shows matched skills, what is unconfirmed, and why the job was suggested.',
  },
  {
    icon: Target,
    title: 'Skill-gap guidance',
    text: 'Know which skills to confirm or learn first, prioritised by what each job asks for.',
  },
  {
    icon: HeartHandshake,
    title: 'Career-break friendly',
    text: 'Break details are optional, and the length of a break is never used to lower a match.',
  },
  {
    icon: Lock,
    title: 'Private by design',
    text: 'You choose what employers can see. Your phone number is never shared.',
  },
];

function Home() {
  return (
    <>
      <section className="hero">
        <div className="container hero__inner">
          <div className="hero__text">
            <span className="hero__eyebrow">For women returning to work</span>
            <h1>Restart Your Career. Rediscover Your Potential.</h1>
            <p className="hero__lead">
              Your experience still counts. ReStartHer shows you roles that fit your skills,
              explains why, and tells you what to learn next.
            </p>
            <div className="hero__actions">
              <Link to="/jobs" className="btn btn--primary">Find Your Next Opportunity</Link>
              <Link to="/register" className="btn btn--outline">Hire Career Returners</Link>
            </div>
          </div>
          <div className="hero__visual">
            <HeroIllustration />
          </div>
        </div>
      </section>

      <section className="section container">
        <h2 className="section__title">How it works</h2>
        <p className="section__sub">Three simple steps, built around what you already know.</p>
        <div className="grid grid--3">
          {steps.map((s, i) => (
            <article className="card card--step" key={s.title}>
              <span className="card__num">{i + 1}</span>
              <span className="icon-badge"><s.icon size={24} aria-hidden="true" /></span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="section section--tint">
        <div className="container">
          <h2 className="section__title">Built to be fair and clear</h2>
          <p className="section__sub">No black box. You can see how every match is made.</p>
          <div className="grid grid--4">
            {features.map((f) => (
              <article className="card" key={f.title}>
                <span className="icon-badge icon-badge--accent">
                  <f.icon size={22} aria-hidden="true" />
                </span>
                <h3>{f.title}</h3>
                <p>{f.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section container">
        <div className="employer">
          <span className="icon-badge icon-badge--light">
            <Building2 size={26} aria-hidden="true" />
          </span>
          <div className="employer__text">
            <h2>Hiring? Create a genuinely inclusive opportunity.</h2>
            <p>
              Post a role and state your policy: a returnship, open to career breaks, or no
              stated policy. We never label a job as a returnship for you.
            </p>
          </div>
          <Link to="/register" className="btn btn--primary">Post a job</Link>
        </div>
      </section>
    </>
  );
}

export default Home;