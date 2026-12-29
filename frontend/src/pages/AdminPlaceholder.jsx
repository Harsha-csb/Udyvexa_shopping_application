import { useLocation } from 'react-router-dom';

const PAGE_DETAILS = {
  categories: ['Categories', 'Review catalog categories and their product totals.'],
  orders: ['Orders', 'Review orders and manage fulfillment status.'],
  customers: ['Customers', 'Review customer accounts and registration details.'],
  inventory: ['Inventory', 'Monitor and update product stock levels.'],
  reviews: ['Reviews', 'Review customer feedback and moderation status.'],
  settings: ['Settings', 'Manage administrator preferences.'],
};

function AdminPlaceholder() {
  const pageKey = useLocation().pathname.split('/').pop();
  const [title, description] = PAGE_DETAILS[pageKey] || ['Admin', ''];

  return (
    <section className="admin-page">
      <div className="admin-page__heading">
        <div>
          <span className="admin-eyebrow">ADMINISTRATION</span>
          <h1>{title}</h1>
          <p>{description}</p>
        </div>
      </div>
      <div className="admin-panel admin-placeholder">
        <h2>{title} management is not connected yet</h2>
        <p>This page will use verified backend records when its API is available.</p>
      </div>
    </section>
  );
}

export default AdminPlaceholder;
