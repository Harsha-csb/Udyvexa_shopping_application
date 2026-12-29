import { useEffect, useState } from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { getAdminOrders, updateAdminOrderStatus } from '../services/adminService';
import { formatPrice } from '../services/currencyService';

const NEXT_STATUSES = {
  PENDING: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['PROCESSING', 'SHIPPED', 'CANCELLED'],
  PROCESSING: ['SHIPPED', 'CANCELLED'],
  SHIPPED: ['DELIVERED'],
  DELIVERED: [],
  CANCELLED: [],
};

function AdminOrders() {
  const [page, setPage] = useState(0);
  const [orders, setOrders] = useState([]);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState('');
  const [refreshVersion, setRefreshVersion] = useState(0);

  useEffect(() => {
    let active = true;
    getAdminOrders(page, 20)
      .then((result) => {
        if (active) {
          setOrders(result.content ?? []);
          setTotalPages(result.totalPages ?? 0);
          setTotalElements(result.totalElements ?? 0);
        }
      })
      .catch((loadError) => {
        if (active) setError(loadError.response?.data?.message || loadError.message || 'Could not load orders.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [page, refreshVersion]);

  const refreshOrders = () => {
    setLoading(true);
    setError('');
    setRefreshVersion((version) => version + 1);
  };

  const changePage = (nextPage) => {
    setLoading(true);
    setError('');
    setPage(nextPage);
  };

  const changeStatus = async (order, orderStatus) => {
    if (!orderStatus || orderStatus === order.orderStatus) return;
    setError('');
    setUpdatingId(order.id);
    try {
      const updated = await updateAdminOrderStatus(order.id, orderStatus);
      setOrders((current) => current.map((item) => item.id === order.id ? updated : item));
    } catch (updateError) {
      setError(updateError.response?.data?.message || updateError.message || 'Could not update order status.');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <section className="admin-page">
      <div className="admin-page__heading">
        <div>
          <span className="admin-eyebrow">FULFILLMENT</span>
          <h1>Orders</h1>
          <p>Review customer purchases and update fulfillment status.</p>
        </div>
        <button
          type="button"
          className="admin-button admin-button--secondary"
          onClick={refreshOrders}
          disabled={loading}
        >
          <RefreshCw size={16} className={loading ? 'is-spinning' : ''} />
          Refresh
        </button>
      </div>

      {error && <div className="admin-alert admin-alert--error" role="alert"><AlertCircle size={16} />{error}</div>}

      <div className="admin-panel admin-products-panel">
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Order</th><th>Customer</th><th>Date</th><th>Product details</th>
                <th>Total</th><th>Payment</th><th>Order status</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td className="admin-table__empty" colSpan="7">Loading order records…</td></tr>
              ) : orders.length === 0 ? (
                <tr><td className="admin-table__empty" colSpan="7">No orders have been recorded.</td></tr>
              ) : orders.map((order) => (
                <tr key={order.id}>
                  <td className="admin-price">{order.orderNumber}</td>
                  <td><span className="admin-order-customer">{order.customerName}<small>{order.customerEmail}</small></span></td>
                  <td>{new Date(order.orderDate).toLocaleDateString('en-IN', { dateStyle: 'medium' })}</td>
                  <td>
                    <span className="admin-order-products">
                      {order.items.map((item) => (
                        <span key={`${item.productCategory}-${item.productName}`}>
                          {item.productName} × {item.quantity}
                        </span>
                      ))}
                    </span>
                  </td>
                  <td className="admin-price">{formatPrice(Number(order.totalAmount))}</td>
                  <td><span className={`admin-status-badge admin-status-badge--${order.paymentStatus.toLowerCase()}`}>{order.paymentStatus.toLowerCase()}</span></td>
                  <td>
                    <select
                      className="admin-select admin-order-status-select"
                      aria-label={`Update status for ${order.orderNumber}`}
                      value={order.orderStatus}
                      disabled={updatingId === order.id || NEXT_STATUSES[order.orderStatus]?.length === 0}
                      onChange={(event) => changeStatus(order, event.target.value)}
                    >
                      <option value={order.orderStatus}>{order.orderStatus.toLowerCase()}</option>
                      {(NEXT_STATUSES[order.orderStatus] ?? []).map((status) => (
                        <option key={status} value={status}>{status.toLowerCase()}</option>
                      ))}
                    </select>
                    {updatingId === order.id && <span className="admin-order-saving">Saving…</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="admin-table-footer">
          <span>{totalElements} order records</span>
          <div className="admin-pagination">
            <button type="button" className="admin-button admin-button--secondary" onClick={() => changePage(Math.max(0, page - 1))} disabled={loading || page === 0}>
              Previous
            </button>
            <span>Page {page + 1} of {Math.max(totalPages, 1)}</span>
            <button type="button" className="admin-button admin-button--secondary" onClick={() => changePage(Math.min(totalPages - 1, page + 1))} disabled={loading || page + 1 >= totalPages}>
              Next
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

export default AdminOrders;
