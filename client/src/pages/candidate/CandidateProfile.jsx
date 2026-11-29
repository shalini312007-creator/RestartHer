// client/src/pages/candidate/CandidateProfile.jsx
// The candidate adds skills, experience and preferences. Career-break details are optional.

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api.js';
import './CandidateProfile.css';

const WORK_MODES = [
  ['remote', 'Remote'],
  ['hybrid', 'Hybrid'],
  ['onsite', 'On-site'],
];
const EMPLOYMENT_TYPES = [
  ['full-time', 'Full-time'],
  ['part-time', 'Part-time'],
  ['contract', 'Contract'],
  ['internship', 'Internship'],
  ['returnship', 'Returnship'],
];
const EVIDENCE = [
  ['self_declared', 'I know this'],
  ['work_experience', 'From past work'],
  ['course_or_certificate', 'From a course'],
];
const BREAK_REASONS = [
  ['', 'Prefer not to say'],
  ['caregiving', 'Family or caregiving'],
  ['health', 'Health'],
  ['relocation', 'Relocation'],
  ['education', 'Education'],
  ['other', 'Other'],
];

const toList = (text) =>
  text
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 10);

const toggle = (list, value) =>
  list.includes(value) ? list.filter((v) => v !== value) : [...list, value];

function CandidateProfile() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  const [headline, setHeadline] = useState('');
  const [summary, setSummary] = useState('');
  const [currentLocation, setCurrentLocation] = useState('');
  const [years, setYears] = useState('0');

  const [skills, setSkills] = useState([]);
  const [newSkill, setNewSkill] = useState('');
  const [newEvidence, setNewEvidence] = useState('self_declared');

  const [targetRoles, setTargetRoles] = useState('');
  const [preferredLocations, setPreferredLocations] = useState('');
  const [workModes, setWorkModes] = useState([]);
  const [employmentTypes, setEmploymentTypes] = useState([]);

  const [hasBreak, setHasBreak] = useState(false);
  const [breakReason, setBreakReason] = useState('');
  const [breakNote, setBreakNote] = useState('');
  const [showBreak, setShowBreak] = useState(false);

  useEffect(() => {
    let active = true;

    api
      .get('/profile/me')
      .then((data) => {
        if (!active) return;
        const p = data.profile;
        setHeadline(p.headline || '');
        setSummary(p.summary || '');
        setCurrentLocation(p.currentLocation || '');
        setYears(String(p.totalExperienceYears || 0));
        setSkills(p.skills || []);
        const prefs = p.preferences || {};
        setTargetRoles((prefs.targetRoles || []).join(', '));
        setPreferredLocations((prefs.preferredLocations || []).join(', '));
        setWorkModes(prefs.workModes || []);
        setEmploymentTypes(prefs.employmentTypes || []);
        const b = p.careerBreak || {};
        setHasBreak(Boolean(b.hasBreak));
        setBreakReason(b.reason || '');
        setBreakNote(b.note || '');
        setShowBreak(Boolean(p.privacy && p.privacy.showCareerBreakToEmployers));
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
  }, []);

  const addSkill = () => {
    const name = newSkill.trim().toLowerCase();
    if (!name || name.length > 60) return;
    if (skills.some((s) => s.name === name)) {
      setNewSkill('');
      return;
    }
    setSkills([...skills, { name, evidence: newEvidence, level: 'intermediate', confirmed: true }]);
    setNewSkill('');
    setSaved(false);
  };

  const removeSkill = (name) => {
    setSkills(skills.filter((s) => s.name !== name));
    setSaved(false);
  };

  const confirmSkill = (name) => {
    setSkills(skills.map((s) => (s.name === name ? { ...s, confirmed: true } : s)));
    setSaved(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaved(false);

    const yearsNumber = Number(years);
    if (!(yearsNumber >= 0 && yearsNumber <= 60)) {
      setError('Years of experience must be between 0 and 60');
      return;
    }

    setSaving(true);
    try {
      await api.put('/profile/me', {
        headline: headline.trim(),
        summary: summary.trim(),
        currentLocation: currentLocation.trim(),
        totalExperienceYears: yearsNumber,
        skills: skills.map((s) => ({
          name: s.name,
          evidence: s.evidence,
          level: s.level,
          confirmed: s.confirmed !== false,
        })),
        preferences: {
          targetRoles: toList(targetRoles),
          preferredLocations: toList(preferredLocations),
          workModes,
          employmentTypes,
        },
        careerBreak: {
          hasBreak,
          reason: hasBreak ? breakReason : '',
          note: hasBreak ? breakNote.trim() : '',
        },
        privacy: { showCareerBreakToEmployers: hasBreak && showBreak },
      });
      setSaved(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <p className="container" style={{ padding: '48px 16px' }}>Loading your profile...</p>;
  }

  return (
    <section className="profile">
      <div className="container profile__inner">
        <div className="profile__head">
          <h1>Your profile</h1>
          <p>
            The more you add, the better your matches. You decide what to include, and you can
            change it any time.
          </p>
        </div>

        {saved && (
          <div className="profile__ok" role="status">
            Profile saved. <Link to="/candidate/dashboard">See your matches</Link>
          </div>
        )}
        {error && <div className="profile__error" role="alert">{error}</div>}

        <form onSubmit={handleSubmit} noValidate>
          <div className="pcard">
            <h2>About you</h2>
            <div className="field">
              <label htmlFor="headline">Headline</label>
              <input
                id="headline"
                className="field__input"
                maxLength={140}
                placeholder="For example: Web developer returning to work"
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="summary">Summary</label>
              <textarea
                id="summary"
                className="field__input"
                rows={4}
                maxLength={2000}
                placeholder="A few lines about your experience and what you want next"
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
              />
            </div>
            <div className="pgrid">
              <div className="field">
                <label htmlFor="location">Current location</label>
                <input
                  id="location"
                  className="field__input"
                  maxLength={120}
                  value={currentLocation}
                  onChange={(e) => setCurrentLocation(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="years">Years of experience</label>
                <input
                  id="years"
                  type="number"
                  min="0"
                  max="60"
                  className="field__input"
                  value={years}
                  onChange={(e) => setYears(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="pcard">
            <h2>Your skills</h2>
            <p className="pcard__hint">
              Add skills from jobs, projects, volunteering, or running a home. Skills you do not
              list are shown as unconfirmed, never as missing.
            </p>
            <div className="skill-add">
              <input
                className="field__input"
                aria-label="Skill name"
                placeholder="For example: javascript"
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addSkill();
                  }
                }}
              />
              <select
                className="field__input"
                aria-label="Where you gained this skill"
                value={newEvidence}
                onChange={(e) => setNewEvidence(e.target.value)}
              >
                {EVIDENCE.map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
              <button type="button" className="pbtn" onClick={addSkill}>Add</button>
            </div>

            {skills.length === 0 ? (
              <p className="pcard__hint">No skills added yet.</p>
            ) : (
              <ul className="skill-list">
                {skills.map((s) => (
                  <li key={s.name} className={'skill' + (s.confirmed === false ? ' skill--unconfirmed' : '')}>
                    <span>{s.name}</span>
                    {s.confirmed === false && (
                      <button type="button" className="skill__link" onClick={() => confirmSkill(s.name)}>
                        Confirm
                      </button>
                    )}
                    <button
                      type="button"
                      className="skill__x"
                      aria-label={'Remove ' + s.name}
                      onClick={() => removeSkill(s.name)}
                    >
                      &times;
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="pcard">
            <h2>What you are looking for</h2>
            <div className="field">
              <label htmlFor="roles">Target roles (separate with commas)</label>
              <input
                id="roles"
                className="field__input"
                placeholder="Web developer, Front-end developer"
                value={targetRoles}
                onChange={(e) => setTargetRoles(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="locs">Preferred locations (separate with commas)</label>
              <input
                id="locs"
                className="field__input"
                placeholder="Chennai, Bengaluru"
                value={preferredLocations}
                onChange={(e) => setPreferredLocations(e.target.value)}
              />
            </div>

            <fieldset className="checks">
              <legend>Work mode</legend>
              {WORK_MODES.map(([value, label]) => (
                <label key={value} className="check">
                  <input
                    type="checkbox"
                    checked={workModes.includes(value)}
                    onChange={() => setWorkModes(toggle(workModes, value))}
                  />
                  {label}
                </label>
              ))}
            </fieldset>

            <fieldset className="checks">
              <legend>Employment type</legend>
              {EMPLOYMENT_TYPES.map(([value, label]) => (
                <label key={value} className="check">
                  <input
                    type="checkbox"
                    checked={employmentTypes.includes(value)}
                    onChange={() => setEmploymentTypes(toggle(employmentTypes, value))}
                  />
                  {label}
                </label>
              ))}
            </fieldset>
          </div>

          <div className="pcard">
            <h2>Career break (optional)</h2>
            <p className="pcard__hint">
              Sharing this is your choice. It is never used to lower a job match.
            </p>
            <label className="check">
              <input
                type="checkbox"
                checked={hasBreak}
                onChange={(e) => setHasBreak(e.target.checked)}
              />
              I took a career break
            </label>

            {hasBreak && (
              <>
                <div className="field" style={{ marginTop: '12px' }}>
                  <label htmlFor="reason">Reason</label>
                  <select
                    id="reason"
                    className="field__input"
                    value={breakReason}
                    onChange={(e) => setBreakReason(e.target.value)}
                  >
                    {BREAK_REASONS.map(([value, label]) => (
                      <option key={value || 'none'} value={value}>{label}</option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="breaknote">Note</label>
                  <textarea
                    id="breaknote"
                    className="field__input"
                    rows={3}
                    maxLength={500}
                    value={breakNote}
                    onChange={(e) => setBreakNote(e.target.value)}
                  />
                </div>
                <label className="check">
                  <input
                    type="checkbox"
                    checked={showBreak}
                    onChange={(e) => setShowBreak(e.target.checked)}
                  />
                  Show this to employers I apply to
                </label>
              </>
            )}
          </div>

          <button type="submit" className="psave" disabled={saving}>
            {saving ? 'Saving...' : 'Save profile'}
          </button>
        </form>
      </div>
    </section>
  );
}

export default CandidateProfile;