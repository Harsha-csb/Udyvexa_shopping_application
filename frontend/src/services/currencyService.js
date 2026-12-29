/**
 * UDYVEXA prices are always displayed in Indian rupees.
 * `en-IN` grouping keeps larger amounts readable (e.g. ₹1,249.00).
 */
export const formatPrice = (value) =>
  `₹${value.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

export default formatPrice;
