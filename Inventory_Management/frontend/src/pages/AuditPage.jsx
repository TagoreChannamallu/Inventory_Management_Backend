import { useState, useEffect } from 'react';
import { getAuditLogs, getStockMovements } from '../services/apiService';
import { FiFilter, FiDownload, FiActivity, FiPackage } from 'react-icons/fi';
import toast from 'react-hot-toast';
import './AuditPage.css';

const AuditPage = () => {
  const [activeTab, setActiveTab] = useState('audit');
  const [auditLogs, setAuditLogs] = useState([]);
  const [stockMovements, setStockMovements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    action: '',
    tableName: '',
    startDate: '',
    endDate: ''
  });

  useEffect(() => {
    if (activeTab === 'audit') {
      fetchAuditLogs();
    } else {
      fetchStockMovements();
    }
  }, [activeTab, filters]);

  const fetchAuditLogs = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.action) params.action = filters.action;
      if (filters.tableName) params.tableName = filters.tableName;
      if (filters.startDate) params.startDate = filters.startDate;
      if (filters.endDate) params.endDate = filters.endDate;

      const response = await getAuditLogs(params);
      setAuditLogs(response.data.data || []);
    } catch (error) {
      toast.error('Failed to fetch audit logs');
    } finally {
      setLoading(false);
    }
  };

  const fetchStockMovements = async () => {
    setLoading(true);
    try {
      const response = await getStockMovements();
      setStockMovements(response.data.data || []);
    } catch (error) {
      toast.error('Failed to fetch stock movements');
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  const clearFilters = () => {
    setFilters({
      action: '',
      tableName: '',
      startDate: '',
      endDate: ''
    });
  };

  const exportToCSV = () => {
    const data = activeTab === 'audit' ? auditLogs : stockMovements;
    
    if (data.length === 0) {
      toast.error('No data to export');
      return;
    }

    let csv = '';
    
    if (activeTab === 'audit') {
      csv = 'Date,User,Action,Table,Record ID,Description\n';
      data.forEach(log => {
        csv += `${new Date(log.created_at).toLocaleString()},"${log.user_name || 'System'}","${log.action}","${log.table_name}","${log.record_id || ''}","${log.description || ''}"\n`;
      });
    } else {
      csv = 'Date,Product,Type,Quantity,Reason,User\n';
      data.forEach(movement => {
        csv += `${new Date(movement.created_at).toLocaleString()},"${movement.product_name}","${movement.movement_type}","${movement.quantity}","${movement.reason || ''}","${movement.user_name}"\n`;
      });
    }

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeTab}_logs_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
    
    toast.success('Export successful');
  };

  return (
    <div className="audit-page">
      <div className="page-header">
        <h1>Activity Logs</h1>
        <button className="btn btn-outline" onClick={exportToCSV}>
          <FiDownload /> Export to CSV
        </button>
      </div>

      {/* Tabs */}
      <div className="tabs">
        <button
          className={`tab ${activeTab === 'audit' ? 'active' : ''}`}
          onClick={() => setActiveTab('audit')}
        >
          <FiActivity /> Audit Logs
        </button>
        <button
          className={`tab ${activeTab === 'stock' ? 'active' : ''}`}
          onClick={() => setActiveTab('stock')}
        >
          <FiPackage /> Stock Movements
        </button>
      </div>

      {/* Filters - Only for Audit Logs */}
      {activeTab === 'audit' && (
        <div className="filters-panel">
          <div className="filter-icon">
            <FiFilter />
            <span>Filters</span>
          </div>
          <div className="filters-grid">
            <div className="filter-group">
              <label>Action</label>
              <select name="action" value={filters.action} onChange={handleFilterChange}>
                <option value="">All Actions</option>
                <option value="CREATE">Create</option>
                <option value="UPDATE">Update</option>
                <option value="DELETE">Delete</option>
                <option value="LOGIN">Login</option>
                <option value="LOGOUT">Logout</option>
              </select>
            </div>

            <div className="filter-group">
              <label>Table</label>
              <select name="tableName" value={filters.tableName} onChange={handleFilterChange}>
                <option value="">All Tables</option>
                <option value="products">Products</option>
                <option value="categories">Categories</option>
                <option value="users">Users</option>
              </select>
            </div>

            <div className="filter-group">
              <label>Start Date</label>
              <input
                type="date"
                name="startDate"
                value={filters.startDate}
                onChange={handleFilterChange}
              />
            </div>

            <div className="filter-group">
              <label>End Date</label>
              <input
                type="date"
                name="endDate"
                value={filters.endDate}
                onChange={handleFilterChange}
              />
            </div>

            <button className="btn btn-secondary btn-sm" onClick={clearFilters}>
              Clear Filters
            </button>
          </div>
        </div>
      )}

      {/* Audit Logs Table */}
      {activeTab === 'audit' && (
        <div className="table-container">
          {loading ? (
            <div className="loading"><div className="spinner"></div></div>
          ) : auditLogs.length > 0 ? (
            <table>
              <thead>
                <tr>
                  <th>Date & Time</th>
                  <th>User</th>
                  <th>Action</th>
                  <th>Table</th>
                  <th>Record ID</th>
                  <th>Description</th>
                </tr>
              </thead>
              <tbody>
                {auditLogs.map((log) => (
                  <tr key={log.id}>
                    <td>{new Date(log.created_at).toLocaleString()}</td>
                    <td>{log.user_name || 'System'}</td>
                    <td>
                      <span className={`badge badge-${getActionBadgeColor(log.action)}`}>
                        {log.action}
                      </span>
                    </td>
                    <td>
                      <code>{log.table_name}</code>
                    </td>
                    <td>{log.record_id || '-'}</td>
                    <td className="description">{log.description || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="empty-state">
              <FiActivity size={64} />
              <h3>No Audit Logs Found</h3>
              <p>Activity logs will appear here as actions are performed</p>
            </div>
          )}
        </div>
      )}

      {/* Stock Movements Table */}
      {activeTab === 'stock' && (
        <div className="table-container">
          {loading ? (
            <div className="loading"><div className="spinner"></div></div>
          ) : stockMovements.length > 0 ? (
            <table>
              <thead>
                <tr>
                  <th>Date & Time</th>
                  <th>Product</th>
                  <th>Type</th>
                  <th>Quantity</th>
                  <th>Reason</th>
                  <th>User</th>
                </tr>
              </thead>
              <tbody>
                {stockMovements.map((movement) => (
                  <tr key={movement.id}>
                    <td>{new Date(movement.created_at).toLocaleString()}</td>
                    <td>{movement.product_name}</td>
                    <td>
                      <span className={`badge badge-${movement.movement_type === 'IN' ? 'success' : 'warning'}`}>
                        {movement.movement_type === 'IN' ? 'Stock In' : 'Stock Out'}
                      </span>
                    </td>
                    <td className="quantity">
                      {movement.movement_type === 'IN' ? '+' : '-'}{movement.quantity}
                    </td>
                    <td>{movement.reason || '-'}</td>
                    <td>{movement.user_name}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="empty-state">
              <FiPackage size={64} />
              <h3>No Stock Movements Found</h3>
              <p>Stock adjustments will appear here</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const getActionBadgeColor = (action) => {
  switch (action) {
    case 'CREATE': return 'success';
    case 'UPDATE': return 'warning';
    case 'DELETE': return 'danger';
    case 'LOGIN': return 'primary';
    case 'LOGOUT': return 'secondary';
    default: return 'secondary';
  }
};

export default AuditPage;
