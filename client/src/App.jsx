import { BrowserRouter as Router, Routes, Route, Link, Navigate } from 'react-router-dom';
import DocumentRequestList from './components/DocumentRequestList';
import DocumentRequestDetail from './components/DocumentRequestDetail';
import DocumentRequestForm from './components/DocumentRequestForm';

function App() {
  return (
    <Router>
      <div className="container">
        <header style={{ 
          marginBottom: '2rem', 
          padding: '1.5rem',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          borderRadius: '12px',
          boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
          color: 'white'
        }}>
          <h1 style={{ margin: 0, fontSize: '1.8rem', fontWeight: 'bold' }}>Barangay Document Services</h1>
          <p style={{ margin: '0.5rem 0 0 0', opacity: 0.9 }}>Document Request Management System</p>
        </header>

        <Routes>
          <Route path="/" element={<DocumentRequestList />} />
          <Route path="/requests/:id" element={<DocumentRequestDetail />} />
          <Route path="/requests/new" element={<DocumentRequestForm />} />
          <Route path="/requests/:id/edit" element={<DocumentRequestForm />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>

        <footer style={{ 
          marginTop: '3rem', 
          padding: '1.5rem',
          background: '#f8f9fa',
          borderRadius: '8px',
          textAlign: 'center', 
          color: '#666',
          fontSize: '0.9rem'
        }}>
          <p style={{ margin: 0 }}>© 2026 Barangay San Rafael Document Services System</p>
        </footer>
      </div>
    </Router>
  );
}

export default App;
