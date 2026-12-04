// client/src/pages/public/Contact.jsx
// Shows the contact email from constants/siteInfo.js. No form, so no data is collected here.
import { usePageTitle } from '../../hooks/usePageTitle.js';
import { CONTACT_EMAIL } from '../../constants/siteInfo.js';
import './Info.css';

function Contact() {
  usePageTitle('Contact');

  return (
    <section className="info">
      <div className="container info__inner">
        <div className="info__head">
          <h1>Contact</h1>
          <p className="info__lead">Questions, problems or feedback? We would like to hear from you.</p>
        </div>

        <div className="info__card">
          <h3>Email</h3>
          {CONTACT_EMAIL ? (
            <p><a href={'mailto:' + CONTACT_EMAIL}>{CONTACT_EMAIL}</a></p>
          ) : (
            <p>Contact details are coming soon.</p>
          )}
          <p>ReStartHer is a student project, so replies may take a few days.</p>
        </div>

        <h2>Useful to include</h2>
        <ul>
          <li>What you were trying to do and what happened.</li>
          <li>The page you were on.</li>
          <li>For account deletion requests: the email address of the account.</li>
        </ul>

        <div className="info__note" role="note">
          Never send your password, bank details or identity documents by email.
        </div>
      </div>
    </section>
  );
}

export default Contact;