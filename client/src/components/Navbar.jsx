import { Link, useNavigate } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext.jsx';

export default function Navbar() {
  const { items } = useReadingList();
  const navigate = useNavigate();
  const token = localStorage.getItem('token');

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userEmail');
    navigate('/login');
  };

  return (
    <header className="navbar">
      <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
        <Link to="/" style={{ fontWeight: 700, fontSize: '1.25rem' }}>
          Library Catalog
        </Link>
        <nav style={{ display: 'flex', gap: '1rem', fontSize: '0.95rem' }}>
          <Link to="/" style={{ fontWeight: 500, fontSize: '0.95rem' }}>
            Books
          </Link>
          <Link to="/spaces" style={{ fontWeight: 500, fontSize: '0.95rem' }}>
            Book a Space
          </Link>
          <Link to="/reading-list" style={{ fontWeight: 500, fontSize: '0.95rem' }}>
            Reading List ({items.length})
          </Link>
          {token && (
            <Link to="/admin" style={{ fontWeight: 500, fontSize: '0.95rem' }}>
              Admin
            </Link>
          )}
        </nav>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        {token ? (
          <button
            type="button"
            onClick={handleLogout}
            className="btn"
            style={{ background: '#475569' }}
          >
            Logout
          </button>
        ) : (
          <>
            <Link
              to="/login"
              style={{ fontSize: '0.95rem', fontWeight: 500, color: '#2563eb' }}
            >
              Login
            </Link>
            <Link to="/register" className="btn" style={{ fontSize: '0.9rem' }}>
              Register
            </Link>
          </>
        )}
      </div>
    </header>
  );
}
