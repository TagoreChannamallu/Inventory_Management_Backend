import { pool } from '../config/database.js';
import bcrypt from 'bcryptjs';
import { logActivity } from '../utils/auditLogger.js';

// @desc    Get all users
// @route   GET /api/users
// @access  Private/Admin
export const getUsers = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, role, is_active } = req.query;
    const offset = (page - 1) * limit;

    let query = 'SELECT id, name, email, role, is_active, created_at, updated_at FROM users WHERE 1=1';
    let countQuery = 'SELECT COUNT(*) as total FROM users WHERE 1=1';
    const params = [];

    if (role) {
      query += ' AND role = ?';
      countQuery += ' AND role = ?';
      params.push(role);
    }

    if (is_active !== undefined) {
      query += ' AND is_active = ?';
      countQuery += ' AND is_active = ?';
      params.push(is_active === 'true' || is_active === true ? 1 : 0);
    }

    query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    
    const [users] = await pool.query(query, [...params, parseInt(limit), offset]);
    const [countResult] = await pool.query(countQuery, params);

    res.status(200).json({
      success: true,
      data: users,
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

// @desc    Get single user
// @route   GET /api/users/:id
// @access  Private/Admin
export const getUser = async (req, res, next) => {
  try {
    const [users] = await pool.query(
      'SELECT id, name, email, role, is_active, created_at, updated_at FROM users WHERE id = ?',
      [req.params.id]
    );

    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.status(200).json({
      success: true,
      data: users[0]
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create user
// @route   POST /api/users
// @access  Private/Admin
export const createUser = async (req, res, next) => {
  try {
    const { name, email, password, role = 'manager' } = req.body;

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const [result] = await pool.query(
      'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
      [name, email, hashedPassword, role]
    );

    await logActivity(
      req.user.id,
      'CREATE',
      'users',
      result.insertId,
      null,
      { name, email, role },
      'New user created',
      req.ip
    );

    const [newUser] = await pool.query(
      'SELECT id, name, email, role, is_active, created_at FROM users WHERE id = ?',
      [result.insertId]
    );

    res.status(201).json({
      success: true,
      message: 'User created successfully',
      data: newUser[0]
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update user
// @route   PUT /api/users/:id
// @access  Private/Admin
export const updateUser = async (req, res, next) => {
  try {
    const { name, email, role, is_active } = req.body;

    // Get old user data
    const [oldUsers] = await pool.query('SELECT * FROM users WHERE id = ?', [req.params.id]);
    
    if (oldUsers.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    let updateQuery = 'UPDATE users SET ';
    const params = [];
    const updates = [];

    if (name) {
      updates.push('name = ?');
      params.push(name);
    }
    if (email) {
      updates.push('email = ?');
      params.push(email);
    }
    if (role) {
      updates.push('role = ?');
      params.push(role);
    }
    if (is_active !== undefined) {
      updates.push('is_active = ?');
      params.push(is_active);
    }

    if (updates.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No fields to update'
      });
    }

    updateQuery += updates.join(', ') + ' WHERE id = ?';
    params.push(req.params.id);

    await pool.query(updateQuery, params);

    await logActivity(
      req.user.id,
      'UPDATE',
      'users',
      req.params.id,
      oldUsers[0],
      { name, email, role, is_active },
      'User updated',
      req.ip
    );

    const [updatedUser] = await pool.query(
      'SELECT id, name, email, role, is_active, created_at, updated_at FROM users WHERE id = ?',
      [req.params.id]
    );

    res.status(200).json({
      success: true,
      message: 'User updated successfully',
      data: updatedUser[0]
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get login history
// @route   GET /api/users/login-history
// @access  Private/Admin
export const getLoginHistory = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, userId } = req.query;
    const offset = (page - 1) * limit;

    let query = `
      SELECT lh.*, u.name, u.email, u.role 
      FROM login_history lh
      LEFT JOIN users u ON lh.user_id = u.id
      WHERE 1=1
    `;
    let countQuery = 'SELECT COUNT(*) as total FROM login_history WHERE 1=1';
    const params = [];

    if (userId) {
      query += ' AND lh.user_id = ?';
      countQuery += ' AND user_id = ?';
      params.push(userId);
    }

    query += ' ORDER BY lh.login_time DESC LIMIT ? OFFSET ?';

    const [history] = await pool.query(query, [...params, parseInt(limit), offset]);
    const [countResult] = await pool.query(countQuery, params);

    res.status(200).json({
      success: true,
      data: history,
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
