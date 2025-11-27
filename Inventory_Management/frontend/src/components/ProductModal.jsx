import { useState, useEffect } from 'react';
import { getCategories, createProduct, updateProduct } from '../services/apiService';
import { FiX, FiUpload } from 'react-icons/fi';
import toast from 'react-hot-toast';
import './ProductModal.css';

const ProductModal = ({ isOpen, onClose, product, onSuccess }) => {
  const [formData, setFormData] = useState({
    name: '',
    sku: '',
    description: '',
    category_id: '',
    price: '',
    stock_quantity: '',
    reorder_level: '10'
  });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isOpen) {
      fetchCategories();
      if (product) {
        // Edit mode - populate form
        setFormData({
          name: product.name || '',
          sku: product.sku || '',
          description: product.description || '',
          category_id: product.category_id || '',
          price: product.price || '',
          stock_quantity: product.stock_quantity || '',
          reorder_level: product.reorder_level || '10'
        });
        setImagePreview(product.image_url || '');
      } else {
        // Add mode - reset form
        setFormData({
          name: '',
          sku: '',
          description: '',
          category_id: '',
          price: '',
          stock_quantity: '',
          reorder_level: '10'
        });
        setImagePreview('');
        setImageFile(null);
      }
      setErrors({});
    }
  }, [isOpen, product]);

  const fetchCategories = async () => {
    try {
      const response = await getCategories();
      setCategories(response.data.data);
    } catch (error) {
      toast.error('Failed to fetch categories');
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        toast.error('Please select an image file');
        return;
      }
      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast.error('Image size should be less than 5MB');
        return;
      }
      setImageFile(file);
      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.name.trim()) newErrors.name = 'Product name is required';
    if (!formData.sku.trim()) newErrors.sku = 'SKU is required';
    if (!formData.category_id) newErrors.category_id = 'Category is required';
    if (!formData.price || formData.price <= 0) newErrors.price = 'Valid price is required';
    if (!formData.stock_quantity || formData.stock_quantity < 0) newErrors.stock_quantity = 'Valid stock quantity is required';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      toast.error('Please fix the errors in the form');
      return;
    }

    setLoading(true);

    try {
      const submitData = new FormData();
      
      // Append all form fields
      Object.keys(formData).forEach(key => {
        submitData.append(key, formData[key]);
      });
      
      // Append image if selected
      if (imageFile) {
        submitData.append('image', imageFile);
      }

      if (product) {
        // Update existing product
        await updateProduct(product.id, submitData);
        toast.success('Product updated successfully');
      } else {
        // Create new product
        await createProduct(submitData);
        toast.success('Product created successfully');
      }
      
      onSuccess();
      onClose();
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to save product';
      toast.error(errorMessage);
      
      // Handle validation errors from backend
      if (error.response?.data?.errors) {
        const backendErrors = {};
        error.response.data.errors.forEach(err => {
          backendErrors[err.field] = err.message;
        });
        setErrors(backendErrors);
      }
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-container" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{product ? 'Edit Product' : 'Add New Product'}</h2>
          <button className="modal-close" onClick={onClose}>
            <FiX />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-grid">
            {/* Product Name */}
            <div className="form-group">
              <label htmlFor="name">Product Name <span className="required">*</span></label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className={errors.name ? 'error' : ''}
                placeholder="Enter product name"
              />
              {errors.name && <span className="error-message">{errors.name}</span>}
            </div>

            {/* SKU */}
            <div className="form-group">
              <label htmlFor="sku">SKU <span className="required">*</span></label>
              <input
                type="text"
                id="sku"
                name="sku"
                value={formData.sku}
                onChange={handleChange}
                className={errors.sku ? 'error' : ''}
                placeholder="e.g., ELEC-001"
                disabled={!!product} // SKU cannot be changed when editing
              />
              {errors.sku && <span className="error-message">{errors.sku}</span>}
            </div>

            {/* Category */}
            <div className="form-group">
              <label htmlFor="category_id">Category <span className="required">*</span></label>
              <select
                id="category_id"
                name="category_id"
                value={formData.category_id}
                onChange={handleChange}
                className={errors.category_id ? 'error' : ''}
              >
                <option value="">Select category</option>
                {categories.map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
              {errors.category_id && <span className="error-message">{errors.category_id}</span>}
            </div>

            {/* Price */}
            <div className="form-group">
              <label htmlFor="price">Price ($) <span className="required">*</span></label>
              <input
                type="number"
                id="price"
                name="price"
                value={formData.price}
                onChange={handleChange}
                className={errors.price ? 'error' : ''}
                placeholder="0.00"
                step="0.01"
                min="0"
              />
              {errors.price && <span className="error-message">{errors.price}</span>}
            </div>

            {/* Stock Quantity */}
            <div className="form-group">
              <label htmlFor="stock_quantity">Stock Quantity <span className="required">*</span></label>
              <input
                type="number"
                id="stock_quantity"
                name="stock_quantity"
                value={formData.stock_quantity}
                onChange={handleChange}
                className={errors.stock_quantity ? 'error' : ''}
                placeholder="0"
                min="0"
              />
              {errors.stock_quantity && <span className="error-message">{errors.stock_quantity}</span>}
            </div>

            {/* Reorder Level */}
            <div className="form-group">
              <label htmlFor="reorder_level">Reorder Level</label>
              <input
                type="number"
                id="reorder_level"
                name="reorder_level"
                value={formData.reorder_level}
                onChange={handleChange}
                placeholder="10"
                min="0"
              />
            </div>
          </div>

          {/* Description - Full Width */}
          <div className="form-group">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows="3"
              placeholder="Enter product description"
            />
          </div>

          {/* Image Upload */}
          <div className="form-group">
            <label htmlFor="image">Product Image</label>
            <div className="image-upload-container">
              <input
                type="file"
                id="image"
                accept="image/*"
                onChange={handleImageChange}
                style={{ display: 'none' }}
              />
              <label htmlFor="image" className="image-upload-label">
                <FiUpload />
                <span>{imageFile ? imageFile.name : 'Choose image or drag here'}</span>
              </label>
              {imagePreview && (
                <div className="image-preview">
                  <img src={imagePreview} alt="Preview" />
                </div>
              )}
            </div>
            <small className="form-hint">Max size: 5MB. Supported formats: JPG, PNG, GIF</small>
          </div>

          {/* Form Actions */}
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Saving...' : (product ? 'Update Product' : 'Create Product')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProductModal;
