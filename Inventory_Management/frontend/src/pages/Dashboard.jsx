import { useState, useEffect } from 'react';
import { getDashboardStats } from '../services/apiService';
import { useAuth } from '../context/AuthContext';
import { FiPackage, FiAlertCircle, FiList, FiXCircle } from 'react-icons/fi';
import './Dashboard.css';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await getDashboardStats();
      setStats(response.data.data);
    } catch (error) {
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading"><div className="spinner"></div></div>;
  }

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Welcome back, {user?.name}!</h1>
        <p className="dashboard-subtitle">Here's what's happening with your inventory</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#dbeafe' }}>
            <FiPackage color="#3b82f6" size={24} />
          </div>
          <div className="stat-content">
            <h3>Total Products</h3>
            <p className="stat-value">{stats?.total_products || 0}</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#fef3c7' }}>
            <FiAlertCircle color="#f59e0b" size={24} />
          </div>
          <div className="stat-content">
            <h3>Low Stock</h3>
            <p className="stat-value">{stats?.low_stock || 0}</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#fee2e2' }}>
            <FiXCircle color="#ef4444" size={24} />
          </div>
          <div className="stat-content">
            <h3>Out of Stock</h3>
            <p className="stat-value">{stats?.out_of_stock || 0}</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#d1fae5' }}>
            <FiList color="#10b981" size={24} />
          </div>
          <div className="stat-content">
            <h3>Categories</h3>
            <p className="stat-value">{stats?.total_categories || 0}</p>
          </div>
        </div>
      </div>

      <div className="dashboard-info">
        <div className="info-card">
          <h2>Quick Actions</h2>
          <ul className="action-list">
            <li><a href="/products">View All Products</a></li>
            <li><a href="/products">Add New Product</a></li>
            <li><a href="/categories">Manage Categories</a></li>
            {user?.role === 'admin' && <li><a href="/users">Manage Users</a></li>}
          </ul>
        </div>

        <div className="info-card">
          <h2>System Info</h2>
          <div className="info-grid">
            <div className="info-item">
              <span className="info-label">Your Role:</span>
              <span className="info-value">{user?.role}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Email:</span>
              <span className="info-value">{user?.email}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Total Inventory Value:</span>
              <span className="info-value">
                ${stats?.total_inventory_value ? Number(stats.total_inventory_value).toFixed(2) : '0.00'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
