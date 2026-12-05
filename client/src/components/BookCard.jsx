import { Link } from 'react-router-dom';

export default function BookCard({ book }) {
  const availableCopies = book.availableCopies ?? book.totalCopies ?? 0;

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

      <div className="card-footer">
        <span>
          {availableCopies > 0 ? `${availableCopies} available` : 'Out of stock'}
        </span>
        <Link to={`/books/${book.id}`} className="btn">
          View Details
        </Link>
      </div>
    </article>
  );
}
