// client/src/pages/public/About.jsx
import { Link } from 'react-router-dom';
import { usePageTitle } from '../../hooks/usePageTitle.js';
import './Info.css';

function About() {
  usePageTitle('About');

  return (
    <section className="info">
      <div className="container info__inner">
        <div className="info__head">
          <h1>About ReStartHer</h1>
          <p className="info__lead">Restart your career. Rediscover your potential.</p>
        </div>

        <h2>The problem</h2>
        <p>
          Many women return to work after time away for family, caregiving, health, study or
          relocation. Finding suitable roles, explaining past experience and knowing what to learn
          next can be hard. Many job searches match on keywords, and often do not explain why a job
          is relevant or what to learn before applying.
        </p>

        <h2>What ReStartHer does</h2>
        <ul>
          <li>Matches your skills and experience to open jobs and explains each match.</li>
          <li>Shows skills you have not evidenced as "not evidenced" or "unconfirmed", never as "you lack this".</li>
          <li>Makes career-break details optional. The length of a break is never used to lower a match.</li>
          <li>Lets employers post roles and say honestly whether a job is a returnship, welcomes career breaks, or has no stated policy.</li>
          <li>Includes Thunai, a rule-based helper that answers questions about the site.</li>
        </ul>

        <h2>What ReStartHer is not</h2>
        <div className="info__card">
          <ul>
            <li>It is a <strong>student project</strong>, not a company or a recruitment agency.</li>
            <li>Match scores are indicators, not predictions of whether you will be hired.</li>
            <li>We have <strong>not verified</strong> any employer. A job being listed is not an endorsement.</li>
            <li>Any test data on the site is labelled as test data.</li>
            <li>Thunai is not an AI language model and does not give legal, financial or career guarantees.</li>
          </ul>
        </div>

        <h2>A research project too</h2>
        <p>
          ReStartHer is also being developed as a research study on explainable job matching and on
          whether career-break information changes match scores. The fairness checks so far use
          synthetic test data only, and no results about real hiring are claimed. Real user data is
          not used for research.
        </p>

        <div className="info__actions">
          <Link to="/how-it-works" className="info__button">How it works</Link>
          <Link to="/jobs" className="info__button info__button--outline">Browse jobs</Link>
        </div>
      </div>
    </section>
  );
}

export default About;