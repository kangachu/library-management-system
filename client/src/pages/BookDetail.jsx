import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function BookDetail() {
  const { id } = useParams();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchBook() {
      setLoading(true);
      setError(null);

      try {
        const res = await fetch(`${API_URL}/books/${id}`, {
          signal: controller.signal,
        });
        if (!res.ok) {
          throw new Error(
            res.status === 404
              ? 'Book not found.'
              : `Failed to load book (${res.status})`,
          );
        }
        const data = await res.json();
        setBook(data);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message || 'Unable to load book details.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchBook();
    return () => controller.abort();
  }, [id]);

  if (loading) {
    return (
      <div className="detail-card" aria-busy="true">
        <div className="skeleton skeleton-badge" />
        <div className="skeleton skeleton-title" style={{ height: '28px' }} />
        <div className="skeleton skeleton-text" />
        <div className="detail-meta">
          <div className="skeleton" style={{ height: '40px' }} />
          <div className="skeleton" style={{ height: '40px' }} />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="detail-card">
        <div className="state-box state-error" role="alert">
          <p>{error}</p>
        </div>
        <div style={{ marginTop: '1rem' }}>
          <Link to="/" className="btn">
            &larr; Back to Catalog
          </Link>
        </div>
      </div>
    );
  }

  if (!book) return null;

  const totalCopies = book.totalCopies ?? 0;
  const availableCopies = book.availableCopies ?? totalCopies;

  return (
    <div className="detail-card">
      <div style={{ marginBottom: '1rem' }}>
        <Link to="/" style={{ color: '#2563eb', textDecoration: 'none', fontWeight: 500 }}>
          &larr; Back to Catalog
        </Link>
      </div>

      {book.genre?.name && <span className="badge">{book.genre.name}</span>}
      <h1 style={{ margin: '0.25rem 0' }}>{book.title}</h1>
      <p style={{ color: '#64748b', fontSize: '1.05rem', marginTop: 0 }}>
        by {book.author}
      </p>

      <div className="detail-meta">
        <div>
          <strong>ISBN</strong>
          <div>{book.isbn}</div>
        </div>
        <div>
          <strong>Genre</strong>
          <div>{book.genre?.name || 'Uncategorized'}</div>
        </div>
        <div>
          <strong>Total Copies</strong>
          <div>{totalCopies}</div>
        </div>
        <div>
          <strong>Available Copies</strong>
          <div>{availableCopies}</div>
        </div>
      </div>

      {book.description && (
        <div>
          <h3>Description</h3>
          <p style={{ color: '#334155' }}>{book.description}</p>
        </div>
      )}
    </div>
  );
}
