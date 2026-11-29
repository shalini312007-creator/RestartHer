// client/src/pages/employer/EmployerDashboard.jsx
// Lists the employer's own jobs from the backend.

import { useEffect, useState } from 'react';
import { useAuth } from '../../hooks/useAuth.js';
import { api } from '../../services/api.js';
import '../Dashboard.css';

function EmployerDashboard() {
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    api
      .get('/jobs/mine/list')
      .then((data) => {
        if (active) setJobs(data.jobs);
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

  return (
    <section className="dash">
      <div className="container">
        <div className="dash__head">
          <h1>Welcome, {user.name.split(' ')[0]}</h1>
          <p>Your job listings.</p>
        </div>

        <h2 className="dash__section-title">Your jobs ({jobs.length})</h2>

        {loading && <p>Loading your jobs...</p>}
        {error && <div className="dash__alert" role="alert">{error}</div>}

        {!loading && !error && jobs.length === 0 && (
          <div className="dash__empty">
            <p>You have not posted a job yet. The job form is coming in a later step.</p>
          </div>
        )}

        <div className="dash__list">
          {jobs.map((job) => (
            <article className="dash__card" key={job._id}>
              <div className="dash__card-top">
                <div>
                  <h3>{job.title}</h3>
                  <p className="dash__meta">
                    {job.companyName} · {job.location} · {job.workMode}
                  </p>
                </div>
                <span className="dash__score">{job.status}</span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default EmployerDashboard;