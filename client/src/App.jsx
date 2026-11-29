// client/src/App.jsx
import { Routes, Route } from 'react-router-dom';
import PublicLayout from './layouts/PublicLayout.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import DashboardRedirect from './components/DashboardRedirect.jsx';
import Home from './pages/public/Home.jsx';
import Login from './pages/auth/Login.jsx';
import Register from './pages/auth/Register.jsx';
import CandidateDashboard from './pages/candidate/CandidateDashboard.jsx';
import CandidateProfile from './pages/candidate/CandidateProfile.jsx';
import EmployerDashboard from './pages/employer/EmployerDashboard.jsx';

function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<DashboardRedirect />} />

        <Route element={<ProtectedRoute roles={['candidate']} />}>
          <Route path="/candidate/dashboard" element={<CandidateDashboard />} />
          <Route path="/candidate/profile" element={<CandidateProfile />} />
        </Route>

        <Route element={<ProtectedRoute roles={['employer']} />}>
          <Route path="/employer/dashboard" element={<EmployerDashboard />} />
        </Route>
      </Route>
    </Routes>
  );
}

export default App;