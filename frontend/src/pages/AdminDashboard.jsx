import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDownRight,
  ArrowUpRight,
  Boxes,
  CircleDollarSign,
  ClipboardList,
  Package,
  RefreshCw,
  Users,
} from 'lucide-react';
import StoreImage from '../components/StoreImage';
import {
  getAdminDashboard,
  getAnalyticsOverview,
  getBestSellers,
  getCategorySales,
  getLowStockProducts,
  getOrdersSummary,
  getRecentOrders,
  getRevenueTrend,
} from '../services/adminService';
import { formatPrice } from '../services/currencyService';

const LOW_STOCK_LIMIT = 5;

const errorMessage = (error) =>
  error.response?.data?.message || error.message || 'Could not load live dashboard data.';

const formatDate = (date, period) => {
  const parsedDate = new Date(`${date}T00:00:00Z`);
  return new Intl.DateTimeFormat('en-IN', period === '12months'
    ? { month: 'short', year: '2-digit', timeZone: 'UTC' }
    : { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(parsedDate);
};

function RevenueChart({ points, period }) {
  const width = 720;
  const height = 220;
  const left = 44;
  const right = 12;
  const top = 14;
  const bottom = 34;
  const plotWidth = width - left - right;
  const plotHeight = height - top - bottom;
  const actualMaxRevenue = Math.max(0, ...points.map((point) => Number(point.revenue)));
  const chartMaxRevenue = actualMaxRevenue || 1;
  const coordinates = points.map((point, index) => ({
    ...point,
    x: left + (points.length < 2 ? plotWidth / 2 : (index * plotWidth) / (points.length - 1)),
    y: top + plotHeight - (Number(point.revenue) / chartMaxRevenue) * plotHeight,
  }));
  const line = coordinates.map((point, index) =>
    `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`).join(' ');
  const labelIndexes = [...new Set([0, Math.floor((points.length - 1) / 2), points.length - 1])];

  if (!points.length) {
    return <p className="admin-inline-status">No revenue buckets are available for this period.</p>;
  }

  return (
    <div className="admin-revenue-chart">
      <div className="admin-revenue-chart__total">
        <strong>{formatPrice(points.reduce((sum, point) => sum + Number(point.revenue), 0))}</strong>
        <span>Net revenue in selected period</span>
      </div>
      <svg
        className="admin-revenue-chart__svg"
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={`Revenue trend for ${period}`}
        preserveAspectRatio="none"
      >
        {[0, 0.5, 1].map((fraction) => {
          const y = top + plotHeight * fraction;
          return (
            <g key={fraction}>
              <line x1={left} x2={width - right} y1={y} y2={y} className="admin-chart-grid-line" />
              <text x={left - 8} y={y + 4} textAnchor="end" className="admin-chart-axis">
                {formatPrice(actualMaxRevenue * (1 - fraction)).replace('.00', '')}
              </text>
            </g>
          );
        })}
        <path d={line} className="admin-revenue-chart__line" />
        {coordinates.map((point) => (
          <circle key={point.date} cx={point.x} cy={point.y} r="3.5" className="admin-revenue-chart__point">
            <title>{`${formatDate(point.date, period)} · ${formatPrice(Number(point.revenue))}`}</title>
          </circle>
        ))}
        {labelIndexes.map((index) => {
          const point = coordinates[index];
          return (
            <text key={point.date} x={point.x} y={height - 8} textAnchor="middle" className="admin-chart-axis">
              {formatDate(point.date, period)}
            </text>
          );
        })}
      </svg>
    </div>
  );
}

function StatusBadge({ status }) {
  const label = status?.toLowerCase().replaceAll('_', ' ') || 'unknown';
  return <span className={`admin-status-badge admin-status-badge--${label.replaceAll(' ', '-')}`}>{label}</span>;
}

function AdminDashboard() {
  const [period, setPeriod] = useState('7days');
  const [refreshVersion, setRefreshVersion] = useState(0);
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    Promise.all([
      getAdminDashboard(),
      getAnalyticsOverview(),
      getRevenueTrend(period),
      getLowStockProducts(),
      getRecentOrders(),
      getBestSellers(5),
      getCategorySales(),
      getOrdersSummary(),
    ])
      .then(([dashboard, overview, revenue, lowStock, recentOrders, bestSellers, categorySales, ordersSummary]) => {
        if (active) {
          setData({ dashboard, overview, revenue, lowStock, recentOrders, bestSellers, categorySales, ordersSummary });
        }
      })
      .catch((loadError) => {
        if (active) setError(errorMessage(loadError));
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [period, refreshVersion]);

  const refreshDashboard = () => {
    setIsLoading(true);
    setError('');
    setRefreshVersion((version) => version + 1);
  };

  const changePeriod = (event) => {
    setIsLoading(true);
    setError('');
    setPeriod(event.target.value);
  };

  const overview = data?.overview;
  const lowStock = data?.lowStock ?? [];
  const maxCategoryRevenue = Math.max(0, ...(data?.categorySales ?? []).map((category) => Number(category.revenue)));
  const stats = [
    { label: 'Total Revenue', value: overview ? formatPrice(Number(overview.totalRevenue)) : '—', detail: 'Net paid sales', icon: CircleDollarSign, tone: 'teal' },
    { label: 'Total Orders', value: overview?.totalOrders?.toLocaleString('en-IN') ?? '—', detail: 'Recorded orders', icon: ClipboardList, tone: 'orange' },
    { label: 'Total Customers', value: overview?.totalCustomers?.toLocaleString('en-IN') ?? '—', detail: 'Registered customers', icon: Users, tone: 'green' },
    { label: 'Total Products', value: overview?.totalProducts?.toLocaleString('en-IN') ?? '—', detail: 'Live catalog records', icon: Package, tone: 'blue' },
    { label: 'Total Categories', value: data?.dashboard?.totalCategories?.toLocaleString('en-IN') ?? '—', detail: 'Configured product groups', icon: Boxes, tone: 'violet' },
    { label: 'Average Order Value', value: overview ? formatPrice(Number(overview.averageOrderValue)) : '—', detail: 'Per paid order', icon: ArrowUpRight, tone: 'violet' },
    { label: 'Low Stock Products', value: data ? lowStock.length.toLocaleString('en-IN') : '—', detail: `At or below ${LOW_STOCK_LIMIT} units`, icon: ArrowDownRight, tone: 'red' },
  ];

  return (
    <div className="admin-page">
      <div className="admin-page__heading">
        <div>
          <span className="admin-eyebrow">STORE OVERVIEW</span>
          <h1>Dashboard</h1>
          <p>Monitor sales, orders, and catalog health from live store records.</p>
        </div>
        <button
          type="button"
          className="admin-button admin-button--secondary"
          onClick={refreshDashboard}
          disabled={isLoading}
        >
          <RefreshCw size={16} className={isLoading ? 'is-spinning' : ''} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="admin-alert admin-alert--error" role="alert">
          <span>{error}</span>
          <button type="button" onClick={refreshDashboard}>Try again</button>
        </div>
      )}

      <section className="admin-stat-grid" aria-label="Store statistics">
        {stats.map(({ label, value, detail, icon: Icon, tone }) => (
          <article className={`admin-stat-card admin-stat-card--${tone}`} key={label}>
            <div className="admin-stat-card__top">
              <span>{label}</span>
              <span className="admin-stat-card__icon"><Icon size={19} /></span>
            </div>
            <strong>{isLoading && !data ? '…' : value}</strong>
            <small>{detail}</small>
          </article>
        ))}
      </section>

      <section className="admin-dashboard-grid">
        <article className="admin-panel admin-panel--sales">
          <div className="admin-panel__heading">
            <div>
              <h2>Sales overview</h2>
              <p>Net revenue from paid orders, grouped in UTC</p>
            </div>
            <select
              className="admin-select"
              aria-label="Revenue chart period"
              value={period}
              onChange={changePeriod}
            >
              <option value="7days">7 days</option>
              <option value="30days">30 days</option>
              <option value="90days">90 days</option>
              <option value="12months">12 months</option>
            </select>
          </div>
          {isLoading && !data ? (
            <p className="admin-inline-status">Loading revenue history…</p>
          ) : error && !data ? (
            <p className="admin-inline-status">Revenue history is unavailable.</p>
          ) : (
            <RevenueChart points={data?.revenue ?? []} period={period} />
          )}
        </article>

        <article className="admin-panel">
          <div className="admin-panel__heading">
            <div>
              <h2>Low stock alerts</h2>
              <p>Products with {LOW_STOCK_LIMIT} units or fewer</p>
            </div>
            <span className="admin-panel__count">{isLoading && !data ? '…' : lowStock.length}</span>
          </div>
          {isLoading && !data ? (
            <p className="admin-inline-status">Loading stock alerts…</p>
          ) : lowStock.length === 0 ? (
            <p className="admin-inline-status">No products currently meet the low-stock threshold.</p>
          ) : (
            <>
              <div className="admin-stock-list">
                {lowStock.slice(0, 5).map((product) => (
                  <div className="admin-stock-row" key={`${product.category}-${product.id}`}>
                    <span className="admin-stock-row__image">
                      {product.image ? <StoreImage src={product.image} alt="" /> : <Package size={18} />}
                    </span>
                    <span className="admin-stock-row__name">
                      <strong>{product.name}</strong>
                      <small>{product.categoryName}</small>
                    </span>
                    <span className={`admin-stock-badge${Number(product.stock) === 0 ? ' is-empty' : ''}`}>
                      {Number(product.stock)} left
                    </span>
                  </div>
                ))}
              </div>
              <Link className="admin-panel__link" to="/admin/inventory">Update inventory</Link>
            </>
          )}
        </article>

        <article className="admin-panel admin-panel--wide">
          <div className="admin-panel__heading">
            <div>
              <h2>Recent orders</h2>
              <p>Latest customer purchases</p>
            </div>
            <Link className="admin-panel__link" to="/admin/orders">View all orders</Link>
          </div>
          {isLoading && !data ? (
            <p className="admin-inline-status">Loading recent orders…</p>
          ) : data?.recentOrders?.length ? (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr><th>Order</th><th>Customer</th><th>Date</th><th>Amount</th><th>Payment</th><th>Status</th></tr>
                </thead>
                <tbody>
                  {data.recentOrders.map((order) => (
                    <tr key={order.orderNumber}>
                      <td className="admin-price">{order.orderNumber}</td>
                      <td><span className="admin-order-customer">{order.customerName}<small>{order.customerEmail}</small></span></td>
                      <td>{new Date(order.orderDate).toLocaleDateString('en-IN', { dateStyle: 'medium' })}</td>
                      <td className="admin-price">{formatPrice(Number(order.totalAmount))}</td>
                      <td><StatusBadge status={order.paymentStatus} /></td>
                      <td><StatusBadge status={order.orderStatus} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="admin-inline-status">No orders have been recorded yet.</p>
          )}
        </article>

        <article className="admin-panel">
          <div className="admin-panel__heading">
            <div>
              <h2>Best-selling products</h2>
              <p>Ranked by non-cancelled order quantities</p>
            </div>
            <Package size={19} />
          </div>
          {isLoading && !data ? (
            <p className="admin-inline-status">Loading best sellers…</p>
          ) : data?.bestSellers?.length ? (
            <div className="admin-stock-list">
              {data.bestSellers.map((product, index) => (
                <div className="admin-stock-row admin-best-seller" key={`${product.productCategory}-${product.productId}`}>
                  <span className="admin-best-seller__rank">{index + 1}</span>
                  <span className="admin-stock-row__image">
                    {product.productImage ? <StoreImage src={product.productImage} alt="" /> : <Package size={18} />}
                  </span>
                  <span className="admin-stock-row__name">
                    <strong>{product.productName}</strong>
                    <small>{product.categoryName} · {product.quantitySold} sold</small>
                  </span>
                  <strong className="admin-best-seller__sales">{formatPrice(Number(product.totalSales))}</strong>
                </div>
              ))}
            </div>
          ) : (
            <p className="admin-inline-status">No non-cancelled product sales have been recorded.</p>
          )}
        </article>

        <article className="admin-panel">
          <div className="admin-panel__heading">
            <div>
              <h2>Category sales</h2>
              <p>Paid revenue distribution and units sold</p>
            </div>
            <Boxes size={19} />
          </div>
          {isLoading && !data ? (
            <p className="admin-inline-status">Loading category performance…</p>
          ) : (
            <div className="admin-category-sales">
              {(data?.categorySales ?? []).map((category) => {
                const revenue = Number(category.revenue);
                const width = maxCategoryRevenue ? (revenue / maxCategoryRevenue) * 100 : 0;
                return (
                  <div className="admin-category-sales__row" key={category.category}>
                    <div className="admin-category-sales__meta">
                      <strong>{category.categoryName}</strong>
                      <span>{category.unitsSold} units · {Number(category.percentageOfTotal).toFixed(1)}%</span>
                    </div>
                    <div className="admin-category-sales__track" aria-label={`${category.categoryName}: ${formatPrice(revenue)}`}>
                      <span style={{ width: `${width}%` }} />
                    </div>
                    <strong className="admin-category-sales__revenue">{formatPrice(revenue)}</strong>
                  </div>
                );
              })}
            </div>
          )}
        </article>

        <article className="admin-panel admin-orders-summary">
          <div className="admin-panel__heading">
            <div>
              <h2>Order status summary</h2>
              <p>Current fulfillment workload</p>
            </div>
            <ClipboardList size={19} />
          </div>
          <div className="admin-orders-summary__grid">
            {Object.entries(data?.ordersSummary ?? {}).map(([status, count]) => (
              <div key={status}>
                <span>{status.replace('Orders', '').replace(/([A-Z])/g, ' $1').trim()}</span>
                <strong>{count}</strong>
              </div>
            ))}
            {!data && <p className="admin-inline-status">{isLoading ? 'Loading order summary…' : 'Order summary unavailable.'}</p>}
          </div>
        </article>
      </section>
    </div>
  );
}

export default AdminDashboard;
