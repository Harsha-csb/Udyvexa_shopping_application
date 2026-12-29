/** Small coloured pill showing the demo order status. */
function OrderStatusBadge({ status }) {
  const slug = status.toLowerCase().replace(/[^a-z]+/g, '-');
  return <span className={`order-status order-status--${slug}`}>{status}</span>;
}

export default OrderStatusBadge;
