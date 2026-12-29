import { CalendarDays, CreditCard, MapPin, Package } from 'lucide-react';
import { getPaymentMethodLabel } from '../services/orderService';
import OrderStatusBadge from './OrderStatusBadge';

const formatOrderDate = (iso) =>
  new Date(iso).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });

/** Delivery, payment and status details shared by the confirmation + details pages. */
function OrderInfo({ order }) {
  return (
    <div className="order-info">
      <div className="glass order-info__block">
        <h3 className="order-info__heading">
          <MapPin size={16} />
          Delivery details
        </h3>
        <p>{order.shippingAddress}</p>
      </div>

      <div className="glass order-info__block">
        <h3 className="order-info__heading">
          <CreditCard size={16} />
          Payment method
        </h3>
        <p className="order-info__name">{getPaymentMethodLabel(order.paymentMethod)}</p>
        <p className="order-info__muted">Payment status: {order.paymentStatus}</p>
      </div>

      <div className="glass order-info__block">
        <h3 className="order-info__heading">
          <Package size={16} />
          Order status
        </h3>
        <p>
          <OrderStatusBadge status={order.orderStatus || order.status} />
        </p>
        <p className="order-info__muted">Order ID: {order.orderNumber || order.id}</p>
        <p className="order-info__muted order-info__date">
          <CalendarDays size={14} />
          {formatOrderDate(order.createdAt || order.placedAt)}
        </p>
      </div>
    </div>
  );
}

export default OrderInfo;
