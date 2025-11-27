import { pool } from '../config/database.js';
import { logActivity } from '../utils/auditLogger.js';

// @desc    Get all categories
// @route   GET /api/categories
// @access  Private
export const getCategories = async (req, res, next) => {
  try {
    const { includeDeleted = false } = req.query;

    let query = 'SELECT * FROM categories';
    
    if (!includeDeleted) {
      query += ' WHERE is_deleted = false';
    }
    
    query += ' ORDER BY name ASC';

    const [categories] = await pool.query(query);

    res.status(200).json({
      success: true,
      data: categories
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single category
// @route   GET /api/categories/:id
// @access  Private
export const getCategory = async (req, res, next) => {
  try {
    const [categories] = await pool.query(
      'SELECT * FROM categories WHERE id = ? AND is_deleted = false',
      [req.params.id]
    );

    if (categories.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Category not found'
      });
    }

    // Get product count for this category
    const [countResult] = await pool.query(
      'SELECT COUNT(*) as product_count FROM products WHERE category_id = ? AND is_deleted = false',
      [req.params.id]
    );

    res.status(200).json({
      success: true,
      data: {
        ...categories[0],
        product_count: countResult[0].product_count
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create category
// @route   POST /api/categories
// @access  Private/Admin
export const createCategory = async (req, res, next) => {
  try {
    const { name, description } = req.body;

    const [result] = await pool.query(
      'INSERT INTO categories (name, description) VALUES (?, ?)',
      [name, description]
    );

    await logActivity(
      req.user.id,
      'CREATE',
      'categories',
      result.insertId,
      null,
      { name, description },
      'Category created',
      req.ip
    );

    const [newCategory] = await pool.query('SELECT * FROM categories WHERE id = ?', [result.insertId]);

    res.status(201).json({
      success: true,
      message: 'Category created successfully',
      data: newCategory[0]
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update category
// @route   PUT /api/categories/:id
// @access  Private/Admin
export const updateCategory = async (req, res, next) => {
  try {
    const { name, description } = req.body;

    const [oldCategories] = await pool.query('SELECT * FROM categories WHERE id = ? AND is_deleted = false', [req.params.id]);
    
    if (oldCategories.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Category not found'
      });
    }

    let updateQuery = 'UPDATE categories SET ';
    const params = [];
    const updates = [];

    if (name) {
      updates.push('name = ?');
      params.push(name);
    }
    if (description !== undefined) {
      updates.push('description = ?');
      params.push(description);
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
      'categories',
      req.params.id,
      oldCategories[0],
      { name, description },
      'Category updated',
      req.ip
    );

    const [updatedCategory] = await pool.query('SELECT * FROM categories WHERE id = ?', [req.params.id]);

    res.status(200).json({
      success: true,
      message: 'Category updated successfully',
      data: updatedCategory[0]
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete category (soft delete)
// @route   DELETE /api/categories/:id
// @access  Private/Admin
export const deleteCategory = async (req, res, next) => {
  try {
    const [categories] = await pool.query('SELECT * FROM categories WHERE id = ? AND is_deleted = false', [req.params.id]);
    
    if (categories.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Category not found'
      });
    }

    // Check if category has products
    const [products] = await pool.query(
      'SELECT COUNT(*) as count FROM products WHERE category_id = ? AND is_deleted = false',
      [req.params.id]
    );

    if (products[0].count > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete category. ${products[0].count} products are using this category.`
      });
    }

    await pool.query('UPDATE categories SET is_deleted = true WHERE id = ?', [req.params.id]);

    await logActivity(
      req.user.id,
      'DELETE',
      'categories',
      req.params.id,
      categories[0],
      null,
      'Category soft deleted',
      req.ip
    );

    res.status(200).json({
      success: true,
      message: 'Category deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};
