import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext.jsx';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function ReadingListPage() {
  const { items, removeBook, clearList } = useReadingList();
  const [status, setStatus] = useState(null);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleBorrowSubmit = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login', { state: { from: { pathname: '/reading-list' } } });
      return;
    }

    setSubmitting(true);
    setStatus(null);
    setError(null);

    try {
      const res = await fetch(`${API_URL}/borrow-requests`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ bookIds: items.map((b) => String(b.id)) }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.message || `Borrow request failed (${res.status})`);
      }

      clearList();
      setStatus('Borrow request submitted successfully!');
    } catch (err) {
      setError(err.message || 'Could not submit borrow request.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="detail-card" style={{ maxWidth: '720px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <h1 style={{ margin: 0 }}>My Reading List ({items.length})</h1>
        {items.length > 0 && (
          <button
            type="button"
            onClick={clearList}
            className="btn"
            style={{ background: '#dc2626' }}
          >
            Clear List
          </button>
        )}
      </div>

      {error && (
        <div className="state-box state-error" style={{ padding: '0.85rem', marginBottom: '1rem' }}>
          {error}
        </div>
      )}

      {status && (
        <div
          className="state-box"
          style={{
            padding: '0.85rem',
            marginBottom: '1rem',
            background: '#ecfdf5',
            borderColor: '#a7f3d0',
            color: '#065f46',
          }}
        >
          {status}
        </div>
      )}

      {items.length === 0 ? (
        <div className="state-box">
          <p>Your reading list is empty.</p>
          <Link to="/" className="btn">
            Browse Books
          </Link>
        </div>
      ) : (
        <>
          <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 1.5rem', display: 'grid', gap: '0.75rem' }}>
            {items.map((book) => (
              <li
                key={book.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '0.85rem 1rem',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                }}
              >
                <div>
                  <strong>{book.title}</strong>
                  <div style={{ fontSize: '0.85rem', color: '#64748b' }}>
                    by {book.author}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => removeBook(book.id)}
                  className="btn"
                  style={{ background: '#64748b' }}
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>

          <button
            type="button"
            onClick={handleBorrowSubmit}
            className="btn"
            disabled={submitting}
            style={{ width: '100%', padding: '0.7rem' }}
          >
            {submitting ? 'Submitting...' : 'Submit Borrow Request'}
          </button>
        </>
      )}
    </div>
  );
}
