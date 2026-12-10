import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { fetchDocumentRequest, createDocumentRequest, updateDocumentRequest, fetchResidents, fetchDocumentTypes, fetchOfficials } from '../api';
import { validateDocumentRequest } from '../validation';

export default function DocumentRequestForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;

  const [formData, setFormData] = useState({
    resident_id: '',
    doctype_id: '',
    official_id: '',
    purpose: '',
    requested_at: new Date().toISOString().split('T')[0],
    released_at: '',
    amount_paid: 0,
  });

  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [success, setSuccess] = useState(false);

  const [residents, setResidents] = useState([]);
  const [documentTypes, setDocumentTypes] = useState([]);
  const [officials, setOfficials] = useState([]);

  useEffect(() => {
    async function loadLookupData() {
      try {
        const [resData, docData, offData] = await Promise.all([
          fetchResidents(),
          fetchDocumentTypes(),
          fetchOfficials(),
        ]);
        setResidents(resData);
        setDocumentTypes(docData);
        setOfficials(offData);
      } catch (err) {
        console.error("Failed to load lookup data", err);
      }
    }
    loadLookupData();
  }, []);

  useEffect(() => {
    if (isEdit) {
      loadRequest();
    }
  }, [id, isEdit]);

  async function loadRequest() {
    try {
      const data = await fetchDocumentRequest(id);
      setFormData({
        resident_id: data.resident_id,
        doctype_id: data.doctype_id,
        official_id: data.official_id,
        purpose: data.purpose,
        requested_at: data.requested_at ? data.requested_at.split('T')[0] : '',
        released_at: data.released_at ? data.released_at.split('T')[0] : '',
        amount_paid: data.amount_paid,
      });
    } catch (err) {
      setSubmitError("Failed to load document request");
      console.error(err);
    }
  }

  function handleChange(e) {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: '' }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const validationErrors = validateDocumentRequest(formData, isEdit);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    try {
      setSubmitting(true);
      setSubmitError(null);
      setSuccess(false);

      const dataToSubmit = {
        ...formData,
        resident_id: parseInt(formData.resident_id),
        doctype_id: parseInt(formData.doctype_id),
        official_id: parseInt(formData.official_id),
        amount_paid: parseFloat(formData.amount_paid),
      };

      if (isEdit) {
        await updateDocumentRequest(id, dataToSubmit);
      } else {
        await createDocumentRequest(dataToSubmit);
      }

      setSuccess(true);
      setTimeout(() => {
        navigate('/');
      }, 1500);
    } catch (err) {
      setSubmitError(err.error || "Failed to save document request");
      if (err.errors) {
        const fieldErrors = {};
        err.errors.forEach((msg) => {
          if (msg.includes('Resident')) fieldErrors.resident_id = msg;
          else if (msg.includes('Document type')) fieldErrors.doctype_id = msg;
          else if (msg.includes('Official')) fieldErrors.official_id = msg;
          else if (msg.includes('Purpose')) fieldErrors.purpose = msg;
          else if (msg.includes('Request date')) fieldErrors.requested_at = msg;
          else if (msg.includes('Release date')) fieldErrors.released_at = msg;
          else if (msg.includes('Amount')) fieldErrors.amount_paid = msg;
        });
        setErrors(fieldErrors);
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <div style={{ marginBottom: '1.5rem' }}>
        <Link to="/" style={{ color: '#667eea', textDecoration: 'none', fontWeight: '500' }}>← Back to List</Link>
      </div>

      <div style={{ background: 'white', padding: '2rem', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
        <h2 style={{ marginBottom: '1.5rem', fontSize: '1.5rem', color: '#333', borderBottom: '2px solid #e9ecef', paddingBottom: '0.5rem' }}>
          {isEdit ? 'Edit Document Request' : 'New Document Request'}
        </h2>

        {success && (
          <div style={{ background: '#d1fae5', color: '#065f46', padding: '1rem', borderRadius: '8px', marginBottom: '1rem', border: '1px solid #a7f3d0' }}>
            {isEdit ? 'Document request updated successfully!' : 'Document request created successfully!'}
          </div>
        )}

        {submitError && (
          <div style={{ background: '#fee2e2', color: '#991b1b', padding: '1rem', borderRadius: '8px', marginBottom: '1rem', border: '1px solid #fecaca' }}>
            {submitError}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem' }}>
            <div>
              <label htmlFor="resident_id" style={{ display: 'block', fontWeight: '600', marginBottom: '0.5rem', color: '#666', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                Resident *
              </label>
              <select
                id="resident_id"
                name="resident_id"
                value={formData.resident_id}
                onChange={handleChange}
                disabled={isEdit}
                style={{ width: '100%', padding: '10px 15px', border: errors.resident_id ? '2px solid #dc3545' : '1px solid #e0e0e0', borderRadius: '8px', fontSize: '0.95rem', outline: 'none', backgroundColor: 'white' }}
              >
                <option value="">Select a resident</option>
                {residents.map((r) => (
                  <option key={r.resident_id} value={r.resident_id}>
                    {r.last_name}, {r.first_name}
                  </option>
                ))}
              </select>
              {errors.resident_id && <p style={{ color: '#dc3545', fontSize: '0.85rem', marginTop: '0.25rem' }}>{errors.resident_id}</p>}
            </div>

            <div>
              <label htmlFor="doctype_id" style={{ display: 'block', fontWeight: '600', marginBottom: '0.5rem', color: '#666', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                Document Type *
              </label>
              <select
                id="doctype_id"
                name="doctype_id"
                value={formData.doctype_id}
                onChange={handleChange}
                disabled={isEdit}
                style={{ width: '100%', padding: '10px 15px', border: errors.doctype_id ? '2px solid #dc3545' : '1px solid #e0e0e0', borderRadius: '8px', fontSize: '0.95rem', outline: 'none', backgroundColor: 'white' }}
              >
                <option value="">Select document type</option>
                {documentTypes.map((dt) => (
                  <option key={dt.doctype_id} value={dt.doctype_id}>
                    {dt.doctype_name} (₱{parseFloat(dt.fee).toFixed(2)})
                  </option>
                ))}
              </select>
              {errors.doctype_id && <p style={{ color: '#dc3545', fontSize: '0.85rem', marginTop: '0.25rem' }}>{errors.doctype_id}</p>}
            </div>

            <div>
              <label htmlFor="official_id" style={{ display: 'block', fontWeight: '600', marginBottom: '0.5rem', color: '#666', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                Official *
              </label>
              <select
                id="official_id"
                name="official_id"
                value={formData.official_id}
                onChange={handleChange}
                disabled={isEdit}
                style={{ width: '100%', padding: '10px 15px', border: errors.official_id ? '2px solid #dc3545' : '1px solid #e0e0e0', borderRadius: '8px', fontSize: '0.95rem', outline: 'none', backgroundColor: 'white' }}
              >
                <option value="">Select an official</option>
                {officials.map((o) => (
                  <option key={o.official_id} value={o.official_id}>
                    {o.position} - {o.last_name}, {o.first_name}
                  </option>
                ))}
              </select>
              {errors.official_id && <p style={{ color: '#dc3545', fontSize: '0.85rem', marginTop: '0.25rem' }}>{errors.official_id}</p>}
            </div>

            <div style={{ gridColumn: '1 / -1' }}>
              <label htmlFor="purpose" style={{ display: 'block', fontWeight: '600', marginBottom: '0.5rem', color: '#666', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                Purpose *
              </label>
              <input
                type="text"
                id="purpose"
                name="purpose"
                value={formData.purpose}
                onChange={handleChange}
                maxLength={100}
                style={{ width: '100%', padding: '10px 15px', border: errors.purpose ? '2px solid #dc3545' : '1px solid #e0e0e0', borderRadius: '8px', fontSize: '0.95rem', outline: 'none' }}
              />
              {errors.purpose && <p style={{ color: '#dc3545', fontSize: '0.85rem', marginTop: '0.25rem' }}>{errors.purpose}</p>}
            </div>

            <div>
              <label htmlFor="requested_at" style={{ display: 'block', fontWeight: '600', marginBottom: '0.5rem', color: '#666', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                Request Date *
              </label>
              <input
                type="date"
                id="requested_at"
                name="requested_at"
                value={formData.requested_at}
                onChange={handleChange}
                disabled={isEdit}
                style={{ width: '100%', padding: '10px 15px', border: errors.requested_at ? '2px solid #dc3545' : '1px solid #e0e0e0', borderRadius: '8px', fontSize: '0.95rem', outline: 'none' }}
              />
              {errors.requested_at && <p style={{ color: '#dc3545', fontSize: '0.85rem', marginTop: '0.25rem' }}>{errors.requested_at}</p>}
            </div>

            <div>
              <label htmlFor="released_at" style={{ display: 'block', fontWeight: '600', marginBottom: '0.5rem', color: '#666', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                Release Date
              </label>
              <input
                type="date"
                id="released_at"
                name="released_at"
                value={formData.released_at}
                onChange={handleChange}
                style={{ width: '100%', padding: '10px 15px', border: errors.released_at ? '2px solid #dc3545' : '1px solid #e0e0e0', borderRadius: '8px', fontSize: '0.95rem', outline: 'none' }}
              />
              {errors.released_at && <p style={{ color: '#dc3545', fontSize: '0.85rem', marginTop: '0.25rem' }}>{errors.released_at}</p>}
            </div>

            <div>
              <label htmlFor="amount_paid" style={{ display: 'block', fontWeight: '600', marginBottom: '0.5rem', color: '#666', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                Amount Paid *
              </label>
              <input
                type="number"
                id="amount_paid"
                name="amount_paid"
                value={formData.amount_paid}
                onChange={handleChange}
                step="0.01"
                min="0"
                style={{ width: '100%', padding: '10px 15px', border: errors.amount_paid ? '2px solid #dc3545' : '1px solid #e0e0e0', borderRadius: '8px', fontSize: '0.95rem', outline: 'none' }}
              />
              {errors.amount_paid && <p style={{ color: '#dc3545', fontSize: '0.85rem', marginTop: '0.25rem' }}>{errors.amount_paid}</p>}
            </div>
          </div>

          <div style={{ marginTop: '2rem', paddingTop: '1.5rem', borderTop: '1px solid #e9ecef', display: 'flex', gap: '1rem' }}>
            <button
              type="submit"
              disabled={submitting}
              style={{ 
                padding: '12px 24px', 
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', 
                color: 'white', 
                border: 'none', 
                borderRadius: '8px', 
                cursor: submitting ? 'not-allowed' : 'pointer', 
                fontSize: '1rem',
                fontWeight: '500',
                boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)'
              }}
            >
              {submitting ? 'Saving...' : (isEdit ? 'Update Request' : 'Create Request')}
            </button>
            <Link
              to="/"
              style={{ 
                padding: '12px 24px', 
                background: '#6c757d', 
                color: 'white', 
                textDecoration: 'none', 
                borderRadius: '8px', 
                display: 'inline-block',
                fontWeight: '500',
                boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)'
              }}
            >
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
