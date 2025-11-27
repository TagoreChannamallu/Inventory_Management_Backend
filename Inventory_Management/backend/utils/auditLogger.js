import { pool } from '../config/database.js';

export const logActivity = async (userId, actionType, tableName, recordId, oldValues, newValues, description, ipAddress) => {
  try {
    await pool.query(
      `INSERT INTO audit_logs (user_id, action_type, table_name, record_id, old_values, new_values, description, ip_address) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        userId,
        actionType,
        tableName,
        recordId,
        oldValues ? JSON.stringify(oldValues) : null,
        newValues ? JSON.stringify(newValues) : null,
        description,
        ipAddress
      ]
    );
  } catch (error) {
    console.error('Error logging activity:', error);
  }
};

export const logLogin = async (userId, ipAddress, userAgent, status = 'success') => {
  try {
    await pool.query(
      'INSERT INTO login_history (user_id, ip_address, user_agent, status) VALUES (?, ?, ?, ?)',
      [userId, ipAddress, userAgent, status]
    );
  } catch (error) {
    console.error('Error logging login:', error);
  }
};

export const logLogout = async (userId, ipAddress) => {
  try {
    await pool.query(
      `UPDATE login_history 
       SET logout_time = CURRENT_TIMESTAMP 
       WHERE user_id = ? AND logout_time IS NULL 
       ORDER BY login_time DESC LIMIT 1`,
      [userId]
    );
    
    await logActivity(userId, 'LOGOUT', 'users', userId, null, null, 'User logged out', ipAddress);
  } catch (error) {
    console.error('Error logging logout:', error);
  }
};
