import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext.jsx';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function RegisterPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const navigate = useNavigate();
  const { syncOnLogin } = useReadingList();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const payload = name.trim()
        ? { name: name.trim(), email, password }
        : { email, password };

      const res = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg = Array.isArray(data.message)
          ? data.message.join(', ')
          : data.message;
        throw new Error(msg || `Registration failed (${res.status})`);
      }

      const token = data.access_token || data.token;
      if (token) {
        localStorage.setItem('token', token);
        syncOnLogin(email.trim().toLowerCase());
        navigate('/', { replace: true });
      } else {
        navigate('/login', { replace: true });
      }
    } catch (err) {
      setError(err.message || 'Unable to register.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="detail-card" style={{ maxWidth: '440px' }}>
      <h1 style={{ marginTop: 0 }}>Create Account</h1>
      <p style={{ color: '#64748b', marginBottom: '1.5rem' }}>
        Register as a library patron to borrow books and book study rooms.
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
          <label htmlFor="reg-name" style={{ display: 'block', fontWeight: 600, marginBottom: '0.35rem' }}>
            Full Name
          </label>
          <input
            id="reg-name"
            type="text"
            className="input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Damaris Kanga'chu"
          />
        </div>

        <div>
          <label htmlFor="reg-email" style={{ display: 'block', fontWeight: 600, marginBottom: '0.35rem' }}>
            Email
          </label>
          <input
            id="reg-email"
            type="email"
            className="input"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="patron@library.com"
          />
        </div>

        <div>
          <label htmlFor="reg-password" style={{ display: 'block', fontWeight: 600, marginBottom: '0.35rem' }}>
            Password
          </label>
          <input
            id="reg-password"
            type="password"
            className="input"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Minimum 6 characters"
          />
        </div>

        <button type="submit" className="btn" disabled={submitting} style={{ padding: '0.65rem' }}>
          {submitting ? 'Creating account...' : 'Register'}
        </button>
      </form>

      <p style={{ marginTop: '1.25rem', fontSize: '0.9rem', color: '#64748b' }}>
        Already have an account? <Link to="/login">Login here</Link>
      </p>
    </div>
  );
}
