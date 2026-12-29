import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/authStore';

function AdminRoute() {
  const { isAdmin, isAuthenticated, isLoading, authError } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <p className="route-status">Checking administrator access…</p>;
  }

  if (authError) {
    return <p className="route-status route-status--error" role="alert">{authError}</p>;
  }

  if (!isAuthenticated || !isAdmin) {
    return <Navigate to="/admin/login" replace state={{ from: location }} />;
  }

  return <Outlet />;
}

export default AdminRoute;
