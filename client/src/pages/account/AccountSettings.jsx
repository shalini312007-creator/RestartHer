// client/src/pages/account/AccountSettings.jsx
// Account details and permanent account deletion. Works for job seekers and employers.

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';
import { request } from '../../services/api.js';
import { usePageTitle } from '../../hooks/usePageTitle.js';
import InputField from '../../components/InputField.jsx';
import '../public/Info.css';
import './AccountSettings.css';

const ROLE_LABELS = { candidate: 'Job seeker', employer: 'Employer', admin: 'Administrator' };

function AccountSettings() {
  usePageTitle('Account settings');
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [password, setPassword] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const isEmployer = user.role === 'employer';
  const isAdmin = user.role === 'admin';

  const handleDelete = async (e) => {
    e.preventDefault();
    setError('');

    if (!password) {
      setError('Please enter your password to confirm');
      return;
    }
    if (!confirmed) {
      setError('Please tick the box to confirm you understand');
      return;
    }

    setBusy(true);
    try {
      await request('/account', { method: 'DELETE', body: { password: password } });
      navigate('/account-deleted', { replace: true });
      logout();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="info">
      <div className="container info__inner">
        <div className="info__head">
          <h1>Account settings</h1>
          <p className="info__lead">Your account details and your right to delete your data.</p>
        </div>

        <div className="info__card">
          <h3>Your account</h3>
          <table className="info__table">
            <tbody>
              <tr><th>Name</th><td>{user.name}</td></tr>
              <tr><th>Email</th><td>{user.email}</td></tr>
              <tr><th>Account type</th><td>{ROLE_LABELS[user.role] || user.role}</td></tr>
            </tbody>
          </table>
        </div>

        <div className="danger-zone">
          <h2>Delete my account</h2>

          {isAdmin ? (
            <p>Administrator accounts cannot be deleted here.</p>
          ) : (
            <form onSubmit={handleDelete} noValidate>
              <p>Deleting your account is <strong>permanent and cannot be undone</strong>. It removes:</p>
              {isEmployer ? (
                <ul>
                  <li>Your account.</li>
                  <li>All the jobs you posted.</li>
                  <li>All applications received for those jobs. Candidates who applied will lose the record of that application.</li>
                </ul>
              ) : (
                <ul>
                  <li>Your account and your profile.</li>
                  <li>Your saved jobs.</li>
                  <li>All your applications. Employers will no longer see them.</li>
                </ul>
              )}
              <p className="danger-zone__small">
                If an employer has already seen your information, they may have kept their own notes
                or copies, which we cannot delete.
              </p>

              {error && <div className="danger-zone__alert" role="alert">{error}</div>}

              <InputField
                label="Enter your password to confirm"
                id="delete-password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />

              <label className="danger-zone__check">
                <input type="checkbox" checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} />
                I understand this cannot be undone
              </label>

              <button type="submit" className="danger-zone__button" disabled={busy}>
                {busy ? 'Deleting...' : 'Delete my account permanently'}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

export default AccountSettings;