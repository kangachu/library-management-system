import { useState, useEffect } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function AdminDashboardPage() {
  const [requests, setRequests] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const token = localStorage.getItem('token');

  const fetchAdminData = async () => {
    setLoading(true);
    setError(null);
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const [reqRes, bookRes] = await Promise.all([
        fetch(`${API_URL}/borrow-requests`, { headers }),
        fetch(`${API_URL}/bookings`, { headers }),
      ]);

      if (!reqRes.ok || !bookRes.ok) {
        throw new Error('Librarian privileges required to view admin dashboard.');
      }

      setRequests(await reqRes.json());
      setBookings(await bookRes.json());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleStatusChange = async (id, status) => {
    try {
      const res = await fetch(`${API_URL}/borrow-requests/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.message || 'Failed to update status');
      }
      await fetchAdminData();
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <div className="state-box">Loading librarian dashboard...</div>;

  return (
    <div style={{ display: 'grid', gap: '2rem' }}>
      <div>
        <h1 style={{ margin: '0 0 0.25rem' }}>Librarian Operations</h1>
        <p style={{ margin: 0, color: '#64748b' }}>
          Approve/return borrow requests with automatic late-fee calculation and review space bookings.
        </p>
      </div>

      {error && (
        <div className="state-box state-error" role="alert">
          {error}
        </div>
      )}

      <section className="detail-card" style={{ maxWidth: '100%' }}>
        <h2 style={{ marginTop: 0 }}>Borrow Requests ({requests.length})</h2>
        {requests.length === 0 ? (
          <p style={{ color: '#64748b' }}>No borrow requests submitted yet.</p>
        ) : (
          <div style={{ display: 'grid', gap: '0.75rem' }}>
            {requests.map((req) => (
              <div
                key={req.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '1rem',
                  padding: '0.9rem',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                }}
              >
                <div>
                  <strong>{req.book?.title || `Book #${req.bookId}`}</strong>
                  <div style={{ fontSize: '0.85rem', color: '#64748b' }}>
                    Patron: {req.user?.email || req.userId} &bull; Status: <strong>{req.status}</strong>
                    {req.fineAmount > 0 && ` • Fine: $${req.fineAmount.toFixed(2)}`}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button
                    type="button"
                    className="btn"
                    style={{ background: '#2563eb' }}
                    onClick={() => handleStatusChange(req.id, 'APPROVED')}
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    className="btn"
                    style={{ background: '#059669' }}
                    onClick={() => handleStatusChange(req.id, 'RETURNED')}
                  >
                    Mark Returned
                  </button>
                  <button
                    type="button"
                    className="btn"
                    style={{ background: '#dc2626' }}
                    onClick={() => handleStatusChange(req.id, 'REJECTED')}
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="detail-card" style={{ maxWidth: '100%' }}>
        <h2 style={{ marginTop: 0 }}>Space Bookings ({bookings.length})</h2>
        {bookings.length === 0 ? (
          <p style={{ color: '#64748b' }}>No space bookings scheduled.</p>
        ) : (
          <div style={{ display: 'grid', gap: '0.75rem' }}>
            {bookings.map((b) => (
              <div
                key={b.id}
                style={{
                  padding: '0.9rem',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                }}
              >
                <strong>{b.space?.name || b.spaceId}</strong>
                <div style={{ fontSize: '0.85rem', color: '#64748b' }}>
                  Patron: {b.user?.email || b.userId} &bull; Date:{' '}
                  {new Date(b.date).toLocaleDateString()} ({b.startTime} – {b.endTime}) &bull;{' '}
                  {b.status}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
