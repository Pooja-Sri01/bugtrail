import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import ErrorBox from '../components/ErrorBox.jsx';
import { BugTrailLogo, CheckShieldIcon, EyeIcon, EyeOffIcon, LayersIcon, StatusIcon } from '../components/Icons.jsx';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function AuthPage({ mode }) {
  const isRegister = mode === 'register';
  const { login, register } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [fieldErrors, setFieldErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  // Clear stale errors when switching between /login and /register.
  useEffect(() => {
    setError(null);
    setFieldErrors({});
    setShowPassword(false);
  }, [mode]);

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const errs = {};
    if (isRegister) {
      const trimmedName = form.name.trim();
      if (trimmedName.length < 2 || trimmedName.length > 60) {
        errs.name = 'Name must be between 2 and 60 characters.';
      }
    }
    if (!EMAIL_RE.test(form.email.trim())) {
      errs.email = 'Enter a valid email address.';
    }
    if (isRegister) {
      if (form.password.length < 8) {
        errs.password = 'Password must be at least 8 characters.';
      } else if (form.password.length > 72) {
        errs.password = 'Password must be 72 characters or fewer.';
      }
    } else if (!form.password) {
      errs.password = 'Password is required.';
    }
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    if (!validateForm()) return;
    setBusy(true);
    try {
      if (isRegister) {
        await register({
          name: form.name.trim(),
          email: form.email.trim(),
          password: form.password,
        });
      } else {
        await login({
          email: form.email.trim(),
          password: form.password,
        });
      }
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-shell">
      <aside className="auth-brand-panel" aria-label="BugTrail overview">
        <div className="brand-lockup">
          <BugTrailLogo size={26} />
          <span>BugTrail</span>
        </div>

        <div className="auth-hero">
          <span className="auth-eyebrow">Issue Tracking &amp; Triage</span>
          <h1>Track every bug from report to resolution.</h1>
          <p>
            A focused workspace for engineering teams to log issues, enforce status transitions, and monitor live resolution progress.
          </p>

          <ul className="auth-features">
            <li>
              <span className="auth-feature-icon">
                <CheckShieldIcon size={18} />
              </span>
              <div>
                <strong>Validated Status Workflow</strong>
                <span>Enforces legal transitions across open, in-progress, resolved, and closed states.</span>
              </div>
            </li>
            <li>
              <span className="auth-feature-icon">
                <LayersIcon size={18} />
              </span>
              <div>
                <strong>Priority &amp; Label Organization</strong>
                <span>Filter issues instantly by severity, workflow state, and title search.</span>
              </div>
            </li>
            <li>
              <span className="auth-feature-icon">
                <StatusIcon status="resolved" size={18} />
              </span>
              <div>
                <strong>Real-Time Workspace Metrics</strong>
                <span>Live aggregation counters keep your team aligned on open and resolved work.</span>
              </div>
            </li>
          </ul>
        </div>

        <p className="small muted">BugTrail Workspace &middot; MERN Issue Tracker</p>
      </aside>

      <main className="auth-panel">
        <form className="card auth-card" onSubmit={onSubmit} noValidate>
          <div className="auth-mobile-brand brand-lockup">
            <BugTrailLogo size={24} />
            <span>BugTrail</span>
          </div>

          <div className="auth-card-header">
            <h2>{isRegister ? 'Create your account' : 'Welcome back'}</h2>
            <p className="muted small">
              {isRegister ? 'Set up your BugTrail workspace credentials.' : 'Sign in to continue to your issue workspace.'}
            </p>
          </div>

          {isRegister && (
            <div className="field">
              <label htmlFor="auth-name">Full name</label>
              <input
                id="auth-name"
                name="name"
                type="text"
                value={form.name}
                onChange={onChange}
                placeholder="Jane Doe"
                autoComplete="name"
                aria-invalid={Boolean(fieldErrors.name)}
                aria-describedby={fieldErrors.name ? 'auth-name-err' : undefined}
              />
              {fieldErrors.name && (
                <span id="auth-name-err" className="field-error">
                  {fieldErrors.name}
                </span>
              )}
            </div>
          )}

          <div className="field">
            <label htmlFor="auth-email">Email address</label>
            <input
              id="auth-email"
              name="email"
              type="email"
              value={form.email}
              onChange={onChange}
              placeholder="you@company.com"
              autoComplete="email"
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={fieldErrors.email ? 'auth-email-err' : undefined}
            />
            {fieldErrors.email && (
              <span id="auth-email-err" className="field-error">
                {fieldErrors.email}
              </span>
            )}
          </div>

          <div className="field">
            <label htmlFor="auth-password">Password</label>
            <div className="input-wrap">
              <input
                id="auth-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                value={form.password}
                onChange={onChange}
                placeholder={isRegister ? 'At least 8 characters' : 'Enter your password'}
                autoComplete={isRegister ? 'new-password' : 'current-password'}
                aria-invalid={Boolean(fieldErrors.password)}
                aria-describedby={fieldErrors.password ? 'auth-password-err' : isRegister ? 'auth-password-hint' : undefined}
              />
              <button
                type="button"
                className="input-action"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                aria-pressed={showPassword}
              >
                {showPassword ? <EyeOffIcon size={16} /> : <EyeIcon size={16} />}
              </button>
            </div>
            {fieldErrors.password ? (
              <span id="auth-password-err" className="field-error">
                {fieldErrors.password}
              </span>
            ) : (
              isRegister && (
                <span id="auth-password-hint" className="field-hint">
                  Minimum 8 characters.
                </span>
              )
            )}
          </div>

          <ErrorBox error={error} />

          <button type="submit" className="primary auth-submit" disabled={busy}>
            {busy && <span className="spinner" aria-hidden="true" />}
            {busy ? (isRegister ? 'Creating account…' : 'Signing in…') : isRegister ? 'Create account' : 'Sign in'}
          </button>

          <p className="auth-switch">
            {isRegister ? (
              <>
                Already have an account? <Link to="/login">Sign in</Link>
              </>
            ) : (
              <>
                New to BugTrail? <Link to="/register">Create an account</Link>
              </>
            )}
          </p>
        </form>
      </main>
    </div>
  );
}
