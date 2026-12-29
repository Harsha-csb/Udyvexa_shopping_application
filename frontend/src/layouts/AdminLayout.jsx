import { Outlet } from 'react-router-dom';
import { useAuth } from '../context/authStore';
import AdminSidebar from '../components/AdminSidebar';
import ThemeToggle from '../components/ThemeToggle';
import '../styles/admin.css';

function AdminLayout() {
  const { user } = useAuth();

  return (
    <div className="admin-shell">
      <AdminSidebar />
      <div className="admin-main">
        <header className="admin-topbar">
          <div className="admin-topbar__title">
            <span>UDYVEXA / Admin</span>
          </div>
          <div className="admin-topbar__actions">
            <ThemeToggle />
            <div className="admin-topbar__user">
              <span className="admin-avatar" aria-hidden="true">
                {(user?.fullName || 'A').slice(0, 1).toUpperCase()}
              </span>
              <span>
                <strong>{user?.fullName || 'Administrator'}</strong>
                <small>Administrator</small>
              </span>
            </div>
          </div>
        </header>
        <main className="admin-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;
