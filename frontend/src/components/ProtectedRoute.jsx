import { Link, Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/authStore';

/**
 * Wraps routes that require a signed-in user.
 *
 * Logged-out visitors are sent to `/login`. `replace` is used so the protected
 * URL never stays in the history stack — pressing the browser Back button then
 * cannot reveal the protected page. The attempted location is passed along so
 * the login page can return the user there after a successful sign-in.
 */
function ProtectedRoute({ requiredRole }) {
  const { isAuthenticated, isAdmin, isLoading, authError, user } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <p className="route-status">Checking your session…</p>;
  }

  if (authError) {
    return <p className="route-status route-status--error" role="alert">{authError}</p>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (requiredRole && user?.role !== requiredRole) {
    return (
      <section className="page">
        <div className="glass empty-state" role="alert">
          <h2>Customer account required</h2>
          <p>Checkout and order history are available to customer accounts.</p>
          {isAdmin && <p>You are signed in with an administrator account.</p>}
          <Link to="/" className="btn btn--primary">Return to the store</Link>
        </div>
      </section>
    );
  }

  return <Outlet />;
}

export default ProtectedRoute;
