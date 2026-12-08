import { useState, useEffect } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL;
const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

function AgentPanel() {
  const { token, role, logout } = useAuth();
  const navigate = useNavigate();

  const [parcels, setParcels] = useState([]);
  const [hubs, setHubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  if (role !== 'agent') {
    return <Navigate to="/my-parcels" replace />;
  }

  useEffect(() => {
    const loadAgentData = async () => {
      setLoading(true);
      try {
        const [parcelsRes, hubsRes] = await Promise.all([
          fetch(`${API_URL}/parcels`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch(`${API_URL}/hubs`),
        ]);

        if (parcelsRes.status === 401) {
          logout();
          navigate('/');
          return;
        }

        const parcelsData = await parcelsRes.json();
        const hubsData = await hubsRes.json();

        setParcels(parcelsData.parcels || []);
        setHubs(hubsData.hubs || []);
      } catch {
        setError('Unable to load agent operations data.');
      } finally {
        setLoading(false);
      }
    };

    loadAgentData();
  }, [token, logout, navigate]);

  const handleAdvanceStatus = async (parcel) => {
    const idx = FLOW.indexOf(parcel.status);
    if (idx === -1 || idx === FLOW.length - 1) return;
    const nextStatus = FLOW[idx + 1];

    try {
      const res = await fetch(`${API_URL}/parcels/${parcel._id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: nextStatus }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Status update failed');
      }

      setParcels((prev) =>
        prev.map((p) => (p._id === data.parcel._id ? data.parcel : p))
      );
    } catch (err) {
      setError(err.message);
    }
  };

  const handleToggleHub = async (hubId) => {
    try {
      const res = await fetch(`${API_URL}/hubs/${hubId}`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Hub toggle failed');
      }
      setHubs((prev) =>
        prev.map((h) => (h._id === data.hub._id ? data.hub : h))
      );
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>Agent Operations Panel</h1>
          <p className="subtitle">
            Manage parcel delivery status transitions and hub availability
          </p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {loading && <div className="loading-box">Loading agent workspace...</div>}

      {!loading && (
        <div className="agent-sections">
          <section className="agent-section">
            <h2>Parcel Status Updates</h2>
            {parcels.length === 0 ? (
              <p className="empty-state">No parcels booked yet.</p>
            ) : (
              <div className="table-wrapper">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Tracking ID</th>
                      <th>Destination</th>
                      <th>Service</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {parcels.map((p) => {
                      const idx = FLOW.indexOf(p.status);
                      const canAdvance = idx !== -1 && idx < FLOW.length - 1;
                      return (
                        <tr key={p._id}>
                          <td><strong>{p.trackingId}</strong></td>
                          <td>{p.destinationCity}</td>
                          <td className="capitalize">{p.serviceType}</td>
                          <td>{p.status}</td>
                          <td>
                            {canAdvance ? (
                              <button
                                type="button"
                                className="btn-small"
                                onClick={() => handleAdvanceStatus(p)}
                              >
                                Move to {FLOW[idx + 1]}
                              </button>
                            ) : (
                              <span className="muted">Completed</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section className="agent-section">
            <h2>Hub Operational Status</h2>
            <div className="hub-list">
              {hubs.map((hub) => (
                <div key={hub._id} className="hub-item">
                  <div>
                    <strong>{hub.name}</strong>
                    <div className="muted">
                      {hub.city} ({hub.pincode})
                    </div>
                  </div>
                  <button
                    type="button"
                    className={hub.isOperational ? 'btn-small' : 'btn-cancel'}
                    onClick={() => handleToggleHub(hub._id)}
                  >
                    {hub.isOperational ? 'Operational (Disable)' : 'Offline (Enable)'}
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

export default AgentPanel;
