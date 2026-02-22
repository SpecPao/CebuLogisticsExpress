import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminService } from '../services/api';
import '../styles/Dashboard.css';

function AdminDashboard({ user, setUser }) {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [statsRes, usersRes, driversRes] = await Promise.all([
        adminService.getStats(),
        adminService.getAllUsers(),
        adminService.getAllDrivers()
      ]);
      
      setStats(statsRes.data);
      setUsers(usersRes.data);
      setDrivers(driversRes.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    navigate('/login');
  };

  const updateUserStatus = async (userId, newStatus) => {
    try {
      await adminService.updateUserStatus(userId, { status: newStatus });
      fetchDashboardData();
    } catch (err) {
      setError('Failed to update user status');
    }
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="dashboard">
      <nav className="navbar">
        <div className="navbar-brand">CebuExpress Admin</div>
        <div className="navbar-user">
          <span>{user?.name}</span>
          <button onClick={handleLogout}>Logout</button>
        </div>
      </nav>

      <div className="dashboard-container">
        <div className="sidebar">
          <ul>
            <li className={activeTab === 'overview' ? 'active' : ''}>
              <button onClick={() => setActiveTab('overview')}>Dashboard Overview</button>
            </li>
            <li className={activeTab === 'users' ? 'active' : ''}>
              <button onClick={() => setActiveTab('users')}>Users Management</button>
            </li>
            <li className={activeTab === 'drivers' ? 'active' : ''}>
              <button onClick={() => setActiveTab('drivers')}>Drivers</button>
            </li>
          </ul>
        </div>

        <div className="dashboard-content">
          {error && <div className="error-message">{error}</div>}

          {activeTab === 'overview' && stats && (
            <div className="overview-section">
              <h2>Dashboard Overview</h2>
              <div className="stats-grid">
                <div className="stat-card">
                  <h3>Total Parcels</h3>
                  <p className="stat-number">{stats.totalParcels}</p>
                </div>
                <div className="stat-card">
                  <h3>Delivered</h3>
                  <p className="stat-number">{stats.totalDelivered}</p>
                </div>
                <div className="stat-card">
                  <h3>Pending</h3>
                  <p className="stat-number">{stats.totalPending}</p>
                </div>
                <div className="stat-card">
                  <h3>Delivery Rate</h3>
                  <p className="stat-number">{stats.deliveryRate}%</p>
                </div>
                <div className="stat-card">
                  <h3>Total Users</h3>
                  <p className="stat-number">{stats.totalUsers}</p>
                </div>
                <div className="stat-card">
                  <h3>Total Drivers</h3>
                  <p className="stat-number">{stats.totalDrivers}</p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'users' && (
            <div className="users-section">
              <h2>User Management</h2>
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Phone</th>
                      <th>Role</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map(u => (
                      <tr key={u._id}>
                        <td>{u.name}</td>
                        <td>{u.email}</td>
                        <td>{u.phone}</td>
                        <td><span className="badge">{u.role}</span></td>
                        <td><span className={`status ${u.status}`}>{u.status}</span></td>
                        <td>
                          <select onChange={(e) => updateUserStatus(u._id, e.target.value)} value={u.status}>
                            <option value="active">Active</option>
                            <option value="inactive">Inactive</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'drivers' && (
            <div className="drivers-section">
              <h2>Drivers Management</h2>
              <div className="drivers-grid">
                {drivers.map(driver => (
                  <div key={driver._id} className="driver-card">
                    <h3>{driver.name}</h3>
                    <p><strong>Email:</strong> {driver.email}</p>
                    <p><strong>Phone:</strong> {driver.phone}</p>
                    <p><strong>Status:</strong> <span className={`status ${driver.status}`}>{driver.status}</span></p>
                    <button onClick={() => updateUserStatus(driver._id, driver.status === 'active' ? 'inactive' : 'active')}>
                      {driver.status === 'active' ? 'Deactivate' : 'Activate'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;
