import { Link } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext.jsx';

export default function BookCard({ book }) {
  const { items, addBook, removeBook } = useReadingList();
  const availableCopies = book.availableCopies ?? book.totalCopies ?? 0;
  const inList = items.some((item) => item.id === book.id);

  return (
    <article className="book-card">
      <div>
        {book.genre?.name && <span className="badge">{book.genre.name}</span>}
        <h3>{book.title}</h3>
        <p className="book-author">by {book.author}</p>
        <p style={{ fontSize: '0.8rem', color: '#64748b', margin: 0 }}>
          ISBN: {book.isbn}
        </p>
      </div>

      <div className="card-footer" style={{ gap: '0.5rem', flexWrap: 'wrap' }}>
        <span>
          {availableCopies > 0 ? `${availableCopies} available` : 'Out of stock'}
        </span>
        <div style={{ display: 'flex', gap: '0.4rem' }}>
          <button
            type="button"
            onClick={() => (inList ? removeBook(book.id) : addBook(book))}
            className="btn"
            style={{ background: inList ? '#059669' : '#475569' }}
          >
            {inList ? 'In List' : '+ List'}
          </button>
          <Link to={`/books/${book.id}`} className="btn">
            Details
          </Link>
        </div>
      </div>
    </article>
  );
}
