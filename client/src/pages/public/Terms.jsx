// client/src/pages/public/Terms.jsx
// Plain-language DRAFT. Not legal advice.
import { Link } from 'react-router-dom';
import { usePageTitle } from '../../hooks/usePageTitle.js';
import { LAST_UPDATED } from '../../constants/siteInfo.js';
import './Info.css';

function Terms() {
  usePageTitle('Terms of use');

  return (
    <section className="info">
      <div className="container info__inner">
        <div className="info__head">
          <h1>Terms of use</h1>
          <p className="info__lead">Simple rules for using ReStartHer.</p>
        </div>

        <div className="info__note" role="note">
          This is a plain-language draft, not legal advice. It should be reviewed before the site is
          used by real people.
        </div>

        <h2>1. About the service</h2>
        <p>
          ReStartHer is a student project that helps people returning to work find jobs and
          understand their skills. It is provided &ldquo;as is&rdquo;, and features may change or
          stop. It is not a recruitment agency and does not employ anyone.
        </p>

        <h2>2. Your account</h2>
        <ul>
          <li>Give accurate information and keep your password private.</li>
          <li>You are responsible for what happens under your account.</li>
          <li>You must be 18 or older.</li>
        </ul>

        <h2>3. Matches, skill gaps and Thunai</h2>
        <ul>
          <li>Match scores and skill gaps are indicators only. They do not predict whether you will be hired and do not measure real ability.</li>
          <li>Thunai is a rule-based helper, not a person or an AI language model. It may not understand every question.</li>
          <li>Nothing on the site is legal, financial or career advice.</li>
        </ul>

        <h2>4. Job seekers</h2>
        <ul>
          <li>Information you add should be true.</li>
          <li>When you apply, the employer can see the profile details described in the <Link to="/privacy">Privacy policy</Link>.</li>
          <li>Some jobs link to another website. Applying there is governed by that website.</li>
        </ul>

        <h2>5. Employers</h2>
        <ul>
          <li>Only post real jobs you are authorised to offer, with honest details.</li>
          <li>Choose your returning-to-work policy truthfully. Only what you state is shown.</li>
          <li>We have not verified employers, and a listing is not an endorsement.</li>
          <li>Use candidate information only to consider their application.</li>
        </ul>

        <h2>6. Not allowed</h2>
        <ul>
          <li>Fake or misleading jobs, or collecting money or personal documents from applicants.</li>
          <li>Harassing, deceiving or discriminating against other people.</li>
          <li>Copying data from the site in bulk, or trying to break or bypass its security.</li>
          <li>Uploading anything unlawful.</li>
        </ul>

        <h2>7. Suspending accounts and removing content</h2>
        <p>We may remove content or suspend accounts that break these terms.</p>

        <h2>8. No guarantees</h2>
        <p>
          We do not promise that the site will always work, be error-free, or lead to a job.
          To the extent the law allows, we are not responsible for losses that come from using the
          site.
        </p>

        <h2>9. Changes</h2>
        <p>We may update these terms. Continuing to use the site means you accept the updated terms.</p>

        <p className="info__updated">Last updated: {LAST_UPDATED}</p>
      </div>
    </section>
  );
}

export default Terms;