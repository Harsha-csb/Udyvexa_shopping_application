import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import OrderInfo from '../components/OrderInfo';
import OrderSummary from '../components/OrderSummary';
import { cancelMyOrder, getMyOrder, toOrderDisplay } from '../services/orderService';
import '../styles/shop.css';

function OrderDetails() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isCancelling, setIsCancelling] = useState(false);
  const [error, setError] = useState('');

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

  const handleCancel = async () => {
    setError('');
    setIsCancelling(true);
    try {
      setOrder(await cancelMyOrder(id));
    } catch (cancelError) {
      setError(cancelError.response?.data?.message || 'This order could not be cancelled.');
    } finally {
      setIsCancelling(false);
    }
  };

  if (isLoading) {
    return <section className="page"><div className="glass empty-state"><p>Loading order details…</p></div></section>;
  }

  if (!order) {
    return (
      <section className="page">
        <header className="page__header"><h1>Order not found</h1><p>{error || 'We could not find this order.'}</p></header>
        <Link to="/orders" className="btn btn--primary">Back to my orders</Link>
      </section>
    );
  }

  const displayOrder = toOrderDisplay(order);
  const canCancel = ['PENDING', 'CONFIRMED'].includes(order.orderStatus)
    && order.paymentStatus !== 'PAID'
    && order.paymentStatus !== 'REFUNDED';

  return (
    <section className="page">
      <header className="page__header">
        <Link to="/orders" className="product-details__back"><ArrowLeft size={16} /> Back to my orders</Link>
        <h1>Order {order.orderNumber}</h1>
        <p>Order details and payment status.</p>
      </header>
      {error && <div className="checkout__error" role="alert">{error}</div>}
      <OrderInfo order={displayOrder} />
      <OrderSummary items={displayOrder.items} totals={displayOrder.totals} title="Items in this order" />
      {canCancel && (
        <button type="button" className="btn btn--ghost" onClick={handleCancel} disabled={isCancelling}>
          {isCancelling ? 'Cancelling…' : 'Cancel order'}
        </button>
      )}
    </section>
  );
}

export default OrderDetails;
