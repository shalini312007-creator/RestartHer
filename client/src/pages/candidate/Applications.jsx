// client/src/pages/candidate/Applications.jsx
// The candidate's applications, each with a status timeline.

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api.js';
import '../Dashboard.css';
import '../public/Jobs.css';
import './Tracker.css';

const LABELS = {
  submitted: 'Submitted',
  under_review: 'Under review',
  shortlisted: 'Shortlisted',
  interview: 'Interview',
  offered: 'Offer made',
  rejected: 'Not selected',
  withdrawn: 'Withdrawn',
};

const label = (status) => LABELS[status] || status;

function Applications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState('');

  useEffect(() => {
    let active = true;

    api
      .get('/applications/mine')
      .then((data) => {
        if (active) setApplications(data.applications);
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

  const withdraw = async (id) => {
    if (!window.confirm('Withdraw this application?')) return;
    setError('');
    setBusyId(id);
    try {
      await api.put('/applications/' + id + '/withdraw');
      setApplications(
        applications.map((a) =>
          a._id === id
            ? {
                ...a,
                status: 'withdrawn',
                statusHistory: [...a.statusHistory, { status: 'withdrawn', changedAt: new Date().toISOString() }],
              }
            : a
        )
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId('');
    }
  };

  return (
    <section className="dash">
      <div className="container">
        <div className="dash__head">
          <h1>My applications</h1>
          <p>Track where each application stands.</p>
        </div>

        {loading && <p>Loading applications...</p>}
        {error && <div className="dash__alert" role="alert">{error}</div>}

        {!loading && !error && applications.length === 0 && (
          <div className="dash__empty">
            <p>You have not applied to any jobs yet.</p>
            <Link to="/jobs">Find a job to apply to</Link>
          </div>
        )}

        <div className="dash__list">
          {applications.map((app) => {
            const job = app.job;
            const canWithdraw = app.status !== 'withdrawn' && app.status !== 'rejected';

            return (
              <article className="dash__card" key={app._id}>
                <div className="dash__card-top">
                  <div>
                    <h3>{job ? job.title : 'This job is no longer available'}</h3>
                    {job && (
                      <p className="dash__meta">
                        {job.companyName} · {job.location} · {job.workMode}
                      </p>
                    )}
                    <p className="dash__meta">
                      Applied on {new Date(app.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <span className={'status status--' + app.status}>{label(app.status)}</span>
                </div>

                <ul className="timeline">
                  {app.statusHistory.map((entry, index) => (
                    <li key={index}>
                      {label(entry.status)}
                      <small>
                        {new Date(entry.changedAt).toLocaleString()}
                        {entry.note ? ' · ' + entry.note : ''}
                      </small>
                    </li>
                  ))}
                </ul>

                <div className="tracker__actions">
                  {job && <Link to={'/jobs/' + job._id} className="tbtn">View job</Link>}
                  {canWithdraw && (
                    <button
                      type="button"
                      className="tbtn tbtn--danger"
                      onClick={() => withdraw(app._id)}
                      disabled={busyId === app._id}
                    >
                      Withdraw
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default Applications;