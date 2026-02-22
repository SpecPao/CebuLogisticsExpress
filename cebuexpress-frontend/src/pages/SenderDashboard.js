import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { parcelService, notificationService } from '../services/api';
import '../styles/Dashboard.css';

function SenderDashboard({ user, setUser }) {
  const [parcels, setParcel] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [activeTab, setActiveTab] = useState('send-parcel');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [trackingCode, setTrackingCode] = useState('');
  const [trackedParcel, setTrackedParcel] = useState(null);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    mobile: '',
    presentAddress: '',
    landmark: '',
    zipCode: ''
  });
  const [addressSuggestions, setAddressSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const suggestionsRef = useRef(null);
  const debounceTimer = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (activeTab === 'my-parcels') {
      fetchParcels();
    } else if (activeTab === 'notifications') {
      fetchNotifications();
    }
  }, [activeTab]);

  const fetchAddressSuggestions = async (query) => {
    if (!query || query.length < 2) {
      setAddressSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    try {
      const response = await parcelService.getAddressSuggestions(query);
      setAddressSuggestions(response.data);
      setShowSuggestions(response.data.length > 0);
    } catch (err) {
      console.error('Failed to fetch address suggestions:', err);
      setAddressSuggestions([]);
      setShowSuggestions(false);
    }
  };

  const fetchParcels = async () => {
    try {
      const res = await parcelService.getSenderParcels();
      setParcel(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load parcels');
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
    } finally {
      setLoading(false);
    }
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });

    if (name === 'presentAddress') {
      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current);
      }
      debounceTimer.current = setTimeout(() => {
        fetchAddressSuggestions(value);
      }, 300);
    }
  };

  const handleSelectAddress = (address) => {
    setFormData({
      ...formData,
      presentAddress: address
    });
    setShowSuggestions(false);
    setAddressSuggestions([]);
  };

  const handleSendParcel = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    try {
      const response = await parcelService.createParcel({
        fullName: formData.fullName,
        email: formData.email,
        phone: formData.phone,
        mobile: formData.mobile,
        presentAddress: formData.presentAddress,
        landmark: formData.landmark,
        zipCode: formData.zipCode
      });

      setSuccess(`Parcel sent successfully! Tracking Code: ${response.data.trackingCode}`);
      setFormData({
        fullName: '',
        email: '',
        password: '',
        confirmPassword: '',
        phone: '',
        mobile: '',
        presentAddress: '',
        landmark: '',
        zipCode: ''
      });
      
      setTimeout(() => {
        setActiveTab('my-parcels');
        setSuccess('');
      }, 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send parcel');
    }
  };

  const handleTrackParcel = async () => {
    if (!trackingCode) {
      setError('Please enter a tracking code');
      return;
    }

    try {
      const res = await parcelService.getParcelByTracking(trackingCode);
      setTrackedParcel(res.data);
      setError('');
    } catch (err) {
      setError('Parcel not found');
      setTrackedParcel(null);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    navigate('/login');
  };

  if (loading && activeTab !== 'send-parcel' && activeTab !== 'track-parcel') {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="dashboard">
      <nav className="navbar">
        <div className="navbar-brand">CebuExpress - Sender</div>
        <div className="navbar-user">
          <span>{user?.name}</span>
          <button onClick={handleLogout}>Logout</button>
        </div>
      </nav>

      <div className="dashboard-container">
        <div className="sidebar">
          <ul>
            <li className={activeTab === 'send-parcel' ? 'active' : ''}>
              <button onClick={() => setActiveTab('send-parcel')}>Send Parcel</button>
            </li>
            <li className={activeTab === 'track-parcel' ? 'active' : ''}>
              <button onClick={() => setActiveTab('track-parcel')}>Track Parcel</button>
            </li>
            <li className={activeTab === 'my-parcels' ? 'active' : ''}>
              <button onClick={() => setActiveTab('my-parcels')}>My Parcels</button>
            </li>
            <li className={activeTab === 'notifications' ? 'active' : ''}>
              <button onClick={() => setActiveTab('notifications')}>Notifications ({notifications.filter(n => !n.read).length})</button>
            </li>
          </ul>
        </div>

        <div className="dashboard-content">
          {error && <div className="error-message">{error}</div>}
          {success && <div className="success-message">{success}</div>}

          {activeTab === 'send-parcel' && (
            <div className="send-parcel-section">
              <h2>Send Parcel</h2>
              <form onSubmit={handleSendParcel} className="send-parcel-form">
                <div className="form-group">
                  <label>Full Name</label>
                  <input
                    type="text"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleFormChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Email</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleFormChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Password</label>
                  <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleFormChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Confirm Password</label>
                  <input
                    type="password"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleFormChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Phone (Optional)</label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleFormChange}
                  />
                </div>

                <div className="form-group">
                  <label>Mobile</label>
                  <input
                    type="tel"
                    name="mobile"
                    value={formData.mobile}
                    onChange={handleFormChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Present Address</label>
                  <div className="address-input-container" ref={suggestionsRef}>
                    <textarea
                      name="presentAddress"
                      value={formData.presentAddress}
                      onChange={handleFormChange}
                      required
                      placeholder="Start typing your address..."
                    />
                    {showSuggestions && addressSuggestions.length > 0 && (
                      <div className="address-suggestions">
                        {addressSuggestions.map((address, index) => (
                          <div
                            key={index}
                            className="suggestion-item"
                            onClick={() => handleSelectAddress(address.standardized)}
                          >
                            <div className="suggestion-main">{address.standardized}</div>
                            <div className="suggestion-landmark">📍 {address.landmark}</div>
                            <div className="suggestion-driver-note">⚠️ {address.driverNote}</div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="form-group">
                  <label>Landmark to be Received</label>
                  <input
                    type="text"
                    name="landmark"
                    value={formData.landmark}
                    onChange={handleFormChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Zip Code</label>
                  <input
                    type="text"
                    name="zipCode"
                    value={formData.zipCode}
                    onChange={handleFormChange}
                    required
                  />
                </div>

                <button type="submit">Send Parcel</button>
              </form>
            </div>
          )}

          {activeTab === 'track-parcel' && (
            <div className="track-parcel-section">
              <h2>Track Your Parcel</h2>
              <div className="track-form">
                <input
                  type="text"
                  placeholder="Enter tracking code"
                  value={trackingCode}
                  onChange={(e) => setTrackingCode(e.target.value)}
                  className="tracking-input"
                />
                <button onClick={handleTrackParcel}>Search</button>
              </div>

              {trackedParcel && (
                <div className="parcel-details">
                  <h3>Parcel Details</h3>
                  <p><strong>Tracking Code:</strong> {trackedParcel.trackingCode}</p>
                  <p><strong>Receiver:</strong> {trackedParcel.receiverName}</p>
                  <p><strong>Address:</strong> {trackedParcel.receiverAddress}</p>
                  <p><strong>Status:</strong> <span className="status-badge">{trackedParcel.status}</span></p>
                  <p><strong>Driver:</strong> {trackedParcel.driver?.name || 'Not assigned yet'}</p>
                  <p><strong>Sent on:</strong> {new Date(trackedParcel.createdAt).toLocaleString()}</p>
                  {trackedParcel.deliveredAt && (
                    <p><strong>Delivered on:</strong> {new Date(trackedParcel.deliveredAt).toLocaleString()}</p>
                  )}
                </div>
              )}
            </div>
          )}

          {activeTab === 'my-parcels' && (
            <div className="my-parcels-section">
              <h2>My Parcels</h2>
              <div className="parcels-list">
                {parcels.length === 0 ? (
                  <p>No parcels sent yet</p>
                ) : (
                  parcels.map(parcel => (
                    <div key={parcel._id} className="parcel-card">
                      <div className="parcel-info">
                        <h3>{parcel.trackingCode}</h3>
                        <p><strong>Receiver:</strong> {parcel.receiverName}</p>
                        <p><strong>Address:</strong> {parcel.receiverAddress}</p>
                        <p><strong>Weight:</strong> {parcel.weight} kg</p>
                        <p><strong>Status:</strong> <span className="status-badge">{parcel.status}</span></p>
                        {parcel.driver && <p><strong>Driver:</strong> {parcel.driver.name}</p>}
                      </div>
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

export default SenderDashboard;
