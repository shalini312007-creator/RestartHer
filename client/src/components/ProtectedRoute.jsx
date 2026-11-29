// client/src/components/ProtectedRoute.jsx
// Sends visitors who are not logged in (or have the wrong role) away.
// This is only for the user's experience. The backend enforces the real permissions.

import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';

function ProtectedRoute({ roles }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <p className="container" style={{ padding: '48px 16px' }}>Loading...</p>;
  }
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/dashboard" replace />;
  }
  return <Outlet />;
}

export default ProtectedRoute;