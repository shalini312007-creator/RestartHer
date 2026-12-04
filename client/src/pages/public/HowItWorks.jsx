// client/src/pages/public/HowItWorks.jsx
// The factor percentages below must match server/services/matching/matchConfig.js (HYBRID_WEIGHTS).
import { Link } from 'react-router-dom';
import { usePageTitle } from '../../hooks/usePageTitle.js';
import './Info.css';

function HowItWorks() {
  usePageTitle('How it works');

  return (
    <section className="info">
      <div className="container info__inner">
        <div className="info__head">
          <h1>How it works</h1>
          <p className="info__lead">Simple steps for job seekers and for employers.</p>
        </div>

        <div className="info__grid">
          <div className="info__card">
            <h3>For job seekers</h3>
            <ol>
              <li>Create a job-seeker account.</li>
              <li>Add your skills, experience and what you are looking for.</li>
              <li>See jobs ranked for you, with an explanation for each.</li>
              <li>Check your skill gaps and confirm or learn skills.</li>
              <li>Apply, save jobs, and track your applications.</li>
            </ol>
          </div>
          <div className="info__card">
            <h3>For employers</h3>
            <ol>
              <li>Create an employer account.</li>
              <li>Post a job and choose your returning-to-work policy honestly.</li>
              <li>Review applications for your own jobs.</li>
              <li>Update each application's status.</li>
            </ol>
          </div>
        </div>

        <h2>How a match score is made</h2>
        <p>The score combines five things. These are the current settings:</p>
        <table className="info__table">
          <thead>
            <tr><th>Factor</th><th>Weight</th></tr>
          </thead>
          <tbody>
            <tr><td>Required skills you show evidence for</td><td>40%</td></tr>
            <tr><td>Preferred skills</td><td>15%</td></tr>
            <tr><td>Experience relevance</td><td>15%</td></tr>
            <tr><td>Your preferences (work mode, type, location)</td><td>10%</td></tr>
            <tr><td>Text similarity (skills, job titles and target roles against the job)</td><td>20%</td></tr>
          </tbody>
        </table>
        <ul>
          <li>The length of a career break, and any career-break details, are <strong>not</strong> part of the score.</li>
          <li>Free text such as your summary is <strong>not</strong> read by the text-similarity part.</li>
          <li>The weights were chosen by the author and have not been tuned on real hiring data.</li>
          <li>Text similarity measures word overlap, not meaning, and is not proof of qualification.</li>
        </ul>

        <h2>Matched, unconfirmed and not evidenced</h2>
        <ul>
          <li><strong>Matched:</strong> a required skill you have shown evidence for.</li>
          <li><strong>Unconfirmed:</strong> a skill found in your information that you have not yet confirmed.</li>
          <li><strong>Not evidenced:</strong> a skill we could not see. You may still have it. Add it if you do.</li>
        </ul>
        <p>
          Scores are match indicators on a scale of 0 to 100. They are not predictions of whether
          you will be hired, and resume text cannot measure real ability.
        </p>

        <div className="info__actions">
          <Link to="/register" className="info__button">Get started</Link>
          <Link to="/about" className="info__button info__button--outline">About ReStartHer</Link>
        </div>
      </div>
    </section>
  );
}

export default HowItWorks;