// client/src/pages/public/NotFound.jsx
import { Link } from 'react-router-dom';
import { usePageTitle } from '../../hooks/usePageTitle.js';
import './Info.css';

function NotFound() {
  usePageTitle('Page not found');

  return (
    <section className="info">
      <div className="container info__inner">
        <div className="info__head">
          <h1>Page not found</h1>
          <p className="info__lead">We could not find the page you were looking for.</p>
        </div>
        <div className="info__actions">
          <Link to="/" className="info__button">Go to the home page</Link>
          <Link to="/jobs" className="info__button info__button--outline">Browse jobs</Link>
        </div>
      </div>
    </section>
  );
}

export default NotFound;