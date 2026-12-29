
import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { UserCheck } from 'lucide-react';
import FormField from '../components/FormField';
import { registerUser, MIN_PASSWORD_LENGTH, validateRegister } from '../services/authService';

function Register() {
  const location = useLocation();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: ''
  });

  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const updateField = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const nextErrors = validateRegister(form);
    setErrors(nextErrors);
    setFormError('');

    if (Object.keys(nextErrors).length > 0) return;

    setIsSubmitting(true);

    try {
      const result = await registerUser({
        fullName: form.name,
        email: form.email,
        password: form.password
      });

      setFormError('');
      alert(result.message || 'Registration successful!');
      navigate('/login', { replace: true, state: { from: location.state?.from } });

    } catch (error) {
      setFormError(
        error.response?.data?.message || 'Registration failed. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="auth-shell">
      <form className="auth-card glass" onSubmit={handleSubmit} noValidate>
        <h1>Create your UDYVEXA account</h1>

        <p className="auth-card__subtitle">
          Join UDYVEXA to save your cart, wishlist and orders.
        </p>

        {formError && (
          <p className="auth-message auth-message--error" role="alert">
            {formError}
          </p>
        )}

        <FormField
          id="register-name"
          label="Full name"
          type="text"
          placeholder="Your name"
          autoComplete="name"
          value={form.name}
          onChange={updateField('name')}
          error={errors.name}
        />

        <FormField
          id="register-email"
          label="Email"
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
          value={form.email}
          onChange={updateField('email')}
          error={errors.email}
        />

        <FormField
          id="register-password"
          label="Password"
          type="password"
          placeholder="Create a password"
          autoComplete="new-password"
          value={form.password}
          onChange={updateField('password')}
          error={errors.password}
          hint={`At least ${MIN_PASSWORD_LENGTH} characters.`}
        />

        <button
          type="submit"
          className="icon-button icon-button--primary auth-card__submit"
          disabled={isSubmitting}
        >
          <UserCheck size={18} />
          {isSubmitting ? 'Creating account…' : 'Create account'}
        </button>

        <p className="auth-card__footer">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </form>
    </div>
  );
}

export default Register;
