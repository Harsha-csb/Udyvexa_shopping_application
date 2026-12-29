import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, CircleCheckBig, ClipboardList } from 'lucide-react';
import OrderInfo from '../components/OrderInfo';
import OrderSummary from '../components/OrderSummary';
import { getMyOrder, toOrderDisplay } from '../services/orderService';
import '../styles/shop.css';

function OrderConfirmation() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getMyOrder(id)
      .then((result) => {
        if (active) setOrder(result);
      })
      .catch((loadError) => {
        if (active) setError(loadError.response?.data?.message || 'We could not load this order.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  if (isLoading) {
    return <section className="page"><div className="glass empty-state"><p>Loading order confirmation…</p></div></section>;
  }

  if (!order) {
    return (
      <section className="page">
        <header className="page__header"><h1>Order not found</h1><p>{error || 'We could not find this order.'}</p></header>
        <Link to="/orders" className="btn btn--primary">View my orders</Link>
      </section>
    );
  }

  const displayOrder = toOrderDisplay(order);

  return (
    <section className="page">
      <div className="glass order-confirmation__banner">
        <span className="order-confirmation__icon"><CircleCheckBig size={34} /></span>
        <div>
          <h1>Order placed successfully</h1>
          <p>Your order <strong>{order.orderNumber}</strong> has been recorded. Payment is currently {order.paymentStatus.toLowerCase()}.</p>
        </div>
      </div>
      <OrderInfo order={displayOrder} />
      <OrderSummary items={displayOrder.items} totals={displayOrder.totals} title="Order details" />
      <div className="order-confirmation__actions">
        <Link to="/orders" className="btn btn--ghost"><ClipboardList size={16} /> View my orders</Link>
        <Link to="/products" className="btn btn--primary">Continue shopping <ArrowRight size={16} /></Link>
      </div>
    </section>
  );
}

export default OrderConfirmation;
