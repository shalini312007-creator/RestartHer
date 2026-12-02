// client/src/pages/employer/JobForm.jsx
// Create a new job, or edit one of the employer's own jobs.

import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../../services/api.js';
import '../candidate/CandidateProfile.css';

const toList = (text) =>
  text
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

const EMPTY = {
  title: '',
  companyName: '',
  description: '',
  location: '',
  workMode: 'onsite',
  employmentType: 'full-time',
  careerBreakPolicy: 'not_stated',
  requiredSkills: '',
  preferredSkills: '',
  experienceMinYears: '0',
  applicationDeadline: '',
  salaryDisclosed: false,
  salaryMin: '',
  salaryMax: '',
  status: 'draft',
};

function JobForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState(EMPTY);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isEdit) return undefined;
    let active = true;

    api
      .get('/jobs/mine/' + id)
      .then((data) => {
        if (!active) return;
        const j = data.job;
        const salary = j.salary || {};
        setForm({
          title: j.title || '',
          companyName: j.companyName || '',
          description: j.description || '',
          location: j.location || '',
          workMode: j.workMode || 'onsite',
          employmentType: j.employmentType || 'full-time',
          careerBreakPolicy: j.careerBreakPolicy || 'not_stated',
          requiredSkills: (j.requiredSkills || []).join(', '),
          preferredSkills: (j.preferredSkills || []).join(', '),
          experienceMinYears: String(j.experienceMinYears || 0),
          applicationDeadline: j.applicationDeadline ? j.applicationDeadline.slice(0, 10) : '',
          salaryDisclosed: Boolean(salary.disclosed),
          salaryMin: salary.min !== undefined ? String(salary.min) : '',
          salaryMax: salary.max !== undefined ? String(salary.max) : '',
          status: j.status === 'removed' ? 'closed' : j.status || 'draft',
        });
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id, isEdit]);

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.title.trim().length < 3) return setError('Job title must be at least 3 characters');
    if (!form.companyName.trim()) return setError('Company name is required');
    if (form.description.trim().length < 30) {
      return setError('Please write at least 30 characters in the description');
    }
    if (!form.location.trim()) return setError('Location is required');

    const body = {
      title: form.title.trim(),
      companyName: form.companyName.trim(),
      description: form.description.trim(),
      location: form.location.trim(),
      workMode: form.workMode,
      employmentType: form.employmentType,
      careerBreakPolicy: form.careerBreakPolicy,
      requiredSkills: toList(form.requiredSkills),
      preferredSkills: toList(form.preferredSkills),
      experienceMinYears: Number(form.experienceMinYears) || 0,
      status: form.status,
      salary: { disclosed: form.salaryDisclosed },
    };

    if (form.applicationDeadline) body.applicationDeadline = form.applicationDeadline;
    if (form.salaryDisclosed) {
      if (form.salaryMin !== '') body.salary.min = Number(form.salaryMin);
      if (form.salaryMax !== '') body.salary.max = Number(form.salaryMax);
    }

    setSaving(true);
    try {
      if (isEdit) await api.put('/jobs/' + id, body);
      else await api.post('/jobs', body);
      navigate('/employer/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <p className="container" style={{ padding: '48px 16px' }}>Loading job...</p>;
  }

  return (
    <section className="profile">
      <div className="container profile__inner">
        <div className="profile__head">
          <h1>{isEdit ? 'Edit job' : 'Post a job'}</h1>
          <p>Clear details help the right candidates find and understand your role.</p>
        </div>

        {error && <div className="profile__error" role="alert">{error}</div>}

        <form onSubmit={handleSubmit} noValidate>
          <div className="pcard">
            <h2>The role</h2>
            <div className="field">
              <label htmlFor="title">Job title</label>
              <input id="title" className="field__input" maxLength={120} value={form.title} onChange={update('title')} />
            </div>
            <div className="field">
              <label htmlFor="company">Company name</label>
              <input id="company" className="field__input" maxLength={120} value={form.companyName} onChange={update('companyName')} />
            </div>
            <div className="field">
              <label htmlFor="description">Description</label>
              <textarea
                id="description"
                className="field__input"
                rows={8}
                maxLength={8000}
                placeholder="Responsibilities, team, what a typical week looks like"
                value={form.description}
                onChange={update('description')}
              />
            </div>
            <div className="pgrid">
              <div className="field">
                <label htmlFor="location">Location</label>
                <input id="location" className="field__input" maxLength={120} value={form.location} onChange={update('location')} />
              </div>
              <div className="field">
                <label htmlFor="mode">Work mode</label>
                <select id="mode" className="field__input" value={form.workMode} onChange={update('workMode')}>
                  <option value="onsite">On-site</option>
                  <option value="hybrid">Hybrid</option>
                  <option value="remote">Remote</option>
                </select>
              </div>
              <div className="field">
                <label htmlFor="type">Employment type</label>
                <select id="type" className="field__input" value={form.employmentType} onChange={update('employmentType')}>
                  <option value="full-time">Full-time</option>
                  <option value="part-time">Part-time</option>
                  <option value="contract">Contract</option>
                  <option value="internship">Internship</option>
                  <option value="returnship">Returnship</option>
                </select>
              </div>
              <div className="field">
                <label htmlFor="deadline">Application deadline (optional)</label>
                <input id="deadline" type="date" className="field__input" value={form.applicationDeadline} onChange={update('applicationDeadline')} />
              </div>
            </div>
          </div>

          <div className="pcard">
            <h2>Skills and experience</h2>
            <div className="field">
              <label htmlFor="req">Required skills (separate with commas)</label>
              <input id="req" className="field__input" placeholder="javascript, react, html" value={form.requiredSkills} onChange={update('requiredSkills')} />
            </div>
            <div className="field">
              <label htmlFor="pref">Preferred skills (separate with commas)</label>
              <input id="pref" className="field__input" placeholder="node.js, mongodb" value={form.preferredSkills} onChange={update('preferredSkills')} />
            </div>
            <div className="field">
              <label htmlFor="exp">Minimum experience (years)</label>
              <input id="exp" type="number" min="0" max="50" className="field__input" value={form.experienceMinYears} onChange={update('experienceMinYears')} />
            </div>
          </div>

          <div className="pcard">
            <h2>Returning-to-work policy</h2>
            <p className="pcard__hint">
              Choose what is true for this role. We show only what you state and never label a job
              for you.
            </p>
            <div className="field">
              <label htmlFor="policy">Policy</label>
              <select id="policy" className="field__input" value={form.careerBreakPolicy} onChange={update('careerBreakPolicy')}>
                <option value="not_stated">No stated policy</option>
                <option value="accepts_career_breaks">Welcomes candidates with career breaks</option>
                <option value="returnship">This is a returnship</option>
              </select>
            </div>
          </div>

          <div className="pcard">
            <h2>Salary (optional)</h2>
            <label className="check">
              <input
                type="checkbox"
                checked={form.salaryDisclosed}
                onChange={(e) => setForm({ ...form, salaryDisclosed: e.target.checked })}
              />
              Show salary on this job
            </label>
            {form.salaryDisclosed && (
              <div className="pgrid" style={{ marginTop: '12px' }}>
                <div className="field">
                  <label htmlFor="smin">Minimum (INR per year)</label>
                  <input id="smin" type="number" min="0" className="field__input" value={form.salaryMin} onChange={update('salaryMin')} />
                </div>
                <div className="field">
                  <label htmlFor="smax">Maximum (INR per year)</label>
                  <input id="smax" type="number" min="0" className="field__input" value={form.salaryMax} onChange={update('salaryMax')} />
                </div>
              </div>
            )}
          </div>

          <div className="pcard">
            <h2>Visibility</h2>
            <div className="field">
              <label htmlFor="status">Status</label>
              <select id="status" className="field__input" value={form.status} onChange={update('status')}>
                <option value="draft">Draft (only you can see it)</option>
                <option value="published">Published (visible to candidates)</option>
                <option value="closed">Closed (no longer accepting applications)</option>
              </select>
            </div>
          </div>

          <button type="submit" className="psave" disabled={saving}>
            {saving ? 'Saving...' : isEdit ? 'Save changes' : 'Create job'}
          </button>
          <p style={{ textAlign: 'center', marginTop: '16px' }}>
            <Link to="/employer/dashboard">Cancel</Link>
          </p>
        </form>
      </div>
    </section>
  );
}

export default JobForm;