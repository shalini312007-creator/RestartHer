// client/src/pages/employer/EmployerDashboard.jsx
// The employer's jobs: post, edit, publish, close and delete.

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';
import { api } from '../../services/api.js';
import '../Dashboard.css';
import '../candidate/Tracker.css';

function EmployerDashboard() {
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState('');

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

  const setStatus = async (job, status) => {
    setError('');
    setBusyId(job._id);
    try {
      const data = await api.put('/jobs/' + job._id, { status });
      setJobs(jobs.map((j) => (j._id === job._id ? data.job : j)));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId('');
    }
  };

  const remove = async (job) => {
    if (!window.confirm('Delete "' + job.title + '"? This cannot be undone.')) return;
    setError('');
    setBusyId(job._id);
    try {
      await api.delete('/jobs/' + job._id);
      setJobs(jobs.filter((j) => j._id !== job._id));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId('');
    }
  };

  return (
    <section className="dash">
      <div className="container">
        <div className="dash__head" style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <h1>Welcome, {user.name.split(' ')[0]}</h1>
            <p>Manage your job listings.</p>
          </div>
          <div>
            <Link to="/employer/jobs/new" className="tbtn" style={{ background: 'var(--color-primary)', color: '#fff' }}>
              Post a job
            </Link>
          </div>
        </div>

        <h2 className="dash__section-title">Your jobs ({jobs.length})</h2>

        {loading && <p>Loading your jobs...</p>}
        {error && <div className="dash__alert" role="alert">{error}</div>}

        {!loading && !error && jobs.length === 0 && (
          <div className="dash__empty">
            <p>You have not posted a job yet.</p>
            <Link to="/employer/jobs/new">Post your first job</Link>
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
                <span className="dash__score" style={{ textTransform: 'capitalize' }}>{job.status}</span>
              </div>

              <div className="tracker__actions">
              <Link to={'/employer/jobs/' + job._id + '/applications'} className="tbtn">Applications</Link>
                <Link to={'/employer/jobs/' + job._id + '/edit'} className="tbtn">Edit</Link>
                {job.status !== 'published' && job.status !== 'removed' && (
                  <button type="button" className="tbtn" disabled={busyId === job._id} onClick={() => setStatus(job, 'published')}>
                    Publish
                  </button>
                )}
                {job.status === 'published' && (
                  <button type="button" className="tbtn" disabled={busyId === job._id} onClick={() => setStatus(job, 'closed')}>
                    Close
                  </button>
                )}
                <button type="button" className="tbtn tbtn--danger" disabled={busyId === job._id} onClick={() => remove(job)}>
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default EmployerDashboard;