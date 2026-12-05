// client/src/App.jsx
import { Routes, Route } from 'react-router-dom';
import PublicLayout from './layouts/PublicLayout.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import DashboardRedirect from './components/DashboardRedirect.jsx';
import ScrollToMessages from './components/ScrollToMessages.jsx';
import Home from './pages/public/Home.jsx';
import Jobs from './pages/public/Jobs.jsx';
import JobDetails from './pages/public/JobDetails.jsx';
import About from './pages/public/About.jsx';
import HowItWorks from './pages/public/HowItWorks.jsx';
import Privacy from './pages/public/Privacy.jsx';
import Terms from './pages/public/Terms.jsx';
import Contact from './pages/public/Contact.jsx';
import AccountDeleted from './pages/public/AccountDeleted.jsx';
import NotFound from './pages/public/NotFound.jsx';
import Login from './pages/auth/Login.jsx';
import Register from './pages/auth/Register.jsx';
import AccountSettings from './pages/account/AccountSettings.jsx';
import CandidateDashboard from './pages/candidate/CandidateDashboard.jsx';
import CandidateProfile from './pages/candidate/CandidateProfile.jsx';
import SavedJobs from './pages/candidate/SavedJobs.jsx';
import Applications from './pages/candidate/Applications.jsx';
import SkillGap from './pages/candidate/SkillGap.jsx';
import EmployerDashboard from './pages/employer/EmployerDashboard.jsx';
import JobForm from './pages/employer/JobForm.jsx';
import JobApplications from './pages/employer/JobApplications.jsx';
import ApplicationDetail from './pages/employer/ApplicationDetail.jsx';

function App() {
  return (
    <>
      <ScrollToMessages />
      <Routes>
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/jobs" element={<Jobs />} />
          <Route path="/jobs/:id" element={<JobDetails />} />
          <Route path="/about" element={<About />} />
          <Route path="/how-it-works" element={<HowItWorks />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/account-deleted" element={<AccountDeleted />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/dashboard" element={<DashboardRedirect />} />

          <Route element={<ProtectedRoute />}>
            <Route path="/account/settings" element={<AccountSettings />} />
          </Route>

          <Route element={<ProtectedRoute roles={['candidate']} />}>
            <Route path="/candidate/dashboard" element={<CandidateDashboard />} />
            <Route path="/candidate/profile" element={<CandidateProfile />} />
            <Route path="/candidate/saved-jobs" element={<SavedJobs />} />
            <Route path="/candidate/applications" element={<Applications />} />
            <Route path="/candidate/skill-gap" element={<SkillGap />} />
          </Route>

          <Route element={<ProtectedRoute roles={['employer']} />}>
            <Route path="/employer/dashboard" element={<EmployerDashboard />} />
            <Route path="/employer/jobs/new" element={<JobForm />} />
            <Route path="/employer/jobs/:id/edit" element={<JobForm />} />
            <Route path="/employer/jobs/:id/applications" element={<JobApplications />} />
            <Route path="/employer/applications/:id" element={<ApplicationDetail />} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </>
  );
}

export default App;