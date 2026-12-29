
import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, LockKeyhole, LogIn, ShoppingBag, Sparkles } from 'lucide-react';
import FormField from '../components/FormField';
import ThemeToggle from '../components/ThemeToggle';
import { useAuth } from '../context/authStore';
import { normalizeEmail, validateLogin } from '../services/authService';

function Login() {
  const { isAuthenticated, login } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const from = location.state?.from?.pathname ?? '/';

  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  if (isAuthenticated) {
    return <Navigate to={from} replace />;
  }

  const updateField = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
    setErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
    setFormError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const nextErrors = validateLogin(form);
    setErrors(nextErrors);
    setFormError('');

    if (Object.keys(nextErrors).length > 0) return;

    setIsSubmitting(true);

    try {
      await login({ ...form, email: normalizeEmail(form.email) });
      navigate(from, { replace: true });
    } catch (error) {
      const message = error.response?.data?.message;
      setFormError(message || (error.request
        ? 'We could not reach the sign-in service. Check your connection and try again.'
        : 'We could not sign you in. Please try again.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="auth-shell auth-shell--login">
      <aside className="auth-showcase" aria-label="UDYVEXA shopping">
        <Link className="auth-showcase__brand" to="/" aria-label="UDYVEXA home">
          <span className="auth-showcase__mark"><ShoppingBag size={21} /></span>
          <span>UDYVEXA</span>
        </Link>
        <div className="auth-showcase__copy">
          <span className="auth-showcase__eyebrow"><Sparkles size={15} /> YOUR EVERYDAY, ELEVATED</span>
          <h2>Good finds.<br />Great feeling.</h2>
          <p>Thoughtful picks across style, tech and everyday essentials, all in one place.</p>
        </div>
        <div className="auth-showcase__promise">
          <LockKeyhole size={16} />
          <span>Secure sign-in. Your account, your way.</span>
        </div>
      </aside>

      <section className="auth-panel">
        <div className="auth-panel__toolbar">
          <ThemeToggle />
        </div>
        <form className="auth-card auth-card--login glass" onSubmit={handleSubmit} noValidate>
          <div className="auth-card__heading">
            <span className="auth-card__eyebrow">WELCOME BACK</span>
            <h1>Sign in to UDYVEXA</h1>
            <p className="auth-card__subtitle">Pick up right where you left off.</p>
          </div>

          {formError && (
            <p className="auth-message auth-message--error" role="alert">
              {formError}
            </p>
          )}

          <FormField
            id="login-email"
            label="Email address"
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            autoCapitalize="none"
            inputMode="email"
            value={form.email}
            onChange={updateField('email')}
            error={errors.email}
          />

          <div className="auth-password-wrap">
            <FormField
              id="login-password"
              label="Password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Enter your password"
              autoComplete="current-password"
              value={form.password}
              onChange={updateField('password')}
              error={errors.password}
            />
            <button
              type="button"
              className="auth-password-toggle"
              onClick={() => setShowPassword((visible) => !visible)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              aria-pressed={showPassword}
            >
              {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>

          <button
            type="submit"
            className="icon-button icon-button--primary auth-card__submit"
            disabled={isSubmitting}
          >
            <LogIn size={18} />
            {isSubmitting ? 'Signing in…' : 'Sign in'}
            {!isSubmitting && <ArrowRight size={17} />}
          </button>

          <p className="auth-card__footer">
            New to UDYVEXA? <Link to="/register">Create an account</Link>
          </p>
        </form>
      </section>
    </main>
  );
}

export default Login;
