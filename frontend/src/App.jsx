import { Navigate, Route, Routes } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import ProtectedRoute from './components/ProtectedRoute';
import Accessories from './pages/Accessories';
import AdminDashboard from './pages/AdminDashboard';
import AdminCategories from './pages/AdminCategories';
import AdminCustomers from './pages/AdminCustomers';
import AdminLogin from './pages/AdminLogin';
import AdminPlaceholder from './pages/AdminPlaceholder';
import AdminProducts from './pages/AdminProducts';
import AdminOrders from './pages/AdminOrders';
import Bags from './pages/Bags';
import Beauty from './pages/Beauty';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Clothes from './pages/Clothes';
import Dashboard from './pages/Dashboard';
import Electronics from './pages/Electronics';
import Glasses from './pages/Glasses';
import Login from './pages/Login';
import OrderConfirmation from './pages/OrderConfirmation';
import OrderDetails from './pages/OrderDetails';
import Orders from './pages/Orders';
import ProductDetails from './pages/ProductDetails';
import Products from './pages/Products';
import Register from './pages/Register';
import Shoes from './pages/Shoes';
import Skincare from './pages/Skincare';
import Sports from './pages/Sports';
import Watches from './pages/Watches';
import Wishlist from './pages/Wishlist';
import AdminRoute from './components/AdminRoute';
import AdminLayout from './layouts/AdminLayout';

function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        {/* Public storefront routes */}
        <Route path="/" element={<Dashboard />} />
        <Route path="/products" element={<Products />} />
        <Route path="/shoes" element={<Shoes />} />
        <Route path="/clothes" element={<Clothes />} />
        <Route path="/glasses" element={<Glasses />} />
        <Route path="/skincare" element={<Skincare />} />
        <Route path="/watches" element={<Watches />} />
        <Route path="/accessories" element={<Accessories />} />
        <Route path="/beauty" element={<Beauty />} />
        <Route path="/electronics" element={<Electronics />} />
        <Route path="/bags" element={<Bags />} />
        <Route path="/sports" element={<Sports />} />
        <Route path="/product/:id" element={<ProductDetails />} />
        <Route path="/wishlist" element={<Wishlist />} />
        <Route path="/cart" element={<Cart />} />

        {/* Routes that require a signed-in demo user */}
        <Route element={<ProtectedRoute requiredRole="CUSTOMER" />}>
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/order-confirmation/:id" element={<OrderConfirmation />} />
          <Route path="/orders" element={<Orders />} />
          <Route path="/orders/:id" element={<OrderDetails />} />
        </Route>
      </Route>

      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route path="/admin" element={<AdminRoute />}>
        <Route element={<AdminLayout />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="products" element={<AdminProducts />} />
          <Route path="categories" element={<AdminCategories />} />
          <Route path="orders" element={<AdminOrders />} />
          <Route path="customers" element={<AdminCustomers />} />
          <Route path="inventory" element={<AdminProducts />} />
          <Route path="reviews" element={<AdminPlaceholder />} />
          <Route path="settings" element={<AdminPlaceholder />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
