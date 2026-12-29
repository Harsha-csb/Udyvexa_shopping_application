import { Link } from 'react-router-dom';
import { ArrowRight, Minus, Plus, Trash2 } from 'lucide-react';
import StoreImage from '../components/StoreImage';
import { useStore } from '../context/store';
import useToast from '../context/useToast';
import { formatPrice } from '../services/currencyService';
import { DELIVERY_FEE, FREE_DELIVERY_THRESHOLD } from '../services/orderService';
import '../styles/shop.css';

function Cart() {
  const { cartItems, cartCount, cartSubtotal, changeQuantity, removeFromCart, clearCart, catalogError } = useStore();
  const { notify } = useToast();

  if (!cartItems.length) {
    return (
      <section className="page">
        <header className="page__header">
          <h1>Your Cart</h1>
          <p>Items you add to the cart will appear here.</p>
        </header>

        {catalogError && <p className="auth-message auth-message--error" role="alert">{catalogError}</p>}

        <div className="glass empty-state">
          <h2>Your cart is empty</h2>
          <p>Browse the UDYVEXA catalogue and add something you love.</p>
          <Link to="/products" className="btn btn--primary">
            Continue shopping
          </Link>
        </div>
      </section>
    );
  }

  const delivery = cartSubtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;
  const total = cartSubtotal + delivery;

  return (
    <section className="page">
      <header className="page__header">
        <h1>Your Cart</h1>
        <p>
          {cartCount} {cartCount === 1 ? 'item' : 'items'} ready to check out.
        </p>
      </header>

      {catalogError && <p className="auth-message auth-message--error" role="alert">{catalogError}</p>}

      <div className="cart__layout">
        <ul className="cart__list">
          {cartItems.map((item) => (
            <li key={`${item.id}-${item.size ?? 'default'}`} className="cart-line glass">
              <Link to={`/product/${item.id}`} className="cart-line__media">
                <StoreImage src={item.product.image} alt={item.product.name} loading="lazy" />
              </Link>

              <div className="cart-line__info">
                <span className="cart-line__brand">{item.product.brand}</span>
                <h3 className="cart-line__name">
                  <Link to={`/product/${item.id}`}>{item.product.name}</Link>
                </h3>
                {item.size && <span className="cart-line__size">Size: {item.size}</span>}
                <span className="cart-line__unit">{formatPrice(item.product.price)} each</span>
              </div>

              <div className="cart-line__controls">
                <div className="cart-line__quantity">
                  <button
                    type="button"
                    onClick={() => changeQuantity(item.id, item.size, -1)}
                    aria-label={`Decrease quantity of ${item.product.name}`}
                  >
                    <Minus size={15} />
                  </button>
                  <span className="cart-line__quantity-value">{item.quantity}</span>
                  <button
                    type="button"
                    onClick={() => changeQuantity(item.id, item.size, 1)}
                    aria-label={`Increase quantity of ${item.product.name}`}
                  >
                    <Plus size={15} />
                  </button>
                </div>

                <span className="cart-line__total">{formatPrice(item.lineTotal)}</span>

                <button
                  type="button"
                  className="cart-line__remove"
                  onClick={() => {
                    removeFromCart(item.id, item.size);
                    notify(`${item.product.name} removed from your cart.`);
                  }}
                  aria-label={`Remove ${item.product.name} from cart`}
                >
                  <Trash2 size={15} />
                  Remove
                </button>
              </div>
            </li>
          ))}
        </ul>

        <aside className="cart__summary glass">
          <h2>Order Summary</h2>

          <div className="cart__summary-rows">
            <div className="cart__summary-row">
              <span>Subtotal</span>
              <span>{formatPrice(cartSubtotal)}</span>
            </div>
            <div className="cart__summary-row">
              <span>Delivery</span>
              <span>{delivery === 0 ? 'Free' : formatPrice(delivery)}</span>
            </div>
            <div className="cart__summary-row cart__summary-row--total">
              <span>Total</span>
              <span>{formatPrice(total)}</span>
            </div>
          </div>

          <Link to="/checkout" className="btn btn--primary">
            Checkout
            <ArrowRight size={16} />
          </Link>

          <button
            type="button"
            className="btn btn--danger"
            onClick={() => {
              clearCart();
              notify('Your cart has been cleared.');
            }}
          >
            Clear cart
          </button>

          {delivery > 0 && (
            <p className="cart__summary-note">
              Add {formatPrice(FREE_DELIVERY_THRESHOLD - cartSubtotal)} more for free delivery.
            </p>
          )}
        </aside>
      </div>
    </section>
  );
}

export default Cart;
