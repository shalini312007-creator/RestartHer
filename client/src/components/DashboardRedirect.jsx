// client/src/components/DashboardRedirect.jsx
// /dashboard sends each person to the dashboard for their role.

import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';

function DashboardRedirect() {
  const { user, loading } = useAuth();

  if (loading) {
    return <p className="container" style={{ padding: '48px 16px' }}>Loading...</p>;
  }
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === 'candidate') return <Navigate to="/candidate/dashboard" replace />;
  if (user.role === 'employer') return <Navigate to="/employer/dashboard" replace />;
  return <Navigate to="/" replace />;
}

export default DashboardRedirect;