# Manual test checklist

Date: ______  Tester: ______  Browser: ______  Commit: ______

How to use: tick a box only after you saw the expected result yourself. If something fails, write what
you saw next to it. Use **throwaway accounts** with your own passwords. Never write real passwords in
this file, because the repository is public.

Setup: backend running (`MongoDB connected`), frontend running, open http://localhost:3000.
Test account names below: JS = job seeker, EM = employer, JS2 = a second job seeker.

## 1. Public pages
- [ ] Home loads with the sunrise picture, and there are no red errors in the browser console.
- [ ] Footer links open: About, How it works, Privacy, Terms, Contact.
- [ ] Contact shows the contact email.
- [ ] An unknown address such as /anything shows "Page not found".
- [ ] The browser tab title changes on each page.

## 2. Registration and login
- [ ] Register JS: the form shows errors for a short name, an invalid email and a weak password.
- [ ] A valid registration lands on the dashboard, and the navbar shows "Hi, name".
- [ ] Registering the same email again shows "That email is already registered".
- [ ] Log out, then log in with a wrong password: "Invalid email or password".
- [ ] Log in with the right password: lands on the dashboard.
- [ ] Refresh the page: still logged in. Close the tab and reopen the site: logged out.

## 3. Access control (use the address bar)
- [ ] Logged out, open /candidate/dashboard: redirected to Login.
- [ ] Logged in as JS, open /employer/dashboard: sent to JS's own dashboard.
- [ ] Logged in as EM, open /candidate/profile: sent to EM's own dashboard.
- [ ] Logged out, open /account/settings: redirected to Login.

## 4. Employer: jobs
- [ ] EM: "Post a job" with an empty form shows a clear error, and the page scrolls to it.
- [ ] A description shorter than 30 characters is refused.
- [ ] Create a published job: it appears on the dashboard and on /jobs.
- [ ] Edit the title and save: the change shows.
- [ ] Close the job: it disappears from /jobs. Publish again: it returns.
- [ ] A draft job does not appear on /jobs.

## 5. Job search
- [ ] Search by keyword, location, work mode, employment type and policy filters. "Clear" resets them.
- [ ] A search with no matches shows "No jobs match your search".
- [ ] Job details show the policy tag only when the employer stated one.

## 6. Job seeker profile and matching
- [ ] JS: add 3 skills, a work mode and target roles, then save: a green "Profile saved" bar shows.
- [ ] Refresh: the saved profile is still there.
- [ ] Dashboard shows ranked matches with matched, unconfirmed and not-evidenced chips.
- [ ] Add one more skill that a job requires, then save: that job's score goes up.
- [ ] Tick "I took a career break" and add details: **no job score changes**.
- [ ] Skill gaps page lists skills with the "no verified resources yet" note and no invented links.
- [ ] A job's page shows "How you match" for JS, and nothing for a logged-out visitor.

## 7. Applications and saved jobs
- [ ] JS: Save job, then save again: "Job is already saved". It appears under Saved jobs. Remove works.
- [ ] Apply with a cover note: success. Apply again: "You have already applied to this job".
- [ ] Applications page shows "Submitted" and a timeline.
- [ ] EM: Applications for that job lists JS. "View and update" shows the profile and skills.
- [ ] EM: no phone number is visible. The career break is visible only if JS allowed it.
- [ ] EM: Shortlist: the status changes. JS's timeline shows it.
- [ ] JS: Withdraw: status "Withdrawn". EM cannot change a withdrawn application.
- [ ] JS2 cannot open JS's application. EM2 (another employer) cannot see EM's applications.

## 7a. Thunai (navbar)
- [ ] Logged out: "How do I log in?" gives steps and buttons. "Show my top matches" asks her to log in first.
- [ ] Logged in as JS: "Show my top matches" lists real jobs. "Is my profile complete?" works.
- [ ] Logged in as EM: "Applications I received" shows real counts. "Show my top matches" says it is for job seekers.
- [ ] "What is the weather?" gets an honest "I'm not sure".
- [ ] At most 3 suggestion chips show, and a clicked chip disappears.
- [ ] The Escape key closes the panel. Logging out and in starts a fresh chat.

## 8. Account deletion (throwaway accounts only)
- [ ] Settings with an empty password: error. A wrong password: "That password is not correct".
- [ ] Correct password plus the tick box: lands on "Your account has been deleted".
- [ ] Logging in with the deleted email fails.
- [ ] A deleted job seeker's applications no longer show for the employer.
- [ ] A deleted employer's jobs no longer show on /jobs.

## 9. Layout and accessibility
- [ ] Phone-width window: the menu button works, nothing scrolls sideways, pages stay readable.
- [ ] Tab key: every button and link can be reached, and a visible focus ring shows.
- [ ] Errors are shown in words and are not only a colour.

## 10. Backend checks (browser address bar)
- [ ] http://localhost:5000/api/health shows `"database":"connected"`.
- [ ] http://localhost:5000/api/profile/me without logging in: "Please log in to continue".
- [ ] The browser console shows no secret values, and the page source has no passwords or tokens.

## 11. Automated tests
- [ ] `node server\tests\matching.test.js` shows `19 passed, 0 failed`.
- [ ] `node research\evaluate-ranking.js --selftest` and the skill-gap self-test both pass.

## 12. Before any deployment
- [ ] No `.env` file is tracked: `git ls-files | findstr ".env"` shows only `.env.example` files.
- [ ] Test and demo accounts and any "(test data)" jobs are deleted.
- [ ] The Privacy and Terms drafts have been reviewed by someone qualified.
- [ ] The live site has been tested with this same checklist.