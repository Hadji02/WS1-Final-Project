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
      return <span style={{ 
        background: '#10b981', 
        color: 'white', 
        padding: '4px 12px', 
        borderRadius: '20px', 
        fontSize: '0.75rem', 
        fontWeight: '500',
        display: 'inline-block'
      }}>Released</span>;
    }
    return <span style={{ 
      background: '#f59e0b', 
      color: 'white', 
      padding: '4px 12px', 
      borderRadius: '20px', 
      fontSize: '0.75rem', 
      fontWeight: '500',
      display: 'inline-block'
    }}>Pending</span>;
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
        <h2 style={{ margin: 0, fontSize: '1.5rem', color: '#333' }}>Document Requests</h2>
        <Link to="/requests/new" style={{ 
          padding: '10px 20px', 
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', 
          color: 'white', 
          textDecoration: 'none', 
          borderRadius: '8px', 
          display: 'inline-block',
          fontWeight: '500',
          boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)'
        }}>+ New Request</Link>
      </div>

      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        <input
          type="text"
          placeholder="Search by name or purpose..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ 
            flex: 1, 
            minWidth: '200px', 
            padding: '10px 15px', 
            border: '1px solid #e0e0e0', 
            borderRadius: '8px',
            fontSize: '0.95rem',
            outline: 'none',
            transition: 'border-color 0.2s'
          }}
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          style={{ 
            padding: '10px 15px', 
            border: '1px solid #e0e0e0', 
            borderRadius: '8px', 
            minWidth: '150px',
            fontSize: '0.95rem',
            outline: 'none',
            backgroundColor: 'white'
          }}
        >
          <option value="">All Status</option>
          <option value="pending">Pending</option>
          <option value="released">Released</option>
        </select>
      </div>

      {requests.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '3rem', background: 'white', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
          <p style={{ color: '#666', fontSize: '1rem' }}>No document requests found</p>
        </div>
      ) : (
        <div style={{ overflowX: 'auto', background: 'white', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', borderBottom: '2px solid #e9ecef' }}>
                <th style={{ padding: '16px', textAlign: 'left', fontWeight: '600', color: 'white', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>ID</th>
                <th style={{ padding: '16px', textAlign: 'left', fontWeight: '600', color: 'white', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Resident</th>
                <th style={{ padding: '16px', textAlign: 'left', fontWeight: '600', color: 'white', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Document</th>
                <th style={{ padding: '16px', textAlign: 'left', fontWeight: '600', color: 'white', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Purpose</th>
                <th style={{ padding: '16px', textAlign: 'left', fontWeight: '600', color: 'white', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Requested</th>
                <th style={{ padding: '16px', textAlign: 'left', fontWeight: '600', color: 'white', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Status</th>
                <th style={{ padding: '16px', textAlign: 'left', fontWeight: '600', color: 'white', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {requests.map((req) => (
                <tr key={req.request_id} style={{ borderBottom: '1px solid #e9ecef', transition: 'background 0.2s' }}>
                  <td style={{ padding: '16px', fontWeight: '500', color: '#495057' }}>#{req.request_id}</td>
                  <td style={{ padding: '16px', color: '#6c757d' }}>{req.first_name} {req.last_name}</td>
                  <td style={{ padding: '16px', color: '#6c757d' }}>{req.doctype_name}</td>
                  <td style={{ padding: '16px', color: '#6c757d' }}>{req.purpose}</td>
                  <td style={{ padding: '16px', color: '#6c757d' }}>{new Date(req.requested_at).toLocaleDateString()}</td>
                  <td style={{ padding: '16px' }}>{getStatusBadge(req.released_at)}</td>
                  <td style={{ padding: '16px' }}>
                    <Link to={`/requests/${req.request_id}`} style={{ 
                      color: '#667eea', 
                      textDecoration: 'none', 
                      marginRight: '1rem', 
                      fontWeight: '500',
                      fontSize: '0.9rem'
                    }}>View</Link>
                    <Link to={`/requests/${req.request_id}/edit`} style={{ 
                      color: '#10b981', 
                      textDecoration: 'none', 
                      fontWeight: '500',
                      fontSize: '0.9rem'
                    }}>Edit</Link>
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
