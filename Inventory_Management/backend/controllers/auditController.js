import { pool } from '../config/database.js';

// @desc    Get audit logs
// @route   GET /api/audit
// @access  Private/Admin
export const getAuditLogs = async (req, res, next) => {
  try {
    const { 
      page = 1, 
      limit = 20, 
      action_type, 
      table_name, 
      user_id,
      startDate,
      endDate
    } = req.query;

    const offset = (page - 1) * limit;

    let query = `
      SELECT a.*, u.name as user_name, u.email as user_email
      FROM audit_logs a
      LEFT JOIN users u ON a.user_id = u.id
      WHERE 1=1
    `;
    let countQuery = 'SELECT COUNT(*) as total FROM audit_logs WHERE 1=1';
    const params = [];

    if (action_type) {
      query += ' AND a.action_type = ?';
      countQuery += ' AND action_type = ?';
      params.push(action_type);
    }

    if (table_name) {
      query += ' AND a.table_name = ?';
      countQuery += ' AND table_name = ?';
      params.push(table_name);
    }

    if (user_id) {
      query += ' AND a.user_id = ?';
      countQuery += ' AND user_id = ?';
      params.push(user_id);
    }

    if (startDate) {
      query += ' AND a.created_at >= ?';
      countQuery += ' AND created_at >= ?';
      params.push(startDate);
    }

    if (endDate) {
      query += ' AND a.created_at <= ?';
      countQuery += ' AND created_at <= ?';
      params.push(endDate);
    }

    query += ' ORDER BY a.created_at DESC LIMIT ? OFFSET ?';

    const [logs] = await pool.query(query, [...params, parseInt(limit), offset]);
    const [countResult] = await pool.query(countQuery, params);

    res.status(200).json({
      success: true,
      data: logs,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: countResult[0].total,
        totalPages: Math.ceil(countResult[0].total / limit)
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get stock movements
// @route   GET /api/audit/stock-movements
// @access  Private
export const getStockMovements = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, product_id } = req.query;
    const offset = (page - 1) * limit;

    let query = `
      SELECT sm.*, p.name as product_name, p.sku, u.name as user_name
      FROM stock_movements sm
      LEFT JOIN products p ON sm.product_id = p.id
      LEFT JOIN users u ON sm.user_id = u.id
      WHERE 1=1
    `;
    let countQuery = 'SELECT COUNT(*) as total FROM stock_movements WHERE 1=1';
    const params = [];

    if (product_id) {
      query += ' AND sm.product_id = ?';
      countQuery += ' AND product_id = ?';
      params.push(product_id);
    }

    query += ' ORDER BY sm.created_at DESC LIMIT ? OFFSET ?';

    const [movements] = await pool.query(query, [...params, parseInt(limit), offset]);
    const [countResult] = await pool.query(countQuery, params);

    res.status(200).json({
      success: true,
      data: movements,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: countResult[0].total,
        totalPages: Math.ceil(countResult[0].total / limit)
      }
    });
  } catch (error) {
    next(error);
  }
};
