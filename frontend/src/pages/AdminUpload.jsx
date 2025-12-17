import { useState } from 'react';
import axios from 'axios';

const API_BASE = 'https://srk-solar-api.onrender.com';

export default function AdminUpload() {
  const [file, setFile] = useState(null);
  const [status, setStatus] = useState('');
  const [count, setCount] = useState(null);

  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  // Only admin can see this page
  if (!token || user.role !== 'admin') {
    window.location.href = '/login';
    return null;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) return;

    setStatus('Uploading...');
    setCount(null);

    try {
      const formData = new FormData();
      // "file" must match upload.single('file') in your backend route
      formData.append('file', file);

      const res = await axios.post(`${API_BASE}/api/excel/upload`, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data',
        },
      });

      setStatus('Upload successful');
      setCount(res.data.count);
    } catch (err) {
      console.error(err);
      setStatus(err.response?.data?.error || 'Upload failed');
    }
  };

  return (
    <div className="app-shell">
      <div className="app-card" style={{ maxWidth: 540, margin: '0 auto' }}>
        <div className="app-header" style={{ marginBottom: 16 }}>
          <div className="app-title">
            <h1>Admin Excel Upload</h1>
            <span>Upload today&apos;s consumer list for agents.</span>
          </div>
          <div className="badge-pill">
            Admin: <strong style={{ marginLeft: 4 }}>{user.username}</strong>
          </div>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 14 }}>
          <div>
            <label
              style={{
                display: 'block',
                fontSize: 13,
                marginBottom: 6,
                color: '#cbd5f5',
              }}
            >
              Excel file (.xlsx, .xls)
            </label>
            <input
              type="file"
              accept=".xlsx,.xls"
              onChange={(e) => setFile(e.target.files[0] || null)}
            />
          </div>

          <button type="submit" className="btn btn-accent" disabled={!file}>
            Upload
          </button>
        </form>

        {status && (
          <div style={{ marginTop: 12, fontSize: 13, color: '#e5e7eb' }}>
            {status}
            {count != null && <span> • Records imported: {count}</span>}
          </div>
        )}
      </div>
    </div>
  );
}
