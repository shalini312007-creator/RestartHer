// client/src/pages/candidate/SavedJobs.jsx
// Jobs the candidate bookmarked. Closed or removed jobs are hidden by the backend.

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api.js';
import '../Dashboard.css';
import '../public/Jobs.css';
import './Tracker.css';

function SavedJobs() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    api
      .get('/saved-jobs')
      .then((data) => {
        if (active) setItems(data.savedJobs);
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

  const remove = async (jobId) => {
    setError('');
    try {
      await api.delete('/saved-jobs/' + jobId);
      setItems(items.filter((item) => item.job._id !== jobId));
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <section className="dash">
      <div className="container">
        <div className="dash__head">
          <h1>Saved jobs</h1>
          <p>Roles you want to come back to.</p>
        </div>

        {loading && <p>Loading saved jobs...</p>}
        {error && <div className="dash__alert" role="alert">{error}</div>}

        {!loading && !error && items.length === 0 && (
          <div className="dash__empty">
            <p>You have not saved any jobs yet.</p>
            <Link to="/jobs">Browse jobs</Link>
          </div>
        )}

        <div className="dash__list">
          {items.map(({ job, savedAt }) => (
            <article className="dash__card" key={job._id}>
              <div className="dash__card-top">
                <div>
                  <h3>{job.title}</h3>
                  <p className="dash__meta">
                    {job.companyName} · {job.location} · {job.workMode}
                  </p>
                  <p className="dash__meta">Saved on {new Date(savedAt).toLocaleDateString()}</p>
                </div>
              </div>
              <div className="tracker__actions">
                <Link to={'/jobs/' + job._id} className="tbtn">View job</Link>
                <button type="button" className="tbtn tbtn--danger" onClick={() => remove(job._id)}>
                  Remove
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default SavedJobs;