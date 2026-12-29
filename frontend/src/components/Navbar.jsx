import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ClipboardList,
  Heart,
  LayoutDashboard,
  LogIn,
  LogOut,
  Search,
  ShoppingCart,
  UserCheck,
} from 'lucide-react';
import { getDisplayName, useAuth } from '../context/authStore';
import { useStore } from '../context/store';
import ThemeToggle from './ThemeToggle';

function Navbar() {
  const [logoutError, setLogoutError] = useState('');
  const { cartCount, wishlistIds } = useStore();
  const { user, isAuthenticated, isAdmin, isLoading, logout } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const activeQuery = searchParams.get('q') ?? '';

  const handleSubmit = (event) => {
    event.preventDefault();
    const value = event.currentTarget.elements.search.value.trim();
    navigate(value ? `/products?q=${encodeURIComponent(value)}` : '/products');
  };

  const handleLogout = async () => {
    setLogoutError('');
    try {
      await logout();
      // Send the signed-out user back to the homepage (replace so Back cannot
      // return to a now-protected page).
      navigate('/', { replace: true });
    } catch {
      setLogoutError('Could not sign out. Please try again.');
    }
  };

  return (
    <header className="navbar">
      <form className="navbar__search" role="search" onSubmit={handleSubmit}>
        <Search size={18} />
        {/* Keyed by the active query so clearing the search on the products
            page also resets this field. */}
        <input
          key={activeQuery}
          type="search"
          name="search"
          defaultValue={activeQuery}
          placeholder="Search UDYVEXA products"
          aria-label="Search products"
        />
      </form>

      <div className="navbar__actions">
        <ThemeToggle />
        {logoutError && <span className="navbar__logout-error" role="alert">{logoutError}</span>}
        {!isLoading && isAdmin && (
          <Link
            to="/admin/dashboard"
            className="icon-button"
            aria-label="Admin Dashboard"
          >
            <LayoutDashboard size={18} />
            <span className="icon-button__label">Admin Dashboard</span>
          </Link>
        )}
        {(!isAuthenticated || user?.role === 'CUSTOMER') && (
          <Link to="/orders" className="icon-button" aria-label="My orders">
            <ClipboardList size={18} />
            <span className="icon-button__label">Orders</span>
          </Link>
        )}

        <Link to="/wishlist" className="icon-button" aria-label={`Wishlist, ${wishlistIds.length} items`}>
          <Heart size={18} />
          <span className="icon-button__label">Wishlist</span>
          {wishlistIds.length > 0 && <span className="icon-button__badge">{wishlistIds.length}</span>}
        </Link>

        <Link to="/cart" className="icon-button" aria-label={`Cart, ${cartCount} items`}>
          <ShoppingCart size={18} />
          <span className="icon-button__label">Cart</span>
          {cartCount > 0 && <span className="icon-button__badge">{cartCount}</span>}
        </Link>

        {isAuthenticated ? (
          <div className="navbar__user">
            <span className="navbar__user-chip" title={user.email}>
              <UserCheck size={18} />
              <span className="navbar__user-name">{getDisplayName(user)}</span>
            </span>
            <button
              type="button"
              className="icon-button"
              onClick={handleLogout}
              aria-label="Log out of UDYVEXA"
            >
              <LogOut size={18} />
              <span className="icon-button__label">Logout</span>
            </button>
          </div>
        ) : (
          <Link to="/login" className="icon-button icon-button--primary">
            <LogIn size={18} />
            <span className="icon-button__label">Login</span>
          </Link>
        )}
      </div>
    </header>
  );
}

export default Navbar;
