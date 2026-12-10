import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { fetchDocumentRequests } from '../api';

export default function DocumentRequestList() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => {
    loadRequests();
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      const params = {};
      if (search) params.q = search;
      if (statusFilter) params.status = statusFilter;
      fetchWithParams(params);
    }, 500);
    return () => clearTimeout(timer);
  }, [search, statusFilter]);

  async function loadRequests() {
    try {
      setError(null);
      const data = await fetchDocumentRequests({});
      setRequests(data);
      setLoading(false);
    } catch (err) {
      setError("Failed to load document requests");
      console.error(err);
      setLoading(false);
    }
  }

  async function fetchWithParams(params) {
    try {
      setError(null);
      const data = await fetchDocumentRequests(params);
      setRequests(data);
    } catch (err) {
      setError("Failed to load document requests");
      console.error(err);
    }
  }

  function getStatusBadge(releasedAt) {
    if (releasedAt) {
      return <span style={{ background: '#28a745', color: 'white', padding: '2px 8px', borderRadius: '4px', fontSize: '0.85rem' }}>Released</span>;
    }
    return <span style={{ background: '#ffc107', color: '#333', padding: '2px 8px', borderRadius: '4px', fontSize: '0.85rem' }}>Pending</span>;
  }

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '2rem' }}>Loading...</div>;
  }

  if (error) {
    return (
      <div style={{ textAlign: 'center', padding: '2rem' }}>
        <p style={{ color: '#dc3545' }}>{error}</p>
        <button onClick={loadRequests} style={{ padding: '8px 16px', background: '#007bff', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Retry</button>
      </div>
    );
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <h2>Document Requests</h2>
        <Link to="/requests/new" style={{ padding: '8px 16px', background: '#28a745', color: 'white', textDecoration: 'none', borderRadius: '4px', display: 'inline-block' }}>+ New Request</Link>
      </div>

      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        <input
          type="text"
          placeholder="Search by name or purpose..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ flex: 1, minWidth: '200px', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          style={{ padding: '8px', border: '1px solid #ddd', borderRadius: '4px', minWidth: '150px' }}
        >
          <option value="">All Status</option>
          <option value="pending">Pending</option>
          <option value="released">Released</option>
        </select>
      </div>

      {requests.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '2rem', background: 'white', borderRadius: '4px' }}>
          <p style={{ color: '#666' }}>No document requests found</p>
        </div>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', background: 'white', borderRadius: '4px', overflow: 'hidden' }}>
            <thead>
              <tr style={{ background: '#007bff', color: 'white' }}>
                <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid #0056b3' }}>ID</th>
                <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid #0056b3' }}>Resident</th>
                <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid #0056b3' }}>Document</th>
                <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid #0056b3' }}>Purpose</th>
                <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid #0056b3' }}>Requested</th>
                <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid #0056b3' }}>Status</th>
                <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid #0056b3' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {requests.map((req) => (
                <tr key={req.request_id} style={{ borderBottom: '1px solid #eee' }}>
                  <td style={{ padding: '12px' }}>#{req.request_id}</td>
                  <td style={{ padding: '12px' }}>{req.first_name} {req.last_name}</td>
                  <td style={{ padding: '12px' }}>{req.doctype_name}</td>
                  <td style={{ padding: '12px' }}>{req.purpose}</td>
                  <td style={{ padding: '12px' }}>{new Date(req.requested_at).toLocaleDateString()}</td>
                  <td style={{ padding: '12px' }}>{getStatusBadge(req.released_at)}</td>
                  <td style={{ padding: '12px' }}>
                    <Link to={`/requests/${req.request_id}`} style={{ color: '#007bff', textDecoration: 'none', marginRight: '0.5rem' }}>View</Link>
                    <Link to={`/requests/${req.request_id}/edit`} style={{ color: '#28a745', textDecoration: 'none', marginRight: '0.5rem' }}>Edit</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
