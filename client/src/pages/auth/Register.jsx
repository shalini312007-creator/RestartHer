// client/src/pages/auth/Register.jsx
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import InputField from '../../components/InputField.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import './Auth.css';

const EMAIL_REGEX = /^\S+@\S+\.\S+$/;

function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'candidate' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const validate = () => {
    const found = {};
    if (form.name.trim().length < 2) found.name = 'Please enter your name';
    if (!EMAIL_REGEX.test(form.email.trim())) found.email = 'Please enter a valid email address';
    if (form.password.length < 8) found.password = 'Use at least 8 characters';
    else if (!/[A-Za-z]/.test(form.password) || !/[0-9]/.test(form.password)) {
      found.password = 'Include at least one letter and one number';
    }
    return found;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');

    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    try {
      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        role: form.role,
      });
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
          <h1>Create your account</h1>
          <p className="auth__sub">Join ReStartHer in a minute.</p>

          {serverError && <div className="auth__alert" role="alert">{serverError}</div>}

          <form onSubmit={handleSubmit} noValidate>
            <fieldset className="roles">
              <legend>I am a</legend>
              <label className={'role-option' + (form.role === 'candidate' ? ' role-option--on' : '')}>
                <input
                  type="radio"
                  name="role"
                  value="candidate"
                  checked={form.role === 'candidate'}
                  onChange={update('role')}
                />
                Job seeker
                <small>Returning to work</small>
              </label>
              <label className={'role-option' + (form.role === 'employer' ? ' role-option--on' : '')}>
                <input
                  type="radio"
                  name="role"
                  value="employer"
                  checked={form.role === 'employer'}
                  onChange={update('role')}
                />
                Employer
                <small>Hiring returners</small>
              </label>
            </fieldset>

            <InputField
              label="Full name"
              id="name"
              type="text"
              autoComplete="name"
              value={form.name}
              onChange={update('name')}
              error={errors.name}
            />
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
              autoComplete="new-password"
              value={form.password}
              onChange={update('password')}
              error={errors.password}
              hint="At least 8 characters, with a letter and a number"
            />

            <button type="submit" className="auth__submit" disabled={submitting}>
              {submitting ? 'Creating account...' : 'Create account'}
            </button>
          </form>

          <p className="auth__switch">
            Already have an account? <Link to="/login">Log in</Link>
          </p>
        </div>
      </div>
    </section>
  );
}

export default Register;