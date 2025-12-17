import { useState } from 'react';
import axios from 'axios';

const API_BASE =' https://srk-solar-api.onrender.com'
;

export default function Login() {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('admin123');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await axios.post(`${API_BASE}/api/auth/login`, {
        username,
        password,
      });

      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      window.location.href = '/';
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-shell" style={{ paddingTop: 80 }}>
      <div
        className="app-card"
        style={{
          maxWidth: 420,
          margin: '0 auto',
          padding: '28px 30px 26px',
        }}
      >
        <div style={{ marginBottom: 20 }}>
          <h1 style={{ margin: 0, fontSize: 26, marginBottom: 6 }}>
            SRK Solar Console
          </h1>
          <div style={{ fontSize: 13, color: '#94a3b8' }}>
            Sign in with your agent or admin credentials.
          </div>
        </div>

        {error && (
          <div
            style={{
              marginBottom: 16,
              fontSize: 13,
              color: '#fecaca',
              background: 'rgba(127, 29, 29, 0.28)',
              border: '1px solid rgba(248, 113, 113, 0.6)',
              padding: '8px 10px',
              borderRadius: 10,
            }}
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 14 }}>
          <div>
            <label
              style={{
                display: 'block',
                fontSize: 13,
                marginBottom: 4,
                color: '#cbd5f5',
              }}
            >
              Username
            </label>
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              style={{
                width: '100%',
                borderRadius: 999,
                border: '1px solid #1f2937',
                padding: '9px 13px',
                fontSize: 14,
                backgroundColor: '#020617',
                color: '#e5e7eb',
                outline: 'none',
              }}
            />
          </div>

          <div>
            <label
              style={{
                display: 'block',
                fontSize: 13,
                marginBottom: 4,
                color: '#cbd5f5',
              }}
            >
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={{
                width: '100%',
                borderRadius: 999,
                border: '1px solid #1f2937',
                padding: '9px 13px',
                fontSize: 14,
                backgroundColor: '#020617',
                color: '#e5e7eb',
                outline: 'none',
              }}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn btn-accent"
            style={{ justifyContent: 'center', marginTop: 4 }}
          >
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <div
          style={{
            marginTop: 14,
            fontSize: 11,
            color: '#64748b',
            textAlign: 'center',
          }}
        >
          Tip: Use <b>admin / admin123</b> for the admin account.
        </div>
      </div>
    </div>
  );
}
