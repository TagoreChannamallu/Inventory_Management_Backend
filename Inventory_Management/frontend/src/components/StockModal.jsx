import { useState, useEffect } from 'react';
import { adjustStock, getStockMovements } from '../services/apiService';
import { FiPlus, FiMinus, FiX, FiActivity } from 'react-icons/fi';
import toast from 'react-hot-toast';
import './StockModal.css';

const StockModal = ({ isOpen, onClose, product, onSuccess }) => {
  const [adjustment, setAdjustment] = useState({
    quantity: '',
    movementType: 'IN',
    reason: ''
  });
  const [stockHistory, setStockHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    if (isOpen && product) {
      setAdjustment({
        quantity: '',
        movementType: 'IN',
        reason: ''
      });
      if (showHistory) {
        fetchStockHistory();
      }
    }
  }, [isOpen, product, showHistory]);

  const fetchStockHistory = async () => {
    try {
      const response = await getStockMovements({ productId: product.id });
      setStockHistory(response.data.data || []);
    } catch (error) {
      toast.error('Failed to fetch stock history');
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setAdjustment(prev => ({ ...prev, [name]: value }));
  };

  const handleQuickAdjust = (type, amount) => {
    setAdjustment(prev => ({
      ...prev,
      quantity: amount.toString(),
      movementType: type
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!adjustment.quantity || adjustment.quantity <= 0) {
      toast.error('Please enter a valid quantity');
      return;
    }

    if (!adjustment.reason.trim()) {
      toast.error('Please provide a reason for stock adjustment');
      return;
    }

    setLoading(true);

    try {
      await adjustStock(product.id, {
        quantity: parseInt(adjustment.quantity),
        movement_type: adjustment.movementType,
        reason: adjustment.reason
      });

      toast.success('Stock adjusted successfully');
      onSuccess();
      onClose();
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to adjust stock';
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen || !product) return null;

  const newStock = adjustment.quantity
    ? adjustment.movementType === 'IN'
      ? product.stock_quantity + parseInt(adjustment.quantity)
      : product.stock_quantity - parseInt(adjustment.quantity)
    : product.stock_quantity;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-container stock-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2>Adjust Stock</h2>
            <p className="product-name">{product.name}</p>
          </div>
          <button className="modal-close" onClick={onClose}>
            <FiX />
          </button>
        </div>

        <div className="current-stock-card">
          <div className="stock-info">
            <span className="label">Current Stock</span>
            <span className="value">{product.stock_quantity} units</span>
          </div>
          {adjustment.quantity && (
            <div className="stock-info">
              <span className="label">New Stock</span>
              <span className={`value ${newStock < 0 ? 'error' : ''}`}>
                {newStock} units
                {newStock < 0 && ' (Insufficient stock!)'}
              </span>
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          {/* Movement Type Toggle */}
          <div className="form-group">
            <label>Adjustment Type</label>
            <div className="type-toggle">
              <button
                type="button"
                className={`type-btn ${adjustment.movementType === 'IN' ? 'active success' : ''}`}
                onClick={() => setAdjustment(prev => ({ ...prev, movementType: 'IN' }))}
              >
                <FiPlus /> Stock In
              </button>
              <button
                type="button"
                className={`type-btn ${adjustment.movementType === 'OUT' ? 'active danger' : ''}`}
                onClick={() => setAdjustment(prev => ({ ...prev, movementType: 'OUT' }))}
              >
                <FiMinus /> Stock Out
              </button>
            </div>
          </div>

          {/* Quantity Input */}
          <div className="form-group">
            <label htmlFor="quantity">
              Quantity <span className="required">*</span>
            </label>
            <input
              type="number"
              id="quantity"
              name="quantity"
              value={adjustment.quantity}
              onChange={handleChange}
              placeholder="Enter quantity"
              min="1"
              required
            />
          </div>

          {/* Quick Adjust Buttons */}
          <div className="quick-adjust">
            <span className="quick-label">Quick adjust:</span>
            <button type="button" onClick={() => handleQuickAdjust(adjustment.movementType, 5)}>+5</button>
            <button type="button" onClick={() => handleQuickAdjust(adjustment.movementType, 10)}>+10</button>
            <button type="button" onClick={() => handleQuickAdjust(adjustment.movementType, 50)}>+50</button>
            <button type="button" onClick={() => handleQuickAdjust(adjustment.movementType, 100)}>+100</button>
          </div>

          {/* Reason Input */}
          <div className="form-group">
            <label htmlFor="reason">
              Reason <span className="required">*</span>
            </label>
            <textarea
              id="reason"
              name="reason"
              value={adjustment.reason}
              onChange={handleChange}
              rows="3"
              placeholder="e.g., Received new shipment, Damaged items, Sales return..."
              required
            />
          </div>

          {/* Stock History Toggle */}
          <div className="history-toggle">
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => setShowHistory(!showHistory)}
            >
              <FiActivity /> {showHistory ? 'Hide' : 'Show'} Stock History
            </button>
          </div>

          {/* Stock History */}
          {showHistory && (
            <div className="stock-history">
              <h4>Recent Movements</h4>
              {stockHistory.length > 0 ? (
                <div className="history-list">
                  {stockHistory.slice(0, 5).map((movement) => (
                    <div key={movement.id} className="history-item">
                      <div className="history-header">
                        <span className={`badge badge-${movement.movement_type === 'IN' ? 'success' : 'warning'}`}>
                          {movement.movement_type === 'IN' ? '+' : '-'}{movement.quantity}
                        </span>
                        <span className="history-date">
                          {new Date(movement.created_at).toLocaleDateString()}
                        </span>
                      </div>
                      <div className="history-reason">{movement.reason || 'No reason provided'}</div>
                      <div className="history-user">By: {movement.user_name}</div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="no-history">No stock movements yet</p>
              )}
            </div>
          )}

          {/* Form Actions */}
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading || newStock < 0}
            >
              {loading ? 'Adjusting...' : 'Adjust Stock'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default StockModal;
