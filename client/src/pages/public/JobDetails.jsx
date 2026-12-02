// client/src/pages/public/JobDetails.jsx
// Job details. A logged-in candidate also sees the match explanation, can save and apply.

import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';
import { api } from '../../services/api.js';
import { policyLabel } from './Jobs.jsx';
import './Jobs.css';

function JobDetails() {
  const { id } = useParams();
  const { user } = useAuth();

  const [job, setJob] = useState(null);
  const [match, setMatch] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [coverNote, setCoverNote] = useState('');
  const [notice, setNotice] = useState(null);
  const [busy, setBusy] = useState(false);

  const isCandidate = user && user.role === 'candidate';

  useEffect(() => {
    let active = true;
    setLoading(true);

    api
      .get('/jobs/' + id)
      .then((data) => {
        if (active) setJob(data.job);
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

  useEffect(() => {
    if (!isCandidate) return undefined;
    let active = true;

    api
      .get('/recommendations/job/' + id + '?method=hybrid')
      .then((data) => {
        if (active) setMatch(data.match);
      })
      .catch(() => {
        // The match box is optional, so a failure here is ignored
      });

    return () => {
      active = false;
    };
  }, [id, isCandidate]);

  const showResult = (type, text) => setNotice({ type, text });

  const save = async () => {
    setBusy(true);
    try {
      await api.post('/saved-jobs/' + id);
      showResult('ok', 'Job saved');
    } catch (err) {
      showResult('err', err.message);
    } finally {
      setBusy(false);
    }
  };

  const apply = async () => {
    setBusy(true);
    try {
      await api.post('/applications', { jobId: id, coverNote: coverNote.trim() || undefined });
      showResult('ok', 'Application sent. Good luck!');
    } catch (err) {
      showResult('err', err.message);
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return <p className="container" style={{ padding: '48px 16px' }}>Loading job...</p>;
  }
  if (error || !job) {
    return (
      <div className="container" style={{ padding: '48px 16px' }}>
        <div className="jobs__alert" role="alert">{error || 'Job not found'}</div>
        <Link to="/jobs">Back to jobs</Link>
      </div>
    );
  }

  const label = policyLabel(job.careerBreakPolicy);
  const isExternal = job.source === 'external';

  return (
    <section className="jd">
      <div className="container">
        <Link to="/jobs" className="jd__back">&larr; Back to jobs</Link>

        <div className="jd__grid">
          <div>
            <div className="jd__box">
              <h1>{job.title}</h1>
              <p className="jcard__meta">
                {job.companyName} · {job.location}
              </p>
              <div className="tags">
                <span className="tag">{job.workMode}</span>
                <span className="tag">{job.employmentType}</span>
                {label && <span className="tag tag--accent">{label}</span>}
                {isExternal && (
                  <span className="tag tag--source">via {job.sourceName || 'external source'}</span>
                )}
              </div>
            </div>

            <div className="jd__box">
              <h2>About the role</h2>
              <p className="jd__desc">{job.description}</p>
            </div>

            <div className="jd__box">
              <h2>Skills</h2>
              {job.requiredSkills.length > 0 && (
                <>
                  <p><strong>Required</strong></p>
                  <div className="tags" style={{ marginBottom: '12px' }}>
                    {job.requiredSkills.map((s) => <span className="tag" key={s}>{s}</span>)}
                  </div>
                </>
              )}
              {job.preferredSkills.length > 0 && (
                <>
                  <p><strong>Preferred</strong></p>
                  <div className="tags">
                    {job.preferredSkills.map((s) => <span className="tag tag--source" key={s}>{s}</span>)}
                  </div>
                </>
              )}
              {job.requiredSkills.length === 0 && job.preferredSkills.length === 0 && (
                <p>No skills listed for this role.</p>
              )}
            </div>
          </div>

          <aside>
            {isCandidate && match && (
              <div className="jd__box">
                <h2>How you match</h2>
                <div className="jd__score">{Math.round(match.score)}%</div>
                {match.explanation.length > 0 && (
                  <ul className="jd__list">
                    {match.explanation.map((line) => <li key={line}>{line}</li>)}
                  </ul>
                )}
                <p className="dash__note">
                  A match indicator, not a prediction of hiring success. Skills marked not
                  evidenced may still be yours: add them in your profile.
                </p>
                <Link to="/candidate/profile">Update your profile</Link>
              </div>
            )}

            <div className="jd__box">
              <h2>Apply</h2>

              {notice && (
                <div className={'jd__msg ' + (notice.type === 'ok' ? 'jd__msg--ok' : 'jd__msg--err')} role="status">
                  {notice.text}
                </div>
              )}

              {!user && (
                <>
                  <p>Log in as a candidate to apply and see your match.</p>
                  <Link to="/login" className="jbtn">Log in</Link>
                </>
              )}

              {user && !isCandidate && <p>Only candidate accounts can apply to jobs.</p>}

              {isCandidate && isExternal && (
                <>
                  <p>This job is hosted by {job.sourceName || 'another site'}.</p>
                  {job.applicationUrl && (
                    <a href={job.applicationUrl} className="jbtn" target="_blank" rel="noopener noreferrer">
                      Apply on the official site
                    </a>
                  )}
                  <div className="jd__actions" style={{ marginTop: '8px' }}>
                    <button type="button" className="jbtn jbtn--outline" onClick={save} disabled={busy}>
                      Save job
                    </button>
                  </div>
                </>
              )}

              {isCandidate && !isExternal && (
                <>
                  <div className="field">
                    <label htmlFor="cover">Cover note (optional)</label>
                    <textarea
                      id="cover"
                      className="field__input"
                      rows={4}
                      maxLength={2000}
                      value={coverNote}
                      onChange={(e) => setCoverNote(e.target.value)}
                    />
                  </div>
                  <div className="jd__actions">
                    <button type="button" className="jbtn" onClick={apply} disabled={busy}>
                      Apply now
                    </button>
                    <button type="button" className="jbtn jbtn--outline" onClick={save} disabled={busy}>
                      Save job
                    </button>
                  </div>
                </>
              )}
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}

export default JobDetails;