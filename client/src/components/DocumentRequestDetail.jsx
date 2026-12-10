import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { fetchDocumentRequest, deleteDocumentRequest } from '../api';

export default function DocumentRequestDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteError, setDeleteError] = useState(null);

  useEffect(() => {
    loadRequest();
  }, [id]);

  async function loadRequest() {
    try {
      setLoading(true);
      setError(null);
      const data = await fetchDocumentRequest(id);
      setRequest(data);
    } catch (err) {
      setError("Document request not found");
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete() {
    try {
      setDeleteError(null);
      await deleteDocumentRequest(id);
      navigate('/', { replace: true });
    } catch (err) {
      setDeleteError("Failed to delete document request");
      console.error(err);
    }
  }

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '2rem' }}>Loading...</div>;
  }

  if (error) {
    return (
      <div style={{ textAlign: 'center', padding: '2rem' }}>
        <p style={{ color: '#dc3545' }}>{error}</p>
        <Link to="/" style={{ color: '#667eea', textDecoration: 'none', fontWeight: '500' }}>← Back to List</Link>
      </div>
    );
  }

  return (
    <div>
      <div style={{ marginBottom: '1.5rem' }}>
        <Link to="/" style={{ color: '#667eea', textDecoration: 'none', fontWeight: '500' }}>← Back to List</Link>
      </div>

      <div style={{ background: 'white', padding: '2rem', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
        <h2 style={{ marginBottom: '1.5rem', fontSize: '1.5rem', color: '#333', borderBottom: '2px solid #e9ecef', paddingBottom: '0.5rem' }}>Document Request #{request.request_id}</h2>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem' }}>
          <div>
            <label style={{ display: 'block', fontWeight: '600', marginBottom: '0.5rem', color: '#666', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Resident</label>
            <p style={{ fontSize: '1.1rem', color: '#495057', fontWeight: '500' }}>{request.first_name} {request.last_name}</p>
          </div>

          <div>
            <label style={{ display: 'block', fontWeight: '600', marginBottom: '0.5rem', color: '#666', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Document Type</label>
            <p style={{ fontSize: '1.1rem', color: '#495057', fontWeight: '500' }}>{request.doctype_name}</p>
          </div>

          <div>
            <label style={{ display: 'block', fontWeight: '600', marginBottom: '0.5rem', color: '#666', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Fee</label>
            <p style={{ fontSize: '1.1rem', color: '#495057', fontWeight: '500' }}>₱{parseFloat(request.fee).toFixed(2)}</p>
          </div>

          <div>
            <label style={{ display: 'block', fontWeight: '600', marginBottom: '0.5rem', color: '#666', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Processed By</label>
            <p style={{ fontSize: '1.1rem', color: '#495057', fontWeight: '500' }}>{request.position}</p>
          </div>

          <div>
            <label style={{ display: 'block', fontWeight: '600', marginBottom: '0.5rem', color: '#666', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Purpose</label>
            <p style={{ fontSize: '1.1rem', color: '#495057', fontWeight: '500' }}>{request.purpose}</p>
          </div>

          <div>
            <label style={{ display: 'block', fontWeight: '600', marginBottom: '0.5rem', color: '#666', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Requested At</label>
            <p style={{ fontSize: '1.1rem', color: '#495057', fontWeight: '500' }}>{new Date(request.requested_at).toLocaleString()}</p>
          </div>

          <div>
            <label style={{ display: 'block', fontWeight: '600', marginBottom: '0.5rem', color: '#666', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Released At</label>
            <p style={{ fontSize: '1.1rem', color: '#495057', fontWeight: '500' }}>{request.released_at ? new Date(request.released_at).toLocaleString() : 'Not yet released'}</p>
          </div>

          <div>
            <label style={{ display: 'block', fontWeight: '600', marginBottom: '0.5rem', color: '#666', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Amount Paid</label>
            <p style={{ fontSize: '1.1rem', color: '#495057', fontWeight: '500' }}>₱{parseFloat(request.amount_paid).toFixed(2)}</p>
          </div>
        </div>

        <div style={{ marginTop: '2rem', paddingTop: '1.5rem', borderTop: '1px solid #e9ecef', display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          <Link to={`/requests/${request.request_id}/edit`} style={{ 
            padding: '10px 20px', 
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', 
            color: 'white', 
            textDecoration: 'none', 
            borderRadius: '8px', 
            display: 'inline-block',
            fontWeight: '500',
            boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)'
          }}>Edit</Link>
          <button
            onClick={() => setShowDeleteConfirm(true)}
            style={{ 
              padding: '10px 20px', 
              background: '#dc3545', 
              color: 'white', 
              border: 'none', 
              borderRadius: '8px', 
              cursor: 'pointer',
              fontWeight: '500',
              boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)'
            }}
          >
            Delete
          </button>
        </div>
      </div>

      {showDeleteConfirm && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ background: 'white', padding: '2rem', borderRadius: '12px', maxWidth: '400px', width: '90%', boxShadow: '0 4px 20px rgba(0,0,0,0.15)' }}>
            <h3 style={{ marginBottom: '1rem', color: '#333' }}>Confirm Delete</h3>
            <p style={{ marginBottom: '1.5rem', color: '#666' }}>Are you sure you want to delete this document request? This action cannot be undone.</p>
            {deleteError && <p style={{ color: '#dc3545', marginBottom: '1rem' }}>{deleteError}</p>}
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
              <button
                onClick={() => {
                  setShowDeleteConfirm(false);
                  setDeleteError(null);
                }}
                style={{ 
                  padding: '10px 20px', 
                  background: '#6c757d', 
                  color: 'white', 
                  border: 'none', 
                  borderRadius: '8px', 
                  cursor: 'pointer',
                  fontWeight: '500'
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                style={{ 
                  padding: '10px 20px', 
                  background: '#dc3545', 
                  color: 'white', 
                  border: 'none', 
                  borderRadius: '8px', 
                  cursor: 'pointer',
                  fontWeight: '500'
                }}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
