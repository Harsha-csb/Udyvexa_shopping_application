import api from './api';

export const FREE_DELIVERY_THRESHOLD = 999;
export const DELIVERY_FEE = 99;
const PENDING_ORDER_KEY = 'udyvexa.pending-order-key';

export const PAYMENT_METHODS = [
  {
    id: 'cod',
    label: 'Cash on Delivery',
    description: 'Payment remains pending until it is collected and verified.',
  },
  {
    id: 'upi',
    label: 'UPI',
    description: 'No payment is processed; status stays pending until confirmation is integrated.',
  },
  {
    id: 'card',
    label: 'Credit / Debit Card',
    description: 'No card details are collected and no transaction is processed.',
  },
];

export const getPaymentMethodLabel = (id) =>
  PAYMENT_METHODS.find((method) => method.id === id)?.label ?? id;

export const buildOrderItem = (cartItem) => ({
  id: cartItem.id,
  productId: cartItem.product.backendId,
  category: cartItem.product.category,
  name: cartItem.product.name,
  brand: cartItem.product.brand,
  image: cartItem.product.image,
  size: cartItem.size ?? null,
  price: cartItem.product.price,
  originalPrice: cartItem.product.originalPrice ?? cartItem.product.price,
  quantity: cartItem.quantity,
});

export const calculateTotalsFromItems = (items) => {
  const subtotal = items.reduce((total, item) => total + item.price * item.quantity, 0);
  const mrpTotal = items.reduce(
    (total, item) => total + (item.originalPrice ?? item.price) * item.quantity,
    0
  );
  const discount = Math.max(0, mrpTotal - subtotal);
  const delivery = subtotal > 0 && subtotal < FREE_DELIVERY_THRESHOLD ? DELIVERY_FEE : 0;

  return { subtotal, discount, delivery, total: subtotal + delivery };
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const validateCheckout = (form) => {
  const errors = {};

  if (!form.fullName.trim()) errors.fullName = 'Please enter your full name.';
  if (!form.email.trim()) errors.email = 'Please enter your email address.';
  else if (!EMAIL_PATTERN.test(form.email.trim())) errors.email = 'Enter a valid email address.';
  if (!form.mobile.trim()) errors.mobile = 'Please enter your mobile number.';
  else if (!/^\d{10}$/.test(form.mobile.replace(/\D/g, '')))
    errors.mobile = 'Enter a 10-digit mobile number.';
  if (!form.address.trim()) errors.address = 'Please enter your delivery address.';
  if (!form.city.trim()) errors.city = 'Please enter your city.';
  if (!form.state.trim()) errors.state = 'Please enter your state.';
  if (!form.pincode.trim()) errors.pincode = 'Please enter your PIN code.';
  else if (!/^\d{6}$/.test(form.pincode.trim())) errors.pincode = 'Enter a 6-digit PIN code.';

  return errors;
};

export const createIdempotencyKey = () => {
  const existingKey = window.localStorage.getItem(PENDING_ORDER_KEY);
  if (existingKey) return existingKey;

  const newKey = globalThis.crypto?.randomUUID?.()
    ?? `udy-${Date.now()}-${Math.random().toString(36).slice(2)}`;
  window.localStorage.setItem(PENDING_ORDER_KEY, newKey);
  return newKey;
};

export const clearIdempotencyKey = (key) => {
  if (window.localStorage.getItem(PENDING_ORDER_KEY) === key) {
    window.localStorage.removeItem(PENDING_ORDER_KEY);
  }
};

export const createOrder = async ({ items, paymentMethod, shippingAddress }, idempotencyKey) => {
  const requestItems = items.map((item) => {
    const productId = Number(item.productId);
    if (!Number.isInteger(productId) || productId <= 0 || !item.category) {
      throw new Error('One or more cart products are not available in the live catalog. Remove them and refresh the store.');
    }

    return { productId, category: item.category, quantity: item.quantity };
  });

  const response = await api.post('/orders', {
    items: requestItems,
    paymentMethod,
    shippingAddress,
  }, {
    headers: { 'Idempotency-Key': idempotencyKey },
  });
  return response.data;
};

export const getMyOrders = async (page = 0, size = 20) => {
  const response = await api.get('/orders/my-orders', { params: { page, size } });
  return response.data;
};

export const getMyOrder = async (orderId) => {
  const response = await api.get(`/orders/${orderId}`);
  return response.data;
};

export const cancelMyOrder = async (orderId) => {
  const response = await api.put(`/orders/${orderId}/cancel`);
  return response.data;
};

export const toOrderDisplay = (order) => {
  const items = (order.items ?? []).map((item) => ({
    id: item.productId,
    name: item.productName,
    image: item.productImage || '/favicon.svg',
    price: Number(item.unitPrice),
    quantity: Number(item.quantity),
    size: null,
  }));
  const subtotal = items.reduce((total, item) => total + item.price * item.quantity, 0);

  return {
    ...order,
    id: order.orderNumber,
    placedAt: order.createdAt,
    status: order.orderStatus,
    items,
    totals: {
      subtotal,
      discount: 0,
      delivery: Number(order.shippingFee),
      total: Number(order.totalAmount),
    },
  };
};
