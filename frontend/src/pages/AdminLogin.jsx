import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { KeyRound, ShieldCheck } from 'lucide-react';
import FormField from '../components/FormField';
import { useAuth } from '../context/authStore';

function AdminLogin() {
  const { isAdmin, isLoading, login, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isLoading && isAdmin) return <Navigate to="/admin/dashboard" replace />;

  const updateField = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      const result = await login(form);
      if (result.role !== 'ADMIN') {
        await logout();
        setError('This account does not have administrator access.');
        return;
      }

      navigate(location.state?.from?.pathname || '/admin/dashboard', { replace: true });
    } catch (loginError) {
      setError(loginError.response?.data?.message || 'Admin sign-in failed. Check the backend connection.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="admin-login">
      <form className="admin-login__card" onSubmit={handleSubmit}>
        <div className="admin-login__icon"><ShieldCheck size={25} /></div>
        <span className="admin-eyebrow">SECURE ADMIN AREA</span>
        <h1>Administrator sign in</h1>
        <p>Use an account that has been assigned the ADMIN role.</p>
        {error && <p className="admin-alert admin-alert--error" role="alert">{error}</p>}
        <FormField
          id="admin-email"
          label="Email"
          type="email"
          autoComplete="username"
          value={form.email}
          onChange={updateField('email')}
        />
        <FormField
          id="admin-password"
          label="Password"
          type="password"
          autoComplete="current-password"
          value={form.password}
          onChange={updateField('password')}
        />
        <button className="admin-button admin-button--primary" type="submit" disabled={isSubmitting}>
          <KeyRound size={17} />
          {isSubmitting ? 'Signing in…' : 'Sign in securely'}
        </button>
        <Link className="admin-login__store-link" to="/">Return to storefront</Link>
      </form>
    </div>
  );
}

export default AdminLogin;
