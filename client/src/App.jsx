import { BrowserRouter as Router, Routes, Route, Link, Navigate } from 'react-router-dom';
import DocumentRequestList from './components/DocumentRequestList';
import DocumentRequestDetail from './components/DocumentRequestDetail';
import DocumentRequestForm from './components/DocumentRequestForm';

function App() {
  return (
    <Router>
      <div className="container">
        <header style={{ marginBottom: '2rem', borderBottom: '2px solid #007bff', paddingBottom: '1rem' }}>
          <h1 style={{ color: '#007bff' }}>Barangay Document Services</h1>
          <p style={{ color: '#666' }}>Document Request Management System</p>
        </header>

        <Routes>
          <Route path="/" element={<DocumentRequestList />} />
          <Route path="/requests/:id" element={<DocumentRequestDetail />} />
          <Route path="/requests/new" element={<DocumentRequestForm />} />
          <Route path="/requests/:id/edit" element={<DocumentRequestForm />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
