// client/src/pages/candidate/CandidateDashboard.jsx
// Shows the candidate's top job matches from the backend.

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';
import { api } from '../../services/api.js';
import '../Dashboard.css';

function CandidateDashboard() {
  const { user } = useAuth();
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    api
      .get('/recommendations?method=hybrid&limit=3')
      .then((data) => {
        if (active) setResults(data.results);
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
          <p>Here are the roles that fit your skills best right now.</p>
          <p>
            <Link to="/candidate/profile">Complete your profile</Link> to improve your matches.
          </p>
        </div>

        <h2 className="dash__section-title">Your top matches</h2>

        {loading && <p>Loading your matches...</p>}
        {error && <div className="dash__alert" role="alert">{error}</div>}

        {!loading && !error && results.length === 0 && (
          <div className="dash__empty">
            <p>No open jobs to match yet. Matches appear here as employers publish roles.</p>
          </div>
        )}

        <div className="dash__list">
          {results.map(({ job, match }) => (
            <article className="dash__card" key={job._id}>
              <div className="dash__card-top">
                <div>
                  <h3>{job.title}</h3>
                  <p className="dash__meta">
                    {job.companyName} · {job.location} · {job.workMode}
                  </p>
                </div>
                <span className="dash__score">{Math.round(match.score)}%</span>
              </div>

              <div className="dash__chips">
                {match.matchedRequiredSkills.map((s) => (
                  <span className="chip chip--ok" key={'m' + s}>{s} matched</span>
                ))}
                {match.unconfirmedRequiredSkills.map((s) => (
                  <span className="chip chip--warn" key={'u' + s}>{s} unconfirmed</span>
                ))}
                {match.notEvidencedRequiredSkills.map((s) => (
                  <span className="chip chip--muted" key={'n' + s}>{s} not evidenced</span>
                ))}
              </div>

              <p className="dash__note">
                The score is a match indicator, not a prediction of hiring success. A skill
                marked "not evidenced" is one we could not see in your profile. You may still
                have it.
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default CandidateDashboard;