// client/src/pages/auth/Login.jsx
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import InputField from '../../components/InputField.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import './Auth.css';

const EMAIL_REGEX = /^\S+@\S+\.\S+$/;

function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');

    const found = {};
    if (!EMAIL_REGEX.test(form.email.trim())) found.email = 'Please enter a valid email address';
    if (form.password.length === 0) found.password = 'Please enter your password';
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    try {
      await login(form.email.trim(), form.password);
      navigate('/dashboard');
    } catch (err) {
      setServerError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="auth">
      <div className="container">
        <div className="auth__card">
          <h1>Welcome back</h1>
          <p className="auth__sub">Log in to continue your comeback.</p>

          {serverError && <div className="auth__alert" role="alert">{serverError}</div>}

          <form onSubmit={handleSubmit} noValidate>
            <InputField
              label="Email"
              id="email"
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={update('email')}
              error={errors.email}
            />
            <InputField
              label="Password"
              id="password"
              type="password"
              autoComplete="current-password"
              value={form.password}
              onChange={update('password')}
              error={errors.password}
            />

            <button type="submit" className="auth__submit" disabled={submitting}>
              {submitting ? 'Logging in...' : 'Log in'}
            </button>
          </form>

          <p className="auth__switch">
            New to ReStartHer? <Link to="/register">Create an account</Link>
          </p>
        </div>
      </div>
    </section>
  );
}

export default Login;