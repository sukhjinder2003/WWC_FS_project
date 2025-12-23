import React, { useState, useEffect, useCallback } from 'react';
import './App.css';

function App() {
  const [events, setEvents] = useState([]);
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);
  const [loading, setLoading] = useState(false);

  // Sorting state
  const [sortBy, setSortBy] = useState('date');
  const [sortDir, setSortDir] = useState('desc');

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    date: ''
  });
  const [editingId, setEditingId] = useState(null);

  const API_BASE = 'http://localhost:8080/api/events';

  // Memoized fetch function to avoid recreation on every render
  const fetchEvents = useCallback(async () => {
    setLoading(true);
    try {
      const url = `${API_BASE}/pagination?page=${page}&size=${size}&sortBy=${sortBy}&sortDir=${sortDir}`;
      const response = await fetch(url);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();

      setEvents(data.content || []);
      setTotalPages(data.totalPages || 1);
      setTotalElements(data.totalElements || 0);
    } catch (error) {
      console.error('Fetch error:', error);
      alert('Error loading events');
    } finally {
      setLoading(false);
    }
  }, [page, size, sortBy, sortDir]); // All dependencies included

  // Load events when dependencies change
  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]); // Only depend on memoized fetchEvents

  // Create or Update event
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.date) {
      alert('Name and Date are required!');
      return;
    }

    const url = editingId ? `${API_BASE}/${editingId}` : `${API_BASE}`;
    const method = editingId ? 'PUT' : 'POST';

    try {
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      if (!response.ok) throw new Error('Save failed');

      setFormData({ name: '', description: '', date: '' });
      setEditingId(null);
      fetchEvents(); // Auto-refresh
    } catch (error) {
      alert('Error saving event');
    }
  };

  // Delete event
  const handleDelete = async (id) => {
    if (!window.confirm('Delete this event?')) return;

    try {
      await fetch(`${API_BASE}/${id}`, { method: 'DELETE' });
      fetchEvents(); // Auto-refresh
    } catch (error) {
      alert('Error deleting');
    }
  };

  // Edit event
  const handleEdit = (event) => {
    setFormData({
      name: event.name,
      description: event.description || '',
      date: event.date
    });
    setEditingId(event.id);
  };

  // Cancel editing
  const handleCancel = () => {
    setEditingId(null);
    setFormData({ name: '', description: '', date: '' });
  };

  return (
    <div className="App">
      <header className="header">
        <h1>EventSphere - Event Management</h1>
      </header>

      <div className="container">
        {/* Form */}
        <div className="card form-card">
          <h2>{editingId ? 'Update Event' : 'Create New Event'}</h2>
          <form onSubmit={handleSubmit}>
            <input
              type="text"
              placeholder="Event Name *"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
            <input
              type="text"
              placeholder="Description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
            <input
              type="date"
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              required
            />
            <div className="form-buttons">
              <button type="submit" className="primary">
                {editingId ? 'Update' : 'Create'}
              </button>
              {editingId && (
                <button type="button" className="cancel" onClick={handleCancel}>
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Events List */}
        <div className="card list-card">
          <div className="list-header">
            <h2>Events ({totalElements} total)</h2>

            {/* Sorting & Size Controls */}
            <div className="controls">
              <div className="sort-group">
                <label>Sort by:</label>
                <select value={sortBy} onChange={(e) => { setSortBy(e.target.value); setPage(0); }}>
                  <option value="id">ID</option>
                  <option value="name">Name</option>
                  <option value="date">Date</option>
                </select>

                <select value={sortDir} onChange={(e) => { setSortDir(e.target.value); setPage(0); }}>
                  <option value="asc">Ascending</option>
                  <option value="desc">Descending</option>
                </select>
              </div>

              <div className="size-group">
                <label>Per page:</label>
                <select value={size} onChange={(e) => { setSize(Number(e.target.value)); setPage(0); }}>
                  <option value="5">5</option>
                  <option value="10">10</option>
                  <option value="20">20</option>
                  <option value="50">50</option>
                </select>
              </div>
            </div>
          </div>

          {loading ? (
            <p>Loading events...</p>
          ) : events.length === 0 ? (
            <p>No events yet. Create one!</p>
          ) : (
            <ul className="event-list">
              {events.map((event) => (
                <li key={event.id} className="event-item">
                  <div className="event-info">
                    <h3>{event.name}</h3>
                    <p>{event.description || 'No description'}</p>
                    <small>Date: {event.date}</small>
                  </div>
                  <div className="event-actions">
                    <button onClick={() => handleEdit(event)} className="edit">Edit</button>
                    <button onClick={() => handleDelete(event.id)} className="delete">Delete</button>
                  </div>
                </li>
              ))}
            </ul>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="pagination">
              <button onClick={() => setPage(0)} disabled={page === 0}>First</button>
              <button onClick={() => setPage(page - 1)} disabled={page === 0}>Previous</button>
              <span>Page {page + 1} of {totalPages} ({events.length} shown)</span>
              <button onClick={() => setPage(page + 1)} disabled={page + 1 >= totalPages}>Next</button>
              <button onClick={() => setPage(totalPages - 1)} disabled={page + 1 >= totalPages}>Last</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;