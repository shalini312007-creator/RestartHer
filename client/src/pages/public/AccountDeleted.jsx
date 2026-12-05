// client/src/pages/public/AccountDeleted.jsx
import { Link } from 'react-router-dom';
import { usePageTitle } from '../../hooks/usePageTitle.js';
import './Info.css';

function AccountDeleted() {
  usePageTitle('Account deleted');

  return (
    <section className="info">
      <div className="container info__inner">
        <div className="info__head">
          <h1>Your account has been deleted</h1>
          <p className="info__lead">Your account and its data have been removed from ReStartHer.</p>
        </div>
        <p>
          Thank you for trying ReStartHer. You are welcome to create a new account at any time.
        </p>
        <div className="info__actions">
          <Link to="/" className="info__button">Go to the home page</Link>
        </div>
      </div>
    </section>
  );
}

export default AccountDeleted;