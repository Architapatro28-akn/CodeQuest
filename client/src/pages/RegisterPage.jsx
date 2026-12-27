import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

export function RegisterPage() {
  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: '',
    username: '',
    email: '',
    password: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setFieldErrors({});

    // Quick client-side feedback before hitting the API
    const nextErrors = {};
    if (form.fullName.trim().length < 2) nextErrors.fullName = 'Enter your full name.';
    if (!/^[a-zA-Z0-9_]{3,30}$/.test(form.username.trim())) {
      nextErrors.username = '3–30 chars: letters, numbers, or underscores only.';
    }
    if (!form.email.includes('@')) nextErrors.email = 'Enter a valid email address.';
    if (form.password.length < 8) nextErrors.password = 'Use at least 8 characters.';

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      return;
    }

    setSubmitting(true);
    try {
      const res = await register({
        fullName: form.fullName.trim(),
        username: form.username.trim(),
        email: form.email.trim(),
        password: form.password,
      });
      showToast(res.message || 'Account created!', 'success');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      if (Array.isArray(err.details)) {
        const mapped = {};
        for (const item of err.details) {
          if (!mapped[item.field]) mapped[item.field] = item.message;
        }
        setFieldErrors(mapped);
      }
      setError(err.message || 'Unable to create your account.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="auth-page">
      <div className="container" style={{ display: 'flex', justifyContent: 'center' }}>
        <div className="card auth-card">
          <div className="auth-header">
            <h1 style={{ fontSize: 'var(--text-2xl)' }}>Create your account</h1>
            <p className="text-secondary" style={{ fontSize: 'var(--text-sm)' }}>
              Start learning for free and track your XP, streaks, and badges.
            </p>
          </div>

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            {error && (
              <div className="auth-alert" role="alert" id="register-error">
                {error}
              </div>
            )}

            <div className="field">
              <label htmlFor="register-fullname" className="field-label">
                Full name
              </label>
              <input
                id="register-fullname"
                type="text"
                className={`field-input${fieldErrors.fullName ? ' field-input-error' : ''}`}
                placeholder="Ada Lovelace"
                autoComplete="name"
                value={form.fullName}
                onChange={handleChange('fullName')}
                required
              />
              {fieldErrors.fullName && <span className="field-error">{fieldErrors.fullName}</span>}
            </div>

            <div className="field">
              <label htmlFor="register-username" className="field-label">
                Username
              </label>
              <input
                id="register-username"
                type="text"
                className={`field-input${fieldErrors.username ? ' field-input-error' : ''}`}
                placeholder="ada_codes"
                autoComplete="username"
                value={form.username}
                onChange={handleChange('username')}
                required
              />
              {fieldErrors.username ? (
                <span className="field-error">{fieldErrors.username}</span>
              ) : (
                <span className="field-hint">Letters, numbers, and underscores only.</span>
              )}
            </div>

            <div className="field">
              <label htmlFor="register-email" className="field-label">
                Email address
              </label>
              <input
                id="register-email"
                type="email"
                className={`field-input${fieldErrors.email ? ' field-input-error' : ''}`}
                placeholder="ada@example.com"
                autoComplete="email"
                value={form.email}
                onChange={handleChange('email')}
                required
              />
              {fieldErrors.email && <span className="field-error">{fieldErrors.email}</span>}
            </div>

            <div className="field">
              <label htmlFor="register-password" className="field-label">
                Password
              </label>
              <div className="password-wrap">
                <input
                  id="register-password"
                  type={showPassword ? 'text' : 'password'}
                  className={`field-input${fieldErrors.password ? ' field-input-error' : ''}`}
                  style={{ paddingRight: '2.75rem' }}
                  placeholder="At least 8 characters"
                  autoComplete="new-password"
                  value={form.password}
                  onChange={handleChange('password')}
                  required
                />
                <button
                  type="button"
                  id="register-toggle-password"
                  className="password-toggle"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {fieldErrors.password && <span className="field-error">{fieldErrors.password}</span>}
            </div>

            <button
              type="submit"
              id="register-submit-btn"
              className="btn btn-primary btn-block"
              disabled={submitting}
            >
              <UserPlus size={16} />
              {submitting ? 'Creating account...' : 'Create account'}
            </button>
          </form>

          <p className="auth-footer">
            Already have an account?{' '}
            <Link to="/login" className="auth-link">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
