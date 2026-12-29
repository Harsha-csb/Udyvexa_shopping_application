import { Banknote, Check, CreditCard, Smartphone } from 'lucide-react';
import { PAYMENT_METHODS } from '../services/orderService';

const ICONS = {
  cod: Banknote,
  upi: Smartphone,
  card: CreditCard,
};

/**
 * Frontend-only payment selection. No card details are requested or stored and
 * no real payment is performed — choosing an option only records the choice.
 */
function PaymentMethods({ value, onChange }) {
  return (
    <div className="payment-methods" role="radiogroup" aria-label="Payment method">
      {PAYMENT_METHODS.map((method) => {
        const Icon = ICONS[method.id];
        const isSelected = value === method.id;

        return (
          <button
            key={method.id}
            type="button"
            role="radio"
            aria-checked={isSelected}
            className={isSelected ? 'payment-method is-selected' : 'payment-method'}
            onClick={() => onChange(method.id)}
          >
            <span className="payment-method__icon">
              <Icon size={20} />
            </span>
            <span className="payment-method__text">
              <span className="payment-method__label">{method.label}</span>
              <span className="payment-method__description">{method.description}</span>
            </span>
            <span className="payment-method__check" aria-hidden="true">
              {isSelected && <Check size={15} />}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export default PaymentMethods;
