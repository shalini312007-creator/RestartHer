# ReStartHer

**Restart your career. Rediscover your potential.**

An explainable, skill-aware job-matching platform for women returning to work after a career break.

> **Status (December 5, 2026):** working on a local machine. **Not deployed yet.** This is a student
> project, not a company. Nothing here is a validated finding about real hiring. See
> [Limitations](#limitations).

## What it does

- Job seekers build a profile (skills, experience, preferences). Career-break details are optional.
- Jobs are ranked for each job seeker, with an explanation: **matched**, **unconfirmed** and
  **not evidenced** skills. A skill that is not listed is never called "missing".
- A skill-gap page shows which skills open jobs ask for that are not evidenced in the profile.
- Employers post jobs and say honestly whether a role is a returnship, welcomes career breaks, or has
  no stated policy. The system never labels a job for them.
- Job seekers can save jobs, apply, and track applications. Employers review applications to their own
  jobs and update their status.
- **Thunai** is a rule-based helper in the navbar. It answers questions about the site for visitors,
  job seekers and employers. It is **not** an AI language model, and it says so.
- Users can delete their own account and its data.

**Career-break information is never an input to any match score.** Automated tests check this
(`server/tests/matching.test.js`).

## What is not built yet

Password reset, email verification, resume upload, notifications, learning-resource links (none are
added until each link is checked), employer verification, an admin panel and job imports from external
sources. The `admin` role exists in the database model, but there is no admin page and no way to
create an admin through the site.

## Tech stack

| Part | Tools (versions installed) |
|---|---|
| Frontend | React 18.2.0, React Router 6.30.6, Vite 4.5.3, lucide-react 0.363.0, plain CSS |
| Backend | Node.js, Express 4.22.3, Mongoose 6.13.11 |
| Database | MongoDB Atlas |
| Security packages | bcryptjs 2.4.3, jsonwebtoken 9.0.2, helmet 6.2.0, express-rate-limit 6.11.2, cors 2.8.5, express-mongo-sanitize 2.2.0 |
| Matching | Rule-based scoring plus TF-IDF text similarity. No pretrained model, no paid AI service. |

Developed and tested on **Node.js 14.21.3** and npm 6.14.18 on Windows. Package versions were chosen
because they support Node 14. Other Node versions are untested.

## Project structure

```
client/      React frontend
  src/components, pages, layouts, hooks, context, services, constants, styles
server/      Express backend
  config, models, routes, controllers, services, middleware, validators, utils, tests
research/    Reproducible evaluation (kept separate from the application)
docs/        Test checklist and documentation
```

The matching code in `server/services/matching/` has no database access, so the research scripts reuse
exactly the same code the application runs.

## Run it locally (Windows Command Prompt)

You need Node.js, Git, and a MongoDB Atlas database with its own user. Use a database user that can
read and write **only this project's database**.

**1. Backend**

```
cd server
npm install
```

Create `server/.env` by copying `server/.env.example`, and fill in your own values:

| Variable | Meaning |
|---|---|
| `NODE_ENV` | `development` |
| `PORT` | `5000` |
| `MONGODB_URI` | Your Atlas connection string. Secret. |
| `CLIENT_URL` | `http://localhost:3000` (the only website allowed to call the API) |
| `JWT_SECRET` | A long random string. Secret. Generate one with the command below. |
| `JWT_EXPIRES_IN` | `7d` |

```
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

```
npm start
```

Expected: `MongoDB connected: ...` and `Server running on http://localhost:5000`.

**2. Frontend** (a second terminal)

```
cd client
npm install
npm run dev
```

Open **http://localhost:3000** (use `localhost`, not `127.0.0.1`, because the API only allows that origin).
`client/.env.example` shows the optional `VITE_API_URL` setting.

**Never commit `.env` files.** `.gitignore` excludes them.

## Tests and research scripts

From the project root:

```
node server\tests\matching.test.js
node research\benchmark-career-break.js
node research\evaluate-ranking.js --selftest
node research\evaluate-skill-gaps.js --selftest
```

`research/README.md` explains the research questions, what is done, and what is pending (human labels,
real job data, pretrained-model comparison). `docs/manual-test-checklist.md` lists the manual tests.

## Security notes

Implemented: password hashing, JWT login with server-side role checks, input validation, rate limiting
on login, registration, Thunai and deletion, security headers (helmet), restricted CORS, protection
against database operator injection, ownership checks on applications and jobs, and safe error
messages. **This does not mean the site is production-secure.** It has had no independent security
review.

Known issues and trade-offs:
- The login token is kept in the browser's session storage. It is cleared when the tab closes, but
  script injection on the site could read it.
- The old Node 14 runtime no longer receives security fixes.
- `npm audit` reports 2 moderate findings in React Router 6 (open redirects via user-supplied links, and
  server-side rendering). The app uses fixed internal links and no server rendering. The suggested fix is
  React Router 7, which needs a newer Node.
- Test and demo accounts must be removed before any deployment.

## Limitations

- Match scores are indicators on a 0 to 100 scale, **not predictions of hiring success**. Resume text
  cannot measure real ability.
- Text similarity measures word overlap, not meaning.
- The matching weights were chosen by the author and have not been tuned on real hiring data.
- No employer is verified. A job being listed is not an endorsement.
- All fairness results so far use **synthetic** test data only.
- Privacy and Terms pages are plain-language drafts, not legal advice, and need review before real
  users sign up.
- Any job whose company name contains "(test data)" is demo data.

## Privacy

Employers see a job seeker's profile only after she applies. Phone numbers are never shown to employers.
Career-break details are shown only if she chooses. See the Privacy page in the app.

## Contact

restarthercareer@gmail.com