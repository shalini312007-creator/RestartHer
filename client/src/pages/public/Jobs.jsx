// client/src/pages/public/Jobs.jsx
// Public job search with filters and pages. Shows only published jobs.

import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api.js';
import './Jobs.css';

const EMPTY = { q: '', location: '', workMode: '', employmentType: '', careerBreakPolicy: '' };

export const policyLabel = (policy) => {
  if (policy === 'returnship') return 'Returnship';
  if (policy === 'accepts_career_breaks') return 'Welcomes career breaks';
  return null;
};

function Jobs() {
  const [filters, setFilters] = useState(EMPTY);
  const [applied, setApplied] = useState(EMPTY);
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ jobs: [], total: 0, pages: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    setLoading(true);
    setError('');

    const params = new URLSearchParams();
    Object.keys(applied).forEach((key) => {
      if (applied[key]) params.set(key, applied[key]);
    });
    params.set('page', String(page));
    params.set('limit', '8');

    api
      .get('/jobs?' + params.toString())
      .then((result) => setData(result))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [applied, page]);

  useEffect(() => {
    load();
  }, [load]);

  const update = (field) => (e) => setFilters({ ...filters, [field]: e.target.value });

  const search = (e) => {
    e.preventDefault();
    setPage(1);
    setApplied(filters);
  };

  const clear = () => {
    setFilters(EMPTY);
    setApplied(EMPTY);
    setPage(1);
  };

  return (
    <section className="jobs">
      <div className="container">
        <div className="jobs__head">
          <h1>Find your next opportunity</h1>
          <p>Browse open roles. Sign in as a candidate to see how each one matches you.</p>
        </div>

        <form className="jobs__filters" onSubmit={search}>
          <input
            className="field__input"
            aria-label="Search by title, company or keyword"
            placeholder="Title, company or keyword"
            value={filters.q}
            onChange={update('q')}
          />
          <input
            className="field__input"
            aria-label="Location"
            placeholder="Location"
            value={filters.location}
            onChange={update('location')}
          />
          <select className="field__input" aria-label="Work mode" value={filters.workMode} onChange={update('workMode')}>
            <option value="">Any mode</option>
            <option value="remote">Remote</option>
            <option value="hybrid">Hybrid</option>
            <option value="onsite">On-site</option>
          </select>
          <select
            className="field__input"
            aria-label="Employment type"
            value={filters.employmentType}
            onChange={update('employmentType')}
          >
            <option value="">Any type</option>
            <option value="full-time">Full-time</option>
            <option value="part-time">Part-time</option>
            <option value="contract">Contract</option>
            <option value="internship">Internship</option>
            <option value="returnship">Returnship</option>
          </select>
          <select
            className="field__input"
            aria-label="Career break policy"
            value={filters.careerBreakPolicy}
            onChange={update('careerBreakPolicy')}
          >
            <option value="">Any policy</option>
            <option value="returnship">Returnship</option>
            <option value="accepts_career_breaks">Welcomes career breaks</option>
          </select>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button type="submit" className="pbtn">Search</button>
            <button type="button" className="pager-clear pbtn" onClick={clear} style={{ background: 'transparent', color: 'var(--color-primary)', border: '1.5px solid var(--color-primary)' }}>
              Clear
            </button>
          </div>
        </form>

        {error && <div className="jobs__alert" role="alert">{error}</div>}
        {loading && <p>Loading jobs...</p>}

        {!loading && !error && (
          <p className="jobs__count">
            {data.total} {data.total === 1 ? 'job' : 'jobs'} found
          </p>
        )}

        {!loading && !error && data.jobs.length === 0 && (
          <div className="jobs__empty">
            <p>No jobs match your search. Try fewer filters.</p>
          </div>
        )}

        {data.jobs.map((job) => {
          const label = policyLabel(job.careerBreakPolicy);
          return (
            <Link to={'/jobs/' + job._id} className="jcard" key={job._id}>
              <h2>{job.title}</h2>
              <p className="jcard__meta">
                {job.companyName} · {job.location}
              </p>
              <div className="tags">
                <span className="tag">{job.workMode}</span>
                <span className="tag">{job.employmentType}</span>
                {label && <span className="tag tag--accent">{label}</span>}
                {job.source === 'external' && (
                  <span className="tag tag--source">via {job.sourceName || 'external source'}</span>
                )}
              </div>
            </Link>
          );
        })}

        {data.pages > 1 && (
          <div className="pager">
            <button type="button" disabled={page <= 1} onClick={() => setPage(page - 1)}>
              Previous
            </button>
            <span>
              Page {page} of {data.pages}
            </span>
            <button type="button" disabled={page >= data.pages} onClick={() => setPage(page + 1)}>
              Next
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

export default Jobs;