// client/src/components/Navbar.jsx
import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import { useAuth } from '../hooks/useAuth.js';
import ChatAssistant from './ChatAssistant.jsx';
import './Navbar.css';

function Navbar() {
  const [open, setOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const accountRef = useRef(null);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const closeAll = () => {
    setOpen(false);
    setAccountOpen(false);
  };

  // Close menus when the page changes
  useEffect(() => {
    closeAll();
  }, [location.pathname]);

  // Close the account menu when clicking outside it
  useEffect(() => {
    const handleClick = (e) => {
      if (accountRef.current && !accountRef.current.contains(e.target)) {
        setAccountOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleLogout = () => {
    logout();
    closeAll();
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="container navbar__inner">
        <Link to="/" className="navbar__brand">
          Re<span>Start</span>Her
        </Link>

        <button
          type="button"
          className="navbar__toggle"
          aria-label="Toggle menu"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? 'Close' : 'Menu'}
        </button>

        <nav className={'navbar__links' + (open ? ' navbar__links--open' : '')}>
          <NavLink to="/" end>Home</NavLink>
          <NavLink to="/jobs">Jobs</NavLink>

          {user ? (
            <>
              <NavLink to="/dashboard">Dashboard</NavLink>

              <div className="account" ref={accountRef}>
                <button
                  type="button"
                  className="account__btn"
                  aria-haspopup="true"
                  aria-expanded={accountOpen}
                  onClick={() => setAccountOpen(!accountOpen)}
                >
                  Hi, {user.name.split(' ')[0]}
                  <ChevronDown size={16} aria-hidden="true" />
                </button>

                {accountOpen && (
                  <div className="account__menu">
                    {user.role === 'candidate' && (
                      <>
                        <Link to="/candidate/profile">My profile</Link>
                        <Link to="/candidate/skill-gap">Skill gaps</Link>
                        <Link to="/candidate/saved-jobs">Saved jobs</Link>
                        <Link to="/candidate/applications">My applications</Link>
                      </>
                    )}
                                        <Link to="/account/settings">Account settings</Link>
                    <button type="button" onClick={handleLogout}>Log out</button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <NavLink to="/about">About</NavLink>
              <NavLink to="/login">Login</NavLink>
              <Link to="/register" className="navbar__cta">Get Started</Link>
            </>
          )}
        </nav>

        <ChatAssistant />
      </div>
    </header>
  );
}

export default Navbar;