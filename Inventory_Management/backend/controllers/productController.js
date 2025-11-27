import { pool } from '../config/database.js';
import { logActivity } from '../utils/auditLogger.js';

// @desc    Get all products (with filters and search)
// @route   GET /api/products
// @access  Private
export const getProducts = async (req, res, next) => {
  try {
    const { 
      page = 1, 
      limit = 10, 
      search = '', 
      category, 
      stockStatus,
      minPrice,
      maxPrice,
      sortBy = 'created_at',
      sortOrder = 'DESC'
    } = req.query;

    const offset = (page - 1) * limit;

    let query = `
      SELECT p.*, c.name as category_name, 
             u1.name as created_by_name, u2.name as updated_by_name
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      LEFT JOIN users u1 ON p.created_by = u1.id
      LEFT JOIN users u2 ON p.updated_by = u2.id
      WHERE p.is_deleted = false
    `;
    
    let countQuery = 'SELECT COUNT(*) as total FROM products p WHERE p.is_deleted = false';
    const params = [];

    // Search
    if (search) {
      query += ' AND (p.name LIKE ? OR p.sku LIKE ? OR p.description LIKE ?)';
      countQuery += ' AND (name LIKE ? OR sku LIKE ? OR description LIKE ?)';
      const searchPattern = `%${search}%`;
      params.push(searchPattern, searchPattern, searchPattern);
    }

    // Category filter
    if (category) {
      query += ' AND p.category_id = ?';
      countQuery += ' AND category_id = ?';
      params.push(category);
    }

    // Stock status filter
    if (stockStatus === 'out') {
      query += ' AND p.stock_quantity = 0';
      countQuery += ' AND stock_quantity = 0';
    } else if (stockStatus === 'low') {
      query += ' AND p.stock_quantity > 0 AND p.stock_quantity < 10';
      countQuery += ' AND stock_quantity > 0 AND stock_quantity < 10';
    } else if (stockStatus === 'in') {
      query += ' AND p.stock_quantity >= 10';
      countQuery += ' AND stock_quantity >= 10';
    }

    // Price range filter
    if (minPrice) {
      query += ' AND p.price >= ?';
      countQuery += ' AND price >= ?';
      params.push(parseFloat(minPrice));
    }
    if (maxPrice) {
      query += ' AND p.price <= ?';
      countQuery += ' AND price <= ?';
      params.push(parseFloat(maxPrice));
    }

    // Sorting
    const allowedSortFields = ['name', 'price', 'stock_quantity', 'created_at', 'updated_at'];
    const sortField = allowedSortFields.includes(sortBy) ? sortBy : 'created_at';
    const sortDirection = sortOrder.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';
    query += ` ORDER BY p.${sortField} ${sortDirection}`;

    query += ' LIMIT ? OFFSET ?';

    const [products] = await pool.query(query, [...params, parseInt(limit), offset]);
    const [countResult] = await pool.query(countQuery, params);

    res.status(200).json({
      success: true,
      data: products,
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

// @desc    Get public products (for landing page)
// @route   GET /api/products/public
// @access  Public
export const getPublicProducts = async (req, res, next) => {
  try {
    const [products] = await pool.query(`
      SELECT p.id, p.name, p.price, p.image_url, c.name as category_name
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE p.is_deleted = false AND p.stock_quantity > 0
      ORDER BY p.created_at DESC
      LIMIT 8
    `);

    res.status(200).json({
      success: true,
      data: products
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single product
// @route   GET /api/products/:id
// @access  Private
export const getProduct = async (req, res, next) => {
  try {
    const [products] = await pool.query(`
      SELECT p.*, c.name as category_name,
             u1.name as created_by_name, u2.name as updated_by_name
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      LEFT JOIN users u1 ON p.created_by = u1.id
      LEFT JOIN users u2 ON p.updated_by = u2.id
      WHERE p.id = ? AND p.is_deleted = false
    `, [req.params.id]);

    if (products.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    res.status(200).json({
      success: true,
      data: products[0]
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create product
// @route   POST /api/products
// @access  Private
export const createProduct = async (req, res, next) => {
  try {
    const { name, sku, description, category_id, price, stock_quantity = 0 } = req.body;
    const image_url = req.file ? `/uploads/${req.file.filename}` : null;

    const [result] = await pool.query(
      `INSERT INTO products (name, sku, description, category_id, price, stock_quantity, image_url, created_by, updated_by) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [name, sku, description, category_id, price, stock_quantity, image_url, req.user.id, req.user.id]
    );

    await logActivity(
      req.user.id,
      'CREATE',
      'products',
      result.insertId,
      null,
      { name, sku, price, stock_quantity },
      'Product created',
      req.ip
    );

    const [newProduct] = await pool.query('SELECT * FROM products WHERE id = ?', [result.insertId]);

    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      data: newProduct[0]
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update product
// @route   PUT /api/products/:id
// @access  Private
export const updateProduct = async (req, res, next) => {
  try {
    const { name, sku, description, category_id, price, stock_quantity } = req.body;

    // Get old product data
    const [oldProducts] = await pool.query('SELECT * FROM products WHERE id = ? AND is_deleted = false', [req.params.id]);
    
    if (oldProducts.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    let updateQuery = 'UPDATE products SET updated_by = ?';
    const params = [req.user.id];

    if (name) {
      updateQuery += ', name = ?';
      params.push(name);
    }
    if (sku) {
      updateQuery += ', sku = ?';
      params.push(sku);
    }
    if (description !== undefined) {
      updateQuery += ', description = ?';
      params.push(description);
    }
    if (category_id) {
      updateQuery += ', category_id = ?';
      params.push(category_id);
    }
    if (price) {
      updateQuery += ', price = ?';
      params.push(price);
    }
    if (stock_quantity !== undefined) {
      updateQuery += ', stock_quantity = ?';
      params.push(stock_quantity);
    }
    if (req.file) {
      updateQuery += ', image_url = ?';
      params.push(`/uploads/${req.file.filename}`);
    }

    updateQuery += ' WHERE id = ?';
    params.push(req.params.id);

    await pool.query(updateQuery, params);

    await logActivity(
      req.user.id,
      'UPDATE',
      'products',
      req.params.id,
      oldProducts[0],
      req.body,
      'Product updated',
      req.ip
    );

    const [updatedProduct] = await pool.query('SELECT * FROM products WHERE id = ?', [req.params.id]);

    res.status(200).json({
      success: true,
      message: 'Product updated successfully',
      data: updatedProduct[0]
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete product (soft delete)
// @route   DELETE /api/products/:id
// @access  Private
export const deleteProduct = async (req, res, next) => {
  try {
    const [products] = await pool.query('SELECT * FROM products WHERE id = ? AND is_deleted = false', [req.params.id]);
    
    if (products.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    await pool.query('UPDATE products SET is_deleted = true, updated_by = ? WHERE id = ?', [req.user.id, req.params.id]);

    await logActivity(
      req.user.id,
      'DELETE',
      'products',
      req.params.id,
      products[0],
      null,
      'Product soft deleted',
      req.ip
    );

    res.status(200).json({
      success: true,
      message: 'Product deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Bulk delete products
// @route   POST /api/products/bulk-delete
// @access  Private
export const bulkDeleteProducts = async (req, res, next) => {
  try {
    const { productIds } = req.body;

    if (!productIds || !Array.isArray(productIds) || productIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide product IDs to delete'
      });
    }

    const placeholders = productIds.map(() => '?').join(',');
    await pool.query(
      `UPDATE products SET is_deleted = true, updated_by = ? WHERE id IN (${placeholders})`,
      [req.user.id, ...productIds]
    );

    await logActivity(
      req.user.id,
      'DELETE',
      'products',
      null,
      null,
      { productIds },
      `Bulk deleted ${productIds.length} products`,
      req.ip
    );

    res.status(200).json({
      success: true,
      message: `${productIds.length} products deleted successfully`
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update stock
// @route   PUT /api/products/:id/stock
// @access  Private
export const updateStock = async (req, res, next) => {
  try {
    const { quantity, movement_type, reason } = req.body;

    const [products] = await pool.query('SELECT * FROM products WHERE id = ? AND is_deleted = false', [req.params.id]);
    
    if (products.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    const product = products[0];
    const previousStock = product.stock_quantity;
    let newStock;

    if (movement_type === 'INCREMENT') {
      newStock = previousStock + parseInt(quantity);
    } else if (movement_type === 'DECREMENT') {
      newStock = Math.max(0, previousStock - parseInt(quantity));
    } else {
      return res.status(400).json({
        success: false,
        message: 'Invalid movement type. Use INCREMENT or DECREMENT'
      });
    }

    await pool.query('UPDATE products SET stock_quantity = ?, updated_by = ? WHERE id = ?', [newStock, req.user.id, req.params.id]);

    // Log stock movement
    await pool.query(
      `INSERT INTO stock_movements (product_id, user_id, movement_type, quantity, reason, previous_stock, new_stock) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [req.params.id, req.user.id, movement_type, quantity, reason, previousStock, newStock]
    );

    await logActivity(
      req.user.id,
      'STOCK_CHANGE',
      'products',
      req.params.id,
      { stock_quantity: previousStock },
      { stock_quantity: newStock },
      `Stock ${movement_type.toLowerCase()}: ${quantity} (${reason})`,
      req.ip
    );

    res.status(200).json({
      success: true,
      message: 'Stock updated successfully',
      data: {
        previous_stock: previousStock,
        new_stock: newStock,
        quantity_changed: quantity
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get dashboard stats
// @route   GET /api/products/stats/dashboard
// @access  Private
export const getDashboardStats = async (req, res, next) => {
  try {
    const [stats] = await pool.query(`
      SELECT 
        COUNT(*) as total_products,
        SUM(CASE WHEN stock_quantity < 10 AND stock_quantity > 0 THEN 1 ELSE 0 END) as low_stock,
        SUM(CASE WHEN stock_quantity = 0 THEN 1 ELSE 0 END) as out_of_stock,
        COUNT(DISTINCT category_id) as total_categories,
        SUM(price * stock_quantity) as total_inventory_value
      FROM products
      WHERE is_deleted = false
    `);

    res.status(200).json({
      success: true,
      data: stats[0]
    });
  } catch (error) {
    next(error);
  }
};
