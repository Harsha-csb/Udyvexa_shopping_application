import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, CreditCard, MapPin, ShieldCheck } from 'lucide-react';
import FormField from '../components/FormField';
import OrderSummary from '../components/OrderSummary';
import PaymentMethods from '../components/PaymentMethods';
import { useStore } from '../context/store';
import useToast from '../context/useToast';
import { formatPrice } from '../services/currencyService';
import {
  buildOrderItem,
  calculateTotalsFromItems,
  clearIdempotencyKey,
  createIdempotencyKey,
  createOrder,
  validateCheckout,
} from '../services/orderService';
import '../styles/shop.css';

const EMPTY_FORM = {
  fullName: '',
  email: '',
  mobile: '',
  address: '',
  city: '',
  state: '',
  pincode: '',
  saveAddress: true,
};

function Checkout() {
  const navigate = useNavigate();
  const { cartItems, clearCart } = useStore();
  const { notify } = useToast();
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [idempotencyKey] = useState(createIdempotencyKey);

  const orderItems = useMemo(() => cartItems.map(buildOrderItem), [cartItems]);
  const totals = useMemo(() => calculateTotalsFromItems(orderItems), [orderItems]);

  const updateField = (field) => (event) => {
    const { value } = event.target;
    setForm((current) => ({ ...current, [field]: value }));
  };

  const toggleSaveAddress = (event) => {
    const { checked } = event.target;
    setForm((current) => ({ ...current, saveAddress: checked }));
  };

  if (!cartItems.length) {
    return (
      <section className="page">
        <header className="page__header">
          <h1>Checkout</h1>
          <p>Add at least one item to your cart before checking out.</p>
        </header>

        <div className="glass empty-state">
          <h2>Your cart is empty</h2>
          <p>Checkout is only available once your cart has items.</p>
          <Link to="/products" className="btn btn--primary">
            Browse products
          </Link>
        </div>
      </section>
    );
  }

  const handleSubmit = async (event) => {
    event.preventDefault();

    const nextErrors = validateCheckout(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitError('');
    setIsSubmitting(true);
    try {
      const order = await createOrder({
        items: orderItems,
        paymentMethod,
        shippingAddress: [
          form.address.trim(),
          form.city.trim(),
          form.state.trim(),
          form.pincode.trim(),
          `Phone: ${form.mobile.trim()}`,
        ].join(', '),
      }, idempotencyKey);
      clearIdempotencyKey(idempotencyKey);
      clearCart();
      notify('Your order has been placed successfully.');
      navigate(`/order-confirmation/${order.id}`);
    } catch (submitFailure) {
      setSubmitError(
        submitFailure.response?.data?.message
        || submitFailure.response?.data?.detail
        || submitFailure.message
        || 'The order could not be placed. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="page">
      <header className="page__header">
        <Link to="/cart" className="product-details__back">
          <ArrowLeft size={16} />
          Back to cart
        </Link>
        <h1>Checkout</h1>
        <p>Enter your delivery details and pick a payment method.</p>
      </header>

      <form className="checkout__layout" onSubmit={handleSubmit} noValidate>
        {submitError && (
          <div className="checkout__error" role="alert">
            {submitError}
          </div>
        )}
        <div className="checkout__form">
          <div className="glass checkout__section">
            <h2 className="checkout__section-title">
              <MapPin size={18} />
              Delivery details
            </h2>

            <div className="checkout__grid">
              <FormField
                id="fullName"
                label="Full name"
                value={form.fullName}
                onChange={updateField('fullName')}
                error={errors.fullName}
                placeholder="Your full name"
                autoComplete="name"
              />
              <FormField
                id="email"
                label="Email address"
                type="email"
                value={form.email}
                onChange={updateField('email')}
                error={errors.email}
                placeholder="you@example.com"
                autoComplete="email"
              />
              <FormField
                id="mobile"
                label="Mobile number"
                value={form.mobile}
                onChange={updateField('mobile')}
                error={errors.mobile}
                placeholder="10-digit mobile number"
                autoComplete="tel"
                inputMode="numeric"
                maxLength={10}
              />
              <FormField
                id="city"
                label="City"
                value={form.city}
                onChange={updateField('city')}
                error={errors.city}
                placeholder="City"
                autoComplete="address-level2"
              />
              <FormField
                id="state"
                label="State"
                value={form.state}
                onChange={updateField('state')}
                error={errors.state}
                placeholder="State"
                autoComplete="address-level1"
              />
              <FormField
                id="pincode"
                label="PIN code"
                value={form.pincode}
                onChange={updateField('pincode')}
                error={errors.pincode}
                placeholder="6-digit PIN code"
                autoComplete="postal-code"
                inputMode="numeric"
                maxLength={6}
              />
              <FormField
                id="address"
                label="Delivery address"
                value={form.address}
                onChange={updateField('address')}
                error={errors.address}
                placeholder="House / building, street, area"
                autoComplete="street-address"
                wide
              />
            </div>

            <label className="checkout__checkbox">
              <input type="checkbox" checked={form.saveAddress} onChange={toggleSaveAddress} />
              <span>Save this address for faster checkout next time</span>
            </label>
          </div>

          <div className="glass checkout__section">
            <h2 className="checkout__section-title">
              <CreditCard size={18} />
              Payment method
            </h2>

            <PaymentMethods value={paymentMethod} onChange={setPaymentMethod} />

            <p className="checkout__note">
              <ShieldCheck size={15} />
              No online payment is processed. Payment remains pending until verified by the store.
            </p>
          </div>
        </div>

        <div className="checkout__aside">
          <OrderSummary items={orderItems} totals={totals} />

          <button type="submit" className="btn btn--primary checkout__submit" disabled={isSubmitting}>
            {isSubmitting ? 'Placing order…' : `Place order · ${formatPrice(totals.total)}`}
          </button>

          <p className="checkout__note">
            Order totals and stock availability are verified by the store before confirmation.
          </p>
        </div>
      </form>
    </section>
  );
}

export default Checkout;
