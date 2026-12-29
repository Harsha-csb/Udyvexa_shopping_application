import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Boxes,
  ChartNoAxesCombined,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  MessageSquareText,
  PackageSearch,
  Settings,
  Tags,
  Users,
  X,
  Menu,
} from 'lucide-react';
import { useAuth } from '../context/authStore';
import logo from '../../image/udyvexa-mark-CN-7IlFo.png';

const links = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/products', label: 'Products', icon: PackageSearch },
  { to: '/admin/categories', label: 'Categories', icon: Tags },
  { to: '/admin/orders', label: 'Orders', icon: ClipboardList },
  { to: '/admin/customers', label: 'Customers', icon: Users },
  { to: '/admin/inventory', label: 'Inventory', icon: Boxes },
  { to: '/admin/reviews', label: 'Reviews', icon: MessageSquareText },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
];

function AdminSidebar() {
  const [isOpen, setIsOpen] = useState(false);
  const [logoutError, setLogoutError] = useState('');
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    setLogoutError('');
    try {
      await logout();
      navigate('/admin/login', { replace: true });
    } catch {
      setLogoutError('Sign out failed. Try again.');
    }
  };

  return (
    <>
      <button
        className="admin-menu-toggle"
        type="button"
        aria-label="Open admin navigation"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(true)}
      >
        <Menu size={20} />
      </button>
      <button
        className={`admin-sidebar-backdrop${isOpen ? ' is-open' : ''}`}
        type="button"
        aria-label="Close admin navigation"
        onClick={() => setIsOpen(false)}
      />
      <aside className={`admin-sidebar${isOpen ? ' is-open' : ''}`}>
        <div className="admin-brand">
          <Link to="/" className="admin-brand__home" aria-label="UDYVEXA home">
            <img className="admin-brand__logo" src={logo} alt="UDYVEXA" />
            <span>
              <strong>UDYVEXA</strong>
              <small>STORE ADMIN</small>
            </span>
          </Link>
          <button
            type="button"
            className="admin-sidebar__close"
            aria-label="Close admin navigation"
            onClick={() => setIsOpen(false)}
          >
            <X size={18} />
          </button>
        </div>
        <div className="admin-nav-label">WORKSPACE</div>
        <nav className="admin-nav" aria-label="Admin navigation">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => `admin-nav__link${isActive ? ' is-active' : ''}`}
              onClick={() => setIsOpen(false)}
            >
              <Icon size={18} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="admin-sidebar__bottom">
          {logoutError && <p className="admin-sidebar__error" role="alert">{logoutError}</p>}
          <div className="admin-sidebar__insight">
            <ChartNoAxesCombined size={18} />
            <span>Store operations</span>
          </div>
          <button type="button" className="admin-nav__link admin-logout" onClick={handleLogout}>
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}

export default AdminSidebar;
