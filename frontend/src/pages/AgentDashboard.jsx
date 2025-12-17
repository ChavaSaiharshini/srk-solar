import { useEffect, useState } from 'react';
import axios from 'axios';

const API_BASE = 'https://srk-solar-api.onrender.com'
;

export default function AgentDashboard() {
  const [consumers, setConsumers] = useState([]);
  const [current, setCurrent] = useState(
    Number(localStorage.getItem('currentIndex') || 0)
  );
  const [saving, setSaving] = useState(false);

  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => {
    if (!token) {
      window.location.href = '/login';
      return;
    }

    const fetchConsumers = async () => {
      try {
        const res = await axios.get(`${API_BASE}/api/consumers`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setConsumers(res.data);
        // clamp current index if needed
        if (res.data.length === 0) {
          localStorage.removeItem('currentIndex');
        } else if (current >= res.data.length) {
          const safe = res.data.length - 1;
          setCurrent(safe);
          localStorage.setItem('currentIndex', String(safe));
        }
      } catch (err) {
        console.error(err);
        alert('Failed to load consumers');
      }
    };

    fetchConsumers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const updateCurrent = (index) => {
    if (!consumers.length) return;
    const safe = Math.max(0, Math.min(consumers.length - 1, index));
    setCurrent(safe);
    localStorage.setItem('currentIndex', String(safe));
  };

  if (!token) return null;

  if (!consumers.length) {
    return (
      <div className="app-shell">
        <div className="app-card">
          <div className="app-header">
            <div className="app-title">
              <h1>SRK Solar Agent Dashboard</h1>
              <span>No consumers available for today.</span>
            </div>
            <div className="badge-pill">
              Logged in as <strong style={{ marginLeft: 4 }}>{user.username || 'agent'}</strong>
            </div>
          </div>
          <p style={{ color: '#94a3b8', fontSize: 14 }}>
            Upload today&apos;s Excel sheet from the admin panel to begin assigning calls.
          </p>
        </div>
      </div>
    );
  }

  const consumer = consumers[current];
  const progressLabel = `${current + 1} / ${consumers.length}`;
  const savedCount = consumers.filter((c) => c.savedForLater).length;

  const handleSaveForLater = async () => {
    if (saving) return;
    setSaving(true);
    try {
      await axios.post(
        `${API_BASE}/api/consumers/save`,
        { id: consumer._id },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setConsumers((prev) =>
        prev.map((c, idx) => (idx === current ? { ...c, savedForLater: true } : c))
      );
    } catch (err) {
      console.error(err);
      alert('Could not save consumer');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('currentIndex');
    window.location.href = '/login';
  };

  return (
    <div className="app-shell">
      <div className="app-card">
        {/* Header */}
        <div className="app-header">
          <div className="app-title">
            <h1>SRK Solar Agent Dashboard</h1>
            <span>Daily call workflow • Consumers from uploaded Excel file</span>
          </div>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <div className="badge-pill">
              Agent: <strong style={{ marginLeft: 4 }}>{user.username || 'agent'}</strong>
            </div>
            <button className="btn btn-secondary" onClick={handleLogout}>
              Logout
            </button>
          </div>
        </div>

        {/* Main content */}
        <div className="app-main">
          {/* Left: consumer info */}
          <section className="consumer-panel">
            <div className="consumer-header">
              <div>
                <div className="consumer-name">{consumer.name}</div>
                <div className="consumer-meta">
                  Record {progressLabel}
                  {consumer.savedForLater && ' • Saved for later'}
                </div>
              </div>
              <div className="pill-safe">Phone hidden • Privacy enabled</div>
            </div>

            <div className="metrics-row">
              <div className="metric-card">
                <div className="metric-label">Units</div>
                <div className="metric-value">{consumer.units}</div>
              </div>
              <div className="metric-card">
                <div className="metric-label">Status</div>
                <div style={{ fontSize: 14 }}>
                  {consumer.called ? 'Called' : 'Pending call'}
                </div>
              </div>
            </div>

            <div className="address-block">
              <div className="metric-label" style={{ marginBottom: 4 }}>
                Address
              </div>
              <div>{consumer.address}</div>
            </div>

            <div className="small-label" style={{ marginTop: 10 }}>
              Saved for later today: {savedCount} / {consumers.length}
            </div>
          </section>

          {/* Right: actions */}
          <section className="action-panel">
            <div className="action-status">
              <span className="small-label">Actions</span>
              <span className="progress-text">Progress: {progressLabel}</span>
            </div>

            <div className="btn-row">
              <button
                className="btn btn-secondary"
                onClick={() => updateCurrent(current - 1)}
                disabled={current === 0}
              >
                ← Previous
              </button>

              <button
                className="btn btn-accent"
                onClick={handleSaveForLater}
                disabled={saving || consumer.savedForLater}
              >
                {consumer.savedForLater ? 'Saved for later' : 'Save for later'}
              </button>

              {/* Call button – UI only; telephony to be wired later */}
              <button
                className="btn btn-danger"
                disabled={!consumer.savedForLater}
                onClick={() =>
                  alert(
                    'Call feature UI ready. In production this will connect to a telephony API (e.g., Twilio) for recorded calls.'
                  )
                }
              >
                Call consumer
              </button>

              <button
                className="btn btn-secondary"
                onClick={() => updateCurrent(current + 1)}
                disabled={current === consumers.length - 1}
              >
                Next →
              </button>
            </div>

            <div className="small-label">
              Note: Calls are allowed only for consumers that are marked &quot;Save for
              later&quot; to comply with privacy rules.
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className="app-footer">
          <span>SRK Solar internal tool • Version 1.0</span>
          <span className="progress-text">Today&apos;s records: {consumers.length}</span>
        </div>
      </div>
    </div>
  );
}
