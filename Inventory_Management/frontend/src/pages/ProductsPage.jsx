import { useState, useEffect } from 'react';
import { getProducts, deleteProduct, getCategories } from '../services/apiService';
import { FiEdit, FiTrash2, FiPlus, FiSearch, FiFilter, FiDownload, FiX, FiTrendingUp, FiGrid, FiList } from 'react-icons/fi';
import toast from 'react-hot-toast';
import ProductModal from '../components/ProductModal';
import StockModal from '../components/StockModal';
import './ProductsPage.css';

const ProductsPage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isStockModalOpen, setIsStockModalOpen] = useState(false);
  const [categories, setCategories] = useState([]);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    category: '',
    stockStatus: '',
    minPrice: '',
    maxPrice: ''
  });
  const [selectedIds, setSelectedIds] = useState([]);
  const [viewMode, setViewMode] = useState('table');

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [page, search, filters]);

  const fetchCategories = async () => {
    try {
      const response = await getCategories();
      setCategories(response.data.data);
    } catch (error) {
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [page, search]);

  const fetchProducts = async () => {
    try {
      const params = { page, limit: 10, search };
      
      // Add filters
      if (filters.category) params.category = filters.category;
      if (filters.stockStatus) params.stockStatus = filters.stockStatus;
      if (filters.minPrice) params.minPrice = filters.minPrice;
      if (filters.maxPrice) params.maxPrice = filters.maxPrice;

      const response = await getProducts(params);
      setProducts(response.data.data);
      setPagination(response.data.pagination);
      setSelectedIds([]); // Clear selection when data changes
    } catch (error) {
      toast.error('Failed to fetch products');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;

    try {
      await deleteProduct(id);
      toast.success('Product deleted successfully');
      fetchProducts();
    } catch (error) {
      toast.error('Failed to delete product');
    }
  };

  const handleAddProduct = () => {
    setSelectedProduct(null);
    setIsModalOpen(true);
  };

  const handleEditProduct = (product) => {
    setSelectedProduct(product);
    setIsModalOpen(true);
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setSelectedProduct(null);
  };

  const handleModalSuccess = () => {
    fetchProducts();
  };

  const handleAdjustStock = (product) => {
    setSelectedProduct(product);
    setIsStockModalOpen(true);
  };

  const handleStockModalClose = () => {
    setIsStockModalOpen(false);
    setSelectedProduct(null);
  };

  const handleStockModalSuccess = () => {
    fetchProducts();
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
    setPage(1); // Reset to first page when filters change
  };

  const clearFilters = () => {
    setFilters({
      category: '',
      stockStatus: '',
      minPrice: '',
      maxPrice: ''
    });
    setPage(1);
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === products.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(products.map(p => p.id));
    }
  };

  const toggleSelect = (id) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) {
      toast.error('Please select products to delete');
      return;
    }

    if (!window.confirm(`Are you sure you want to delete ${selectedIds.length} product(s)?`)) return;

    try {
      // Delete each selected product
      await Promise.all(selectedIds.map(id => deleteProduct(id)));
      toast.success(`Successfully deleted ${selectedIds.length} product(s)`);
      setSelectedIds([]);
      fetchProducts();
    } catch (error) {
      toast.error('Failed to delete some products');
    }
  };

  const exportToCSV = () => {
    if (products.length === 0) {
      toast.error('No products to export');
      return;
    }

    let csv = 'Name,SKU,Category,Price,Stock,Status\n';
    products.forEach(product => {
      const status = product.stock_quantity === 0 ? 'Out of Stock' : 
                     product.stock_quantity < 10 ? 'Low Stock' : 'In Stock';
      csv += `"${product.name}","${product.sku}","${product.category_name || 'N/A'}",${product.price},${product.stock_quantity},"${status}"\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `products_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
    
    toast.success('Export successful');
  };

  if (loading) {
    return <div className="loading"><div className="spinner"></div></div>;
  }

  return (
    <div className="products-page">
      <div className="page-header">
        <h1>Products</h1>
        <div className="header-actions">
          <button className="btn btn-outline" onClick={() => setShowFilters(!showFilters)}>
            <FiFilter /> Filters
          </button>
          <button className="btn btn-outline" onClick={exportToCSV}>
            <FiDownload /> Export CSV
          </button>
          <button className="btn btn-primary" onClick={handleAddProduct}>
            <FiPlus /> Add Product
          </button>
        </div>
      </div>

      {/* Filters Panel */}
      {showFilters && (
        <div className="filters-panel">
          <div className="filters-header">
            <span><FiFilter /> Advanced Filters</span>
            <button className="btn-icon" onClick={() => setShowFilters(false)}>
              <FiX />
            </button>
          </div>
          <div className="filters-grid">
            <div className="filter-group">
              <label>Category</label>
              <select name="category" value={filters.category} onChange={handleFilterChange}>
                <option value="">All Categories</option>
                {categories.map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
            </div>

            <div className="filter-group">
              <label>Stock Status</label>
              <select name="stockStatus" value={filters.stockStatus} onChange={handleFilterChange}>
                <option value="">All Status</option>
                <option value="in_stock">In Stock</option>
                <option value="low_stock">Low Stock</option>
                <option value="out_of_stock">Out of Stock</option>
              </select>
            </div>

            <div className="filter-group">
              <label>Min Price ($)</label>
              <input
                type="number"
                name="minPrice"
                value={filters.minPrice}
                onChange={handleFilterChange}
                placeholder="0.00"
                step="0.01"
                min="0"
              />
            </div>

            <div className="filter-group">
              <label>Max Price ($)</label>
              <input
                type="number"
                name="maxPrice"
                value={filters.maxPrice}
                onChange={handleFilterChange}
                placeholder="999.99"
                step="0.01"
                min="0"
              />
            </div>

            <button className="btn btn-secondary" onClick={clearFilters}>
              Clear All
            </button>
          </div>
        </div>
      )}

      <div className="search-bar">
        <div className="search-input">
          <FiSearch />
          <input
            type="text"
            placeholder="Search products by name, SKU..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="view-controls">
          <div className="view-toggle">
            <button
              className={`view-btn ${viewMode === 'table' ? 'active' : ''}`}
              onClick={() => setViewMode('table')}
              title="Table View"
            >
              <FiList />
            </button>
            <button
              className={`view-btn ${viewMode === 'cards' ? 'active' : ''}`}
              onClick={() => setViewMode('cards')}
              title="Cards View"
            >
              <FiGrid />
            </button>
          </div>
          {selectedIds.length > 0 && (
            <button className="btn btn-danger" onClick={handleBulkDelete}>
              <FiTrash2 /> Delete Selected ({selectedIds.length})
            </button>
          )}
        </div>
      </div>

      <div className="table-container">
        {viewMode === 'table' ? (
          <table>
            <thead>
              <tr>
                <th style={{ width: '40px' }}>
                  <input
                    type="checkbox"
                    checked={selectedIds.length === products.length && products.length > 0}
                    onChange={toggleSelectAll}
                  />
                </th>
                <th>Image</th>
                <th>Name</th>
                <th>SKU</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.id} className={selectedIds.includes(product.id) ? 'selected' : ''}>
                  <td>
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(product.id)}
                      onChange={() => toggleSelect(product.id)}
                    />
                  </td>
                  <td>
                    {product.image_url ? (
                      <img 
                        src={product.image_url} 
                        alt={product.name}
                        style={{ width: '50px', height: '50px', objectFit: 'cover', borderRadius: '4px' }}
                      />
                    ) : (
                      <div style={{ width: '50px', height: '50px', background: '#f3f4f6', borderRadius: '4px' }}></div>
                    )}
                  </td>
                  <td>{product.name}</td>
                  <td>{product.sku}</td>
                  <td>{product.category_name || 'N/A'}</td>
                  <td>${product.price}</td>
                  <td>{product.stock_quantity}</td>
                  <td>
                    {product.stock_quantity === 0 ? (
                      <span className="badge badge-danger">Out of Stock</span>
                    ) : product.stock_quantity < 10 ? (
                      <span className="badge badge-warning">Low Stock</span>
                    ) : (
                      <span className="badge badge-success">In Stock</span>
                    )}
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button 
                        className="btn btn-sm btn-success"
                        onClick={() => handleAdjustStock(product)}
                        title="Adjust Stock"
                      >
                        <FiTrendingUp />
                      </button>
                      <button 
                        className="btn btn-sm btn-outline"
                        onClick={() => handleEditProduct(product)}
                      >
                        <FiEdit />
                      </button>
                      <button 
                        className="btn btn-sm btn-danger"
                        onClick={() => handleDelete(product.id)}
                      >
                        <FiTrash2 />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="cards-grid">
            {products.map((product) => (
              <div key={product.id} className={`product-card ${selectedIds.includes(product.id) ? 'selected' : ''}`}>
                <div className="card-checkbox">
                  <input
                    type="checkbox"
                    checked={selectedIds.includes(product.id)}
                    onChange={() => toggleSelect(product.id)}
                  />
                </div>
                <div className="card-image">
                  {product.image_url ? (
                    <img src={product.image_url} alt={product.name} />
                  ) : (
                    <div className="no-image">No Image</div>
                  )}
                </div>
                <div className="card-content">
                  <h3>{product.name}</h3>
                  <p className="sku">SKU: {product.sku}</p>
                  <div className="card-details">
                    <span className="category">{product.category_name || 'N/A'}</span>
                    <span className="price">${product.price}</span>
                  </div>
                  <div className="stock-info">
                    <span>Stock: {product.stock_quantity}</span>
                    {product.stock_quantity === 0 ? (
                      <span className="badge badge-danger">Out of Stock</span>
                    ) : product.stock_quantity < 10 ? (
                      <span className="badge badge-warning">Low Stock</span>
                    ) : (
                      <span className="badge badge-success">In Stock</span>
                    )}
                  </div>
                  <div className="card-actions">
                    <button 
                      className="btn btn-sm btn-success"
                      onClick={() => handleAdjustStock(product)}
                      title="Adjust Stock"
                    >
                      <FiTrendingUp /> Stock
                    </button>
                    <button 
                      className="btn btn-sm btn-outline"
                      onClick={() => handleEditProduct(product)}
                    >
                      <FiEdit /> Edit
                    </button>
                    <button 
                      className="btn btn-sm btn-danger"
                      onClick={() => handleDelete(product.id)}
                    >
                      <FiTrash2 />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {pagination.totalPages > 1 && (
        <div className="pagination">
          <button 
            onClick={() => setPage(page - 1)}
            disabled={page === 1}
            className="btn btn-sm"
          >
            Previous
          </button>
          <span>Page {page} of {pagination.totalPages}</span>
          <button 
            onClick={() => setPage(page + 1)}
            disabled={page === pagination.totalPages}
            className="btn btn-sm"
          >
            Next
          </button>
        </div>
      )}

      <ProductModal
        isOpen={isModalOpen}
        onClose={handleModalClose}
        product={selectedProduct}
        onSuccess={handleModalSuccess}
      />

      <StockModal
        isOpen={isStockModalOpen}
        onClose={handleStockModalClose}
        product={selectedProduct}
        onSuccess={handleStockModalSuccess}
      />
    </div>
  );
};

export default ProductsPage;
