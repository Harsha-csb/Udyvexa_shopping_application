import api from './api';

// Frontend route keys are translated to the matching PostgreSQL table API.
const CATEGORY_ENDPOINTS = {
  shoes: 'shoes',
  clothes: 'clothes',
  glasses: 'glasses',
  skincare: 'skincare',
  watches: 'watches',
  accessories: 'accessories',
  beauty: 'beauty_products',
  electronics: 'electronics',
  bags: 'bags',
  sports: 'sports_fitness',
};

export const getProductCategoryEndpoint = (category) => {
  const endpoint = CATEGORY_ENDPOINTS[category];
  if (!endpoint) throw new Error(`Unsupported product category: ${category}`);
  return endpoint;
};

export const getProducts = async (category) => {
  const endpoint = getProductCategoryEndpoint(category);
  const response = await api.get(`/products/${endpoint}`);
  return response.data;
};

export const getProduct = async (category, id) => {
  const endpoint = getProductCategoryEndpoint(category);
  const response = await api.get(`/products/${endpoint}/${id}`);
  return response.data;
};

export const createProduct = async (category, product) => {
  const endpoint = getProductCategoryEndpoint(category);
  const response = await api.post(`/products/${endpoint}`, product);
  return response.data;
};

export const updateProduct = async (category, id, product) => {
  const endpoint = getProductCategoryEndpoint(category);
  const response = await api.put(`/products/${endpoint}/${id}`, product);
  return response.data;
};

export const deleteProduct = async (category, id) => {
  const endpoint = getProductCategoryEndpoint(category);
  await api.delete(`/products/${endpoint}/${id}`);
};

export const toStoreProduct = (category, item) => ({
  id: `db:${category}:${item.id}`,
  backendId: item.id,
  name: item.name,
  brand: 'UDYVEXA',
  category,
  price: Number(item.price),
  originalPrice: item.originalPrice == null ? null : Number(item.originalPrice),
  rating: 0,
  sold: 0,
  isNew: Boolean(item.isNew),
  description: item.description || '',
  image: item.imageUrl || '',
  stock: item.stock ?? 0,
});

export default {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  toStoreProduct,
};
