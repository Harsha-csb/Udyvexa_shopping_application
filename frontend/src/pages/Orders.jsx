import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Package } from 'lucide-react';
import StoreImage from '../components/StoreImage';
import OrderStatusBadge from '../components/OrderStatusBadge';
import { formatPrice } from '../services/currencyService';
import { getMyOrders } from '../services/orderService';
import '../styles/shop.css';

const formatOrderDate = (iso) =>
  new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

function Orders() {
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    getMyOrders()
      .then((page) => {
        if (active) setOrders(page.content ?? []);
      })
      .catch((loadError) => {
        if (active) {
          setError(loadError.response?.data?.message || loadError.message || 'Could not load your orders.');
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (isLoading) {
    return (
      <section className="page">
        <header className="page__header"><h1>My Orders</h1></header>
        <div className="glass empty-state"><p>Loading your orders…</p></div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="page">
        <header className="page__header"><h1>My Orders</h1></header>
        <div className="glass empty-state" role="alert">
          <h2>Orders could not be loaded</h2>
          <p>{error}</p>
        </div>
      </section>
    );
  }

  if (!orders.length) {
    return (
      <section className="page">
        <header className="page__header">
          <h1>My Orders</h1>
          <p>Your orders from the store will appear here.</p>
        </header>
        <div className="glass empty-state">
          <h2>No orders yet</h2>
          <p>Place your first order and it will appear in this list.</p>
          <Link to="/products" className="btn btn--primary">Start shopping</Link>
        </div>
      </section>
    );
  }

  return (
    <section className="page">
      <header className="page__header">
        <h1>My Orders</h1>
        <p>{orders.length} {orders.length === 1 ? 'order' : 'orders'} in your history.</p>
      </header>
      <ul className="orders__list">
        {orders.map((order) => {
          const itemCount = order.items.reduce((total, item) => total + item.quantity, 0);
          return (
            <li key={order.id} className="glass order-card">
              <div className="order-card__header">
                <div className="order-card__headline">
                  <span className="order-card__id"><Package size={16} /> Order {order.orderNumber}</span>
                  <span className="order-card__date">Placed on {formatOrderDate(order.createdAt)}</span>
                </div>
                <OrderStatusBadge status={order.orderStatus} />
              </div>
              <div className="order-card__items">
                <div className="order-card__thumbs">
                  {order.items.slice(0, 4).map((item) => (
                    <StoreImage
                      key={`${item.productCategory}-${item.productId}`}
                      src={item.productImage}
                      alt={item.productName}
                      loading="lazy"
                    />
                  ))}
                  {order.items.length > 4 && <span className="order-card__more">+{order.items.length - 4}</span>}
                </div>
                <div className="order-card__summary">
                  <span className="order-card__names">{order.items.map((item) => item.productName).join(', ')}</span>
                  <span className="order-card__meta">
                    {itemCount} {itemCount === 1 ? 'item' : 'items'} · Total{' '}
                    <strong>{formatPrice(Number(order.totalAmount))}</strong>
                  </span>
                </div>
              </div>
              <Link to={`/orders/${order.id}`} className="btn btn--ghost order-card__link">
                View order details <ArrowRight size={15} />
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export default Orders;
