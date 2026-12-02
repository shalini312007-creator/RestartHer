// client/src/pages/candidate/SkillGap.jsx
// Shows the skills that appear most often in the candidate's matched jobs
// but are not evidenced in her profile. Gaps are suggestions, never judgments.

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api.js';
import '../Dashboard.css';
import '../public/Jobs.css';
import './Tracker.css';

function SkillGap() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    api
      .get('/skill-gap/summary')
      .then((data) => {
        if (active) setSummary(data.summary);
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
      <div className="container" style={{ maxWidth: '860px' }}>
        <div className="dash__head">
          <h1>Your skill gaps</h1>
          <p>
            These are skills that open jobs ask for and that we could not see in your profile. You
            may already have some of them.{' '}
            <Link to="/candidate/profile">Add them to your profile</Link> and your matches update.
          </p>
        </div>

        {loading && <p>Loading your skill gaps...</p>}
        {error && <div className="dash__alert" role="alert">{error}</div>}

        {summary && summary.topGaps.length === 0 && (
          <div className="dash__empty">
            <p>
              No gaps to show right now. This happens when there are no open jobs yet, or when your
              profile already covers what they ask for.
            </p>
          </div>
        )}

        {summary && summary.topGaps.length > 0 && (
          <>
            <p className="dash__meta">Based on {summary.jobsAnalyzed} open job(s).</p>

            <div className="dash__list">
              {summary.topGaps.map((gap) => (
                <article className="dash__card" key={gap.skill}>
                  <div className="dash__card-top">
                    <div>
                      <h3 style={{ textTransform: 'capitalize' }}>{gap.skill}</h3>
                      <p className="dash__meta">
                        Required in {gap.jobsRequiring} job(s) · Preferred in {gap.jobsPreferring}{' '}
                        job(s)
                      </p>
                    </div>
                    <span className={'chip ' + (gap.status === 'unconfirmed' ? 'chip--warn' : 'chip--muted')}>
                      {gap.status === 'unconfirmed' ? 'Unconfirmed' : 'Not evidenced'}
                    </span>
                  </div>

                  <p style={{ margin: '12px 0 4px' }}>
                    <strong>What to do:</strong> {gap.learning.topic}
                  </p>
                  <p className="dash__meta" style={{ margin: 0 }}>
                    <strong>Practice task:</strong> {gap.learning.practiceTask}
                  </p>
                  <p className="dash__note">{gap.learning.resourcesNote}</p>
                </article>
              ))}
            </div>
          </>
        )}

        <p className="dash__note" style={{ marginTop: '24px' }}>
          A gap means "not evidenced in your profile". It does not prove you lack the skill, and
          resume text cannot measure real ability.
        </p>
      </div>
    </section>
  );
}

export default SkillGap;