// client/src/pages/public/Privacy.jsx
// Plain-language DRAFT describing what the app does today. Not legal advice.
import { Link } from 'react-router-dom';
import { usePageTitle } from '../../hooks/usePageTitle.js';
import { CONTACT_EMAIL, LAST_UPDATED } from '../../constants/siteInfo.js';
import './Info.css';

function Privacy() {
  usePageTitle('Privacy policy');

  return (
    <section className="info">
      <div className="container info__inner">
        <div className="info__head">
          <h1>Privacy policy</h1>
          <p className="info__lead">What ReStartHer collects, why, and who can see it.</p>
        </div>

        <div className="info__note" role="note">
          This is a plain-language draft that describes what the site does today. It is not legal
          advice and should be reviewed before the site is used by real people.
        </div>

        <h2>Who we are</h2>
        <p>
          ReStartHer is a student project. It is not a company.{' '}
          {CONTACT_EMAIL ? (
            <>You can reach us at <a href={'mailto:' + CONTACT_EMAIL}>{CONTACT_EMAIL}</a>.</>
          ) : (
            <>Contact details will be added on the <Link to="/contact">Contact page</Link>.</>
          )}
        </p>

        <h2>What we collect</h2>
        <ul>
          <li><strong>Account:</strong> your name, email address, role (job seeker or employer) and a password. Passwords are stored as one-way hashes, so we cannot read them.</li>
          <li><strong>Job-seeker profile (all optional):</strong> headline, summary, phone number, location, years of experience, skills, work experience, job preferences, and career-break details if you choose to add them.</li>
          <li><strong>Activity:</strong> jobs you save, applications you send (including any cover note) and their status history.</li>
          <li><strong>Employers:</strong> the jobs you post.</li>
          <li><strong>Thunai:</strong> the questions you type are used to give an answer and are not saved in our database.</li>
        </ul>
        <p>We do not collect photographs, and resume upload is not available.</p>

        <h2>What employers can see</h2>
        <ul>
          <li>An employer can see your profile only if you apply to one of their jobs.</li>
          <li>They see your name, email, headline, summary, location, years of experience, skills and work experience.</li>
          <li>Your <strong>phone number is never shown</strong> to employers.</li>
          <li>Your career-break details are shown <strong>only if you choose</strong> to share them, and they are never used to lower a match score.</li>
        </ul>

        <h2>How we use your information</h2>
        <ul>
          <li>To run the site: sign you in, show your profile, and handle saved jobs and applications.</li>
          <li>To match you to jobs, show skill gaps and answer your questions.</li>
          <li>We do not sell your information and we do not show advertising.</li>
          <li>Our research uses <strong>synthetic test data only</strong>. If that ever changes, we will ask for your consent first.</li>
        </ul>

        <h2>Where it is stored</h2>
        <p>
          Your information is stored in a cloud database (MongoDB Atlas). Access is limited by
          login and role checks on the server. No system is perfectly secure, and we cannot
          promise that nothing will ever go wrong.
        </p>

        <h2>Login and cookies</h2>
        <p>
          When you log in, a login token is kept in your browser tab&rsquo;s session storage. It is
          cleared when you close the tab. ReStartHer itself does not set tracking or advertising
          cookies.
        </p>

        <h2>Your choices</h2>
        <ul>
          <li>You can edit your profile, remove saved jobs and withdraw applications at any time.</li>
          <li>You choose whether employers can see your career-break details.</li>
          <li>You can <strong>delete your account yourself</strong> in Account settings. This permanently removes your account, profile, saved jobs and applications. An employer account also deletes its jobs and the applications received for them. This cannot be undone. If an employer has already seen your application, they may have kept their own notes or copies, which we cannot delete.</li>
        </ul>

        <h2>Who this is for</h2>
        <p>ReStartHer is for adults. Please do not register if you are under 18.</p>

        <h2>Changes</h2>
        <p>We may update this page as the site changes. The date below shows the latest update.</p>

        <p className="info__updated">Last updated: {LAST_UPDATED}</p>
      </div>
    </section>
  );
}

export default Privacy;