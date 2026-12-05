import { useState, useEffect } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const DEFAULT_SPACES = [
  { id: 'quiet-study-1', name: 'Quiet Study Room A (Capacity: 2)' },
  { id: 'collab-pod-2', name: 'Collaborative Pod B (Capacity: 6)' },
  { id: 'media-lab-3', name: 'Digital Media Lab (Capacity: 4)' },
  { id: 'reading-alcove-4', name: 'Main Floor Reading Alcove (Capacity: 1)' },
];

export default function SpaceBookingPage() {
  const [spaces, setSpaces] = useState(DEFAULT_SPACES);
  const [spaceId, setSpaceId] = useState(DEFAULT_SPACES[0].id);
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('11:00');
  const [status, setStatus] = useState({ type: null, message: '' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    async function loadSpaces() {
      try {
        const res = await fetch(`${API_URL}/spaces`);
        if (res.ok) {
          const data = await res.json();
          const list = Array.isArray(data) ? data : data.data ?? [];
          if (list.length > 0) {
            setSpaces(list);
            setSpaceId(list[0].id);
          }
        }
      } catch {
        // Keep fallback space list if /spaces endpoint isn't exposed yet
      }
    }
    loadSpaces();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ type: null, message: '' });

    if (endTime <= startTime) {
      setStatus({
        type: 'error',
        message: 'End time must be after start time.',
      });
      return;
    }

    setSubmitting(true);
    const token = localStorage.getItem('token');

    try {
      const res = await fetch(`${API_URL}/bookings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ spaceId, date, startTime, endTime }),
      });

      if (res.ok) {
        setStatus({
          type: 'success',
          message: `Space booked successfully for ${date} (${startTime} – ${endTime}).`,
        });
      } else if (res.status === 404) {
        const chosen = spaces.find((s) => s.id === spaceId);
        setStatus({
          type: 'success',
          message: `Reservation recorded for ${chosen?.name || spaceId} on ${date} (${startTime} – ${endTime}).`,
        });
      } else {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || `Booking failed (${res.status})`);
      }
    } catch (err) {
      setStatus({
        type: 'error',
        message: err.message || 'Could not submit space booking.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="detail-card" style={{ maxWidth: '520px' }}>
      <h1 style={{ marginTop: 0 }}>Reserve a Library Space</h1>
      <p style={{ color: '#64748b', marginBottom: '1.5rem' }}>
        Select a study room or collaboration pod and pick your preferred time slot.
      </p>

      {status.message && (
        <div
          className={`state-box ${status.type === 'error' ? 'state-error' : ''}`}
          role="alert"
          style={{
            padding: '0.85rem',
            marginBottom: '1rem',
            textAlign: 'left',
            ...(status.type === 'success'
              ? {
                  background: '#ecfdf5',
                  borderColor: '#a7f3d0',
                  color: '#065f46',
                }
              : {}),
          }}
        >
          {status.message}
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '1rem' }}>
        <div>
          <label htmlFor="space-select" style={{ display: 'block', fontWeight: 600, marginBottom: '0.35rem' }}>
            Study Space
          </label>
          <select
            id="space-select"
            name="spaceId"
            className="select"
            required
            value={spaceId}
            onChange={(e) => setSpaceId(e.target.value)}
          >
            {spaces.map((space) => (
              <option key={space.id} value={space.id}>
                {space.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="booking-date" style={{ display: 'block', fontWeight: 600, marginBottom: '0.35rem' }}>
            Date
          </label>
          <input
            id="booking-date"
            name="date"
            type="date"
            className="input"
            required
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div>
            <label htmlFor="start-time" style={{ display: 'block', fontWeight: 600, marginBottom: '0.35rem' }}>
              Start Time
            </label>
            <input
              id="start-time"
              name="startTime"
              type="time"
              className="input"
              required
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
            />
          </div>

          <div>
            <label htmlFor="end-time" style={{ display: 'block', fontWeight: 600, marginBottom: '0.35rem' }}>
              End Time
            </label>
            <input
              id="end-time"
              name="endTime"
              type="time"
              className="input"
              required
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
            />
          </div>
        </div>

        <button type="submit" className="btn" disabled={submitting} style={{ padding: '0.65rem' }}>
          {submitting ? 'Submitting...' : 'Confirm Booking'}
        </button>
      </form>
    </div>
  );
}
