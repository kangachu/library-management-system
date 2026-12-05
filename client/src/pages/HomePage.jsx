import { useState, useEffect, useCallback } from 'react';
import SearchBar from '../components/SearchBar.jsx';
import BookGrid from '../components/BookGrid.jsx';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function HomePage() {
  const [search, setSearch] = useState('');
  const [genreId, setGenreId] = useState('');
  const [sortBy, setSortBy] = useState('title');
  const [genres, setGenres] = useState([]);

  useEffect(() => {
    async function fetchGenres() {
      try {
        const res = await fetch(`${API_URL}/genres`);
        if (res.ok) {
          const data = await res.json();
          setGenres(Array.isArray(data) ? data : data.data ?? []);
        }
      } catch {
        // Allow browsing even if genres fail to load
      }
    }
    fetchGenres();
  }, []);

  const handleSearch = useCallback((term) => {
    setSearch(term);
  }, []);

  return (
    <div>
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ margin: '0 0 0.25rem' }}>Browse Books</h1>
        <p style={{ margin: 0, color: '#64748b' }}>
          Search by title or author, filter by genre, and inspect availability.
        </p>
      </div>

      <div className="controls-bar">
        <SearchBar onSearch={handleSearch} />

        <select
          className="select"
          aria-label="Filter by genre"
          value={genreId}
          onChange={(e) => setGenreId(e.target.value)}
        >
          <option value="">All Genres</option>
          {genres.map((genre) => (
            <option key={genre.id} value={genre.id}>
              {genre.name}
            </option>
          ))}
        </select>

        <select
          className="select"
          aria-label="Sort books"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
        >
          <option value="title">Sort by: Title (A–Z)</option>
          <option value="author">Sort by: Author (A–Z)</option>
        </select>
      </div>

      <BookGrid search={search} genreId={genreId} sortBy={sortBy} />
    </div>
  );
}
