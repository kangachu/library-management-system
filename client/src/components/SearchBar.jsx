import { useState, useEffect } from 'react';

export default function SearchBar({ onSearch, initialValue = '' }) {
  const [query, setQuery] = useState(initialValue);

  useEffect(() => {
    const timer = setTimeout(() => {
      onSearch(query.trim());
    }, 350);

    return () => clearTimeout(timer);
  }, [query, onSearch]);

  return (
    <div>
      <input
        type="search"
        className="input"
        placeholder="Search by title or author..."
        aria-label="Search books by title or author"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
    </div>
  );
}
