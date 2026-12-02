// client/src/App.jsx
import { Routes, Route } from 'react-router-dom';
import PublicLayout from './layouts/PublicLayout.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import DashboardRedirect from './components/DashboardRedirect.jsx';
import ScrollToMessages from './components/ScrollToMessages.jsx';
import Home from './pages/public/Home.jsx';
import Jobs from './pages/public/Jobs.jsx';
import JobDetails from './pages/public/JobDetails.jsx';
import Login from './pages/auth/Login.jsx';
import Register from './pages/auth/Register.jsx';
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
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/dashboard" element={<DashboardRedirect />} />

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
        </Route>
      </Routes>
    </>
  );
}

export default App;