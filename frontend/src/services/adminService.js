import api from './api';

export const getAdminDashboard = async () => {
  const response = await api.get('/admin/dashboard');
  return response.data;
};

export const getAdminCategories = async () => {
  const response = await api.get('/admin/categories');
  return response.data;
};

export const getAdminCustomers = async () => {
  const response = await api.get('/admin/customers');
  return response.data;
};

export const getAnalyticsOverview = async () => {
  const response = await api.get('/admin/analytics/overview');
  return response.data;
};

export const getRevenueTrend = async (period = '7days') => {
  const response = await api.get('/admin/analytics/revenue', { params: { period } });
  return response.data;
};

export const getLowStockProducts = async () => {
  const response = await api.get('/admin/analytics/low-stock');
  return response.data;
};

export const getRecentOrders = async () => {
  const response = await api.get('/admin/analytics/recent-orders');
  return response.data;
};

export const getBestSellers = async (limit = 5) => {
  const response = await api.get('/admin/analytics/best-sellers', { params: { limit } });
  return response.data;
};

export const getCategorySales = async () => {
  const response = await api.get('/admin/analytics/category-sales');
  return response.data;
};

export const getOrdersSummary = async () => {
  const response = await api.get('/admin/analytics/orders-summary');
  return response.data;
};

export const getAdminOrders = async (page = 0, size = 20) => {
  const response = await api.get('/admin/orders', { params: { page, size } });
  return response.data;
};

export const updateAdminOrderStatus = async (orderId, orderStatus) => {
  const response = await api.put(`/admin/orders/${orderId}/status`, { orderStatus });
  return response.data;
};
