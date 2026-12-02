// client/src/pages/employer/ApplicationDetail.jsx
// One application: candidate details and status controls.

import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../../services/api.js';
import { STATUS_LABELS } from './JobApplications.jsx';
import '../Dashboard.css';
import '../candidate/Tracker.css';
import '../candidate/CandidateProfile.css';

const ACTIONS = [
  ['under_review', 'Under review'],
  ['shortlisted', 'Shortlist'],
  ['interview', 'Interview'],
  ['offered', 'Make offer'],
  ['rejected', 'Reject'],
];

function ApplicationDetail() {
  const { id } = useParams();
  const [application, setApplication] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [note, setNote] = useState('');
  const [employerNotes, setEmployerNotes] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;

    api
      .get('/applications/' + id)
      .then((data) => {
        if (!active) return;
        setApplication(data.application);
        setProfile(data.candidateProfile);
        setEmployerNotes(data.application.employerNotes || '');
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
  }, [id]);

  const changeStatus = async (status) => {
    setError('');
    setNotice('');
    setBusy(true);
    try {
      const data = await api.put('/applications/' + id + '/status', {
        status,
        note: note.trim() || undefined,
        employerNotes: employerNotes.trim(),
      });
      setApplication({
        ...application,
        status: data.application.status,
        statusHistory: data.application.statusHistory,
        employerNotes: data.application.employerNotes,
      });
      setNote('');
      setNotice('Status updated to ' + (STATUS_LABELS[status] || status));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return <p className="container" style={{ padding: '48px 16px' }}>Loading application...</p>;
  }
  if (!application) {
    return (
      <div className="container" style={{ padding: '48px 16px' }}>
        <div className="dash__alert" role="alert">{error || 'Application not found'}</div>
      </div>
    );
  }

  const withdrawn = application.status === 'withdrawn';

  return (
    <section className="dash">
      <div className="container" style={{ maxWidth: '820px' }}>
        <Link to={'/employer/jobs/' + application.job._id + '/applications'} style={{ fontWeight: 600 }}>
          &larr; Back to applications
        </Link>

        <div className="dash__head" style={{ marginTop: '16px' }}>
          <h1>{application.candidate.name}</h1>
          <p>
            Applied for {application.job.title} · {application.candidate.email}
          </p>
        </div>

        {notice && <div className="profile__ok" role="status">{notice}</div>}
        {error && <div className="dash__alert" role="alert" style={{ marginBottom: '16px' }}>{error}</div>}

        <div className="pcard">
          <h2>
            Status:{' '}
            <span className={'status status--' + application.status}>
              {STATUS_LABELS[application.status] || application.status}
            </span>
          </h2>

          {withdrawn ? (
            <p className="pcard__hint">The candidate has withdrawn this application.</p>
          ) : (
            <>
              <div className="field">
                <label htmlFor="note">Note for the candidate's timeline (optional)</label>
                <input
                  id="note"
                  className="field__input"
                  maxLength={500}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="private">Your private notes (the candidate never sees these)</label>
                <textarea
                  id="private"
                  className="field__input"
                  rows={3}
                  maxLength={2000}
                  value={employerNotes}
                  onChange={(e) => setEmployerNotes(e.target.value)}
                />
              </div>
              <div className="tracker__actions">
                {ACTIONS.map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    className={'tbtn' + (value === 'rejected' ? ' tbtn--danger' : '')}
                    disabled={busy || application.status === value}
                    onClick={() => changeStatus(value)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </>
          )}

          <ul className="timeline">
            {application.statusHistory.map((entry, index) => (
              <li key={index}>
                {STATUS_LABELS[entry.status] || entry.status}
                <small>
                  {new Date(entry.changedAt).toLocaleString()}
                  {entry.note ? ' · ' + entry.note : ''}
                </small>
              </li>
            ))}
          </ul>
        </div>

        {application.coverNote && (
          <div className="pcard">
            <h2>Cover note</h2>
            <p style={{ whiteSpace: 'pre-wrap', margin: 0 }}>{application.coverNote}</p>
          </div>
        )}

        {profile ? (
          <>
            <div className="pcard">
              <h2>Profile</h2>
              {profile.headline && <p><strong>{profile.headline}</strong></p>}
              {profile.summary && <p style={{ whiteSpace: 'pre-wrap' }}>{profile.summary}</p>}
              <p className="dash__meta">
                {profile.currentLocation ? profile.currentLocation + ' · ' : ''}
                {profile.totalExperienceYears || 0} years of experience
              </p>
            </div>

            <div className="pcard">
              <h2>Skills</h2>
              {profile.skills && profile.skills.length > 0 ? (
                <div className="dash__chips">
                  {profile.skills.map((s) => (
                    <span className={'chip ' + (s.confirmed === false ? 'chip--warn' : 'chip--ok')} key={s.name}>
                      {s.name}
                      {s.confirmed === false ? ' (unconfirmed)' : ''}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="pcard__hint">No skills listed. This does not mean the candidate lacks them.</p>
              )}
            </div>

            {profile.experience && profile.experience.length > 0 && (
              <div className="pcard">
                <h2>Experience</h2>
                {profile.experience.map((e, index) => (
                  <div key={index} style={{ marginBottom: '12px' }}>
                    <strong>{e.title}</strong>
                    {e.company ? ' · ' + e.company : ''}
                    {e.description && <p className="dash__meta">{e.description}</p>}
                  </div>
                ))}
              </div>
            )}

            {profile.careerBreak && profile.careerBreak.hasBreak && (
              <div className="pcard">
                <h2>Career break (shared by the candidate)</h2>
                <p className="pcard__hint">Shown for context only. It should never count against a candidate.</p>
                {profile.careerBreak.note && <p style={{ margin: 0 }}>{profile.careerBreak.note}</p>}
              </div>
            )}
          </>
        ) : (
          <div className="pcard">
            <p className="pcard__hint" style={{ margin: 0 }}>This candidate has not filled in a profile yet.</p>
          </div>
        )}
      </div>
    </section>
  );
}

export default ApplicationDetail;