import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { deliveryService, notificationService } from '../services/api';
import '../styles/Dashboard.css';

function DriverDashboard({ user, setUser }) {
  const [deliveries, setDeliveries] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [activeTab, setActiveTab] = useState('parcels');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedDelivery, setSelectedDelivery] = useState(null);
  const [status, setStatus] = useState('');
  const [notes, setNotes] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchDeliveries();
    fetchNotifications();
  }, []);

  const fetchDeliveries = async () => {
    try {
      const res = await deliveryService.getDriverDeliveries();
      setDeliveries(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load deliveries');
    } finally {
      setLoading(false);
    }
  };

  const fetchNotifications = async () => {
    try {
      const res = await notificationService.getNotifications();
      setNotifications(res.data);
    } catch (err) {
      console.error('Failed to load notifications');
    }
  };

  const handleUpdateDelivery = async (deliveryId) => {
    if (!status) {
      setError('Please select a status');
      return;
    }

    try {
      await deliveryService.updateDeliveryStatus(deliveryId, {
        status,
        notes
      });
      setSelectedDelivery(null);
      setStatus('');
      setNotes('');
      fetchDeliveries();
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update delivery');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    navigate('/login');
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="dashboard">
      <nav className="navbar">
        <div className="navbar-brand">CebuExpress - Driver</div>
        <div className="navbar-user">
          <span>{user?.name}</span>
          <button onClick={handleLogout}>Logout</button>
        </div>
      </nav>

      <div className="dashboard-container">
        <div className="sidebar">
          <ul>
            <li className={activeTab === 'parcels' ? 'active' : ''}>
              <button onClick={() => setActiveTab('parcels')}>My Parcels</button>
            </li>
            <li className={activeTab === 'notifications' ? 'active' : ''}>
              <button onClick={() => setActiveTab('notifications')}>Notifications ({notifications.filter(n => !n.read).length})</button>
            </li>
          </ul>
        </div>

        <div className="dashboard-content">
          {error && <div className="error-message">{error}</div>}

          {activeTab === 'parcels' && (
            <div className="parcels-section">
              <h2>My Deliveries</h2>
              <div className="parcels-list">
                {deliveries.length === 0 ? (
                  <p>No deliveries assigned</p>
                ) : (
                  deliveries.map(delivery => (
                    <div key={delivery._id} className="parcel-card">
                      <div className="parcel-info">
                        <h3>Tracking: {delivery.parcel?.trackingCode}</h3>
                        <p><strong>Receiver:</strong> {delivery.parcel?.receiverName}</p>
                        <p><strong>Address:</strong> {delivery.parcel?.receiverAddress}</p>
                        <p><strong>Phone:</strong> {delivery.parcel?.receiverPhone}</p>
                        <p><strong>Status:</strong> <span className="status-badge">{delivery.status}</span></p>
                      </div>
                      <div className="parcel-actions">
                        <button onClick={() => setSelectedDelivery(delivery._id)}>Update Status</button>
                      </div>
                      
                      {selectedDelivery === delivery._id && (
                        <div className="update-form">
                          <select value={status} onChange={(e) => setStatus(e.target.value)}>
                            <option value="">Select Status</option>
                            <option value="picked-up">Picked Up</option>
                            <option value="in-delivery">In Delivery</option>
                            <option value="completed">Completed</option>
                            <option value="failed">Failed</option>
                          </select>
                          <textarea
                            placeholder="Notes (optional)"
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                          />
                          <button onClick={() => handleUpdateDelivery(delivery._id)}>Confirm</button>
                          <button onClick={() => setSelectedDelivery(null)}>Cancel</button>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {activeTab === 'notifications' && (
            <div className="notifications-section">
              <h2>Notifications</h2>
              <div className="notifications-list">
                {notifications.length === 0 ? (
                  <p>No notifications</p>
                ) : (
                  notifications.map(notif => (
                    <div key={notif._id} className={`notification-item ${notif.read ? 'read' : 'unread'}`}>
                      <h4>{notif.title}</h4>
                      <p>{notif.message}</p>
                      <small>{new Date(notif.createdAt).toLocaleString()}</small>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default DriverDashboard;
