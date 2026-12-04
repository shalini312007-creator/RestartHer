// client/src/components/Footer.jsx
import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import './Footer.css';

function Footer() {
  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  return (
    <footer className="footer">
      <div className="footer__trust">
        <div className="container footer__trust-inner">
          <ShieldCheck size={22} aria-hidden="true" />
          <p>
          Your phone number is never shared with employers. Career-break details are optional and
            are never used to lower a job match.
          </p>
        </div>
      </div>

      <div className="container footer__main">
        <div className="footer__about">
          <Link to="/" className="footer__brand">
            Re<span>Start</span>Her
          </Link>
          <p className="footer__tagline">Restart Your Career. Rediscover Your Potential.</p>
          <p className="footer__text">
            Skill-aware job matching and skill-gap guidance for women returning to work.
          </p>
        </div>

        <nav className="footer__col" aria-label="Explore">
          <h3>Explore</h3>
          <Link to="/jobs">Browse jobs</Link>
          <Link to="/how-it-works">How it works</Link>
          <Link to="/career-resources">Career resources</Link>
          <Link to="/about">About us</Link>
        </nav>

        <nav className="footer__col" aria-label="For candidates">
          <h3>For candidates</h3>
          <Link to="/register">Create a profile</Link>
          <Link to="/login">Log in</Link>
        </nav>

        <nav className="footer__col" aria-label="For employers">
          <h3>For employers</h3>
          <Link to="/register">Hire career returners</Link>
          <Link to="/login">Employer login</Link>
        </nav>

        <nav className="footer__col" aria-label="Support">
          <h3>Support</h3>
          <Link to="/contact">Contact</Link>
          <Link to="/privacy">Privacy policy</Link>
          <Link to="/terms">Terms of use</Link>
        </nav>
      </div>

      <div className="footer__bottom">
        <div className="container footer__bottom-inner">
          <small>&copy; {new Date().getFullYear()} ReStartHer. All rights reserved.</small>
          <button type="button" className="footer__top" onClick={scrollToTop}>
            Back to top
          </button>
        </div>
      </div>
    </footer>
  );
}

export default Footer;