import { useState, useEffect, useMemo } from 'react';
import BookCard from './BookCard.jsx';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function BookGrid({ search, genreId, sortBy = 'title' }) {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchBooks() {
      setLoading(true);
      setError(null);

      try {
        const params = new URLSearchParams();
        if (search) params.set('search', search);
        if (genreId) params.set('genreId', genreId);

        const queryString = params.toString();
        const url = `${API_URL}/books${queryString ? `?${queryString}` : ''}`;

        const res = await fetch(url, { signal: controller.signal });
        if (!res.ok) {
          throw new Error(`Failed to fetch books (${res.status})`);
        }

        const payload = await res.json();
        const list = Array.isArray(payload) ? payload : payload.data ?? [];
        setBooks(list);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message || 'Unable to load books.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchBooks();
    return () => controller.abort();
  }, [search, genreId]);

  const sortedBooks = useMemo(() => {
    const copy = [...books];
    copy.sort((a, b) => {
      const fieldA = (a[sortBy] || '').toString().toLowerCase();
      const fieldB = (b[sortBy] || '').toString().toLowerCase();
      return fieldA.localeCompare(fieldB);
    });
    return copy;
  }, [books, sortBy]);

  if (loading) {
    return (
      <div className="book-grid" aria-busy="true" aria-label="Loading books">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="book-card">
            <div>
              <div className="skeleton skeleton-badge" />
              <div className="skeleton skeleton-title" />
              <div className="skeleton skeleton-text" />
            </div>
            <div className="card-footer">
              <div className="skeleton" style={{ height: '14px', width: '40%' }} />
              <div className="skeleton" style={{ height: '32px', width: '35%' }} />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="state-box state-error" role="alert">
        <strong>Error loading catalog:</strong> {error}
      </div>
    );
  }

  if (sortedBooks.length === 0) {
    return (
      <div className="state-box">
        <h3>No books found</h3>
        <p>Try adjusting your search terms or clearing the genre filter.</p>
      </div>
    );
  }

  return (
    <section className="book-grid">
      {sortedBooks.map((book) => (
        <BookCard key={book.id} book={book} />
      ))}
    </section>
  );
}
