import { formatPrice } from '../services/currencyService';
import StoreImage from './StoreImage';

/**
 * Shared order breakdown: product lines followed by subtotal, discount,
 * delivery charges and the final payable amount. Reused by the checkout page,
 * the order confirmation page and the order history detail page.
 */
function OrderSummary({ items, totals, title = 'Order Summary' }) {
  return (
    <aside className="glass order-summary">
      <h2 className="order-summary__title">{title}</h2>

      <ul className="order-summary__items">
        {items.map((item) => (
          <li key={`${item.id}-${item.size ?? 'default'}`} className="order-summary__item">
            <StoreImage
              className="order-summary__thumb"
              src={item.image}
              alt={item.name}
              loading="lazy"
            />
            <div className="order-summary__info">
              <span className="order-summary__name">{item.name}</span>
              <span className="order-summary__meta">
                Qty {item.quantity} × {formatPrice(item.price)}
                {item.size ? ` · Size ${item.size}` : ''}
              </span>
            </div>
            <span className="order-summary__line">{formatPrice(item.price * item.quantity)}</span>
          </li>
        ))}
      </ul>

      <div className="order-summary__rows">
        <div className="order-summary__row">
          <span>Subtotal</span>
          <span>{formatPrice(totals.subtotal)}</span>
        </div>
        <div className="order-summary__row">
          <span>Discount</span>
          <span className="order-summary__discount">− {formatPrice(totals.discount)}</span>
        </div>
        <div className="order-summary__row">
          <span>Delivery charges</span>
          <span>{totals.delivery === 0 ? 'Free' : formatPrice(totals.delivery)}</span>
        </div>
        <div className="order-summary__row order-summary__row--total">
          <span>Total payable</span>
          <span>{formatPrice(totals.total)}</span>
        </div>
      </div>
    </aside>
  );
}

export default OrderSummary;
