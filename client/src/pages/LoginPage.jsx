import { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext.jsx';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  const { syncOnLogin } = useReadingList();

  const redirectTo = location.state?.from?.pathname || '/';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.message || `Login failed (${res.status})`);
      }

      const token = data.access_token || data.token;
      if (!token) {
        throw new Error('No authentication token returned by server.');
      }

      localStorage.setItem('token', token);
      syncOnLogin(email.trim().toLowerCase());
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message || 'Unable to log in.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="detail-card" style={{ maxWidth: '440px' }}>
      <h1 style={{ marginTop: 0 }}>Sign In</h1>
      <p style={{ color: '#64748b', marginBottom: '1.5rem' }}>
        Log in to borrow books and reserve study spaces.
      </p>

      {error && (
        <div
          className="state-box state-error"
          role="alert"
          style={{ padding: '0.85rem', marginBottom: '1rem', textAlign: 'left' }}
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '1rem' }}>
        <div>
          <label htmlFor="login-email" style={{ display: 'block', fontWeight: 600, marginBottom: '0.35rem' }}>
            Email
          </label>
          <input
            id="login-email"
            type="email"
            className="input"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="patron@library.com"
          />
        </div>

        <div>
          <label htmlFor="login-password" style={{ display: 'block', fontWeight: 600, marginBottom: '0.35rem' }}>
            Password
          </label>
          <input
            id="login-password"
            type="password"
            className="input"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
          />
        </div>

        <button type="submit" className="btn" disabled={submitting} style={{ padding: '0.65rem' }}>
          {submitting ? 'Signing in...' : 'Login'}
        </button>
      </form>

      <p style={{ marginTop: '1.25rem', fontSize: '0.9rem', color: '#64748b' }}>
        Don&apos;t have an account? <Link to="/register">Register here</Link>
      </p>
    </div>
  );
}
