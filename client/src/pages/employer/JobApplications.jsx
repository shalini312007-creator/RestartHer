// client/src/pages/employer/JobApplications.jsx
// Applications received for one of the employer's own jobs.

import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../../services/api.js';
import '../Dashboard.css';
import '../candidate/Tracker.css';

export const STATUS_LABELS = {
  submitted: 'Submitted',
  under_review: 'Under review',
  shortlisted: 'Shortlisted',
  interview: 'Interview',
  offered: 'Offer made',
  rejected: 'Not selected',
  withdrawn: 'Withdrawn',
};

function JobApplications() {
  const { id } = useParams();
  const [job, setJob] = useState(null);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    api
      .get('/applications/job/' + id)
      .then((data) => {
        if (!active) return;
        setJob(data.job);
        setApplications(data.applications);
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

  return (
    <section className="dash">
      <div className="container">
        <Link to="/employer/dashboard" style={{ fontWeight: 600 }}>&larr; Back to my jobs</Link>

        <div className="dash__head" style={{ marginTop: '16px' }}>
          <h1>Applications{job ? ': ' + job.title : ''}</h1>
          <p>{applications.length} received</p>
        </div>

        {loading && <p>Loading applications...</p>}
        {error && <div className="dash__alert" role="alert">{error}</div>}

        {!loading && !error && applications.length === 0 && (
          <div className="dash__empty">
            <p>No applications yet.</p>
          </div>
        )}

        <div className="dash__list">
          {applications.map((app) => (
            <article className="dash__card" key={app._id}>
              <div className="dash__card-top">
                <div>
                  <h3>{app.candidate ? app.candidate.name : 'Candidate'}</h3>
                  <p className="dash__meta">
                    {app.candidate ? app.candidate.email : ''} · Applied on{' '}
                    {new Date(app.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <span className={'status status--' + app.status}>
                  {STATUS_LABELS[app.status] || app.status}
                </span>
              </div>
              <div className="tracker__actions">
                <Link to={'/employer/applications/' + app._id} className="tbtn">
                  View and update
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default JobApplications;