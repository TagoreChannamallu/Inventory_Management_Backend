import API from './api';

// Auth APIs
export const login = (credentials) => API.post('/auth/login', credentials);
export const logout = () => API.post('/auth/logout');
export const getCurrentUser = () => API.get('/auth/me');

// User APIs
export const getUsers = (params) => API.get('/users', { params });
export const getUser = (id) => API.get(`/users/${id}`);
export const createUser = (data) => API.post('/users', data);
export const updateUser = (id, data) => API.put(`/users/${id}`, data);
export const toggleUserStatus = (id) => API.put(`/users/${id}/toggle-status`);
export const getLoginHistory = (params) => API.get('/users/login-history', { params });

// Product APIs
export const getProducts = (params) => API.get('/products', { params });
export const getPublicProducts = () => API.get('/products/public');
export const getProduct = (id) => API.get(`/products/${id}`);
export const createProduct = (data) => API.post('/products', data, {
  headers: { 'Content-Type': 'multipart/form-data' }
});
export const updateProduct = (id, data) => API.put(`/products/${id}`, data, {
  headers: { 'Content-Type': 'multipart/form-data' }
});
export const deleteProduct = (id) => API.delete(`/products/${id}`);
export const bulkDeleteProducts = (productIds) => API.post('/products/bulk-delete', { productIds });
export const updateStock = (id, data) => API.put(`/products/${id}/stock`, data);
export const adjustStock = (id, data) => API.put(`/products/${id}/stock`, data);
export const getDashboardStats = () => API.get('/products/stats/dashboard');

// Category APIs
export const getCategories = (params) => API.get('/categories', { params });
export const getCategory = (id) => API.get(`/categories/${id}`);
export const createCategory = (data) => API.post('/categories', data);
export const updateCategory = (id, data) => API.put(`/categories/${id}`, data);
export const deleteCategory = (id) => API.delete(`/categories/${id}`);

// Audit APIs
export const getAuditLogs = (params) => API.get('/audit/logs', { params });
export const getStockMovements = (params) => API.get('/audit/stock-movements', { params });
