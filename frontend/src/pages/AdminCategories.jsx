import { useEffect, useMemo, useState } from 'react';
import { Boxes, Tags } from 'lucide-react';
import { getAdminCategories } from '../services/adminService';

function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;
    getAdminCategories()
      .then((records) => {
        if (!Array.isArray(records)) throw new Error('Unexpected category response.');
        if (isMounted) setCategories(records);
      })
      .catch((loadError) => {
        if (isMounted) {
          setError(loadError.response?.data?.message || loadError.message || 'Could not load categories.');
        }
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  const totalProducts = useMemo(
    () => categories.reduce((total, category) => total + category.productCount, 0),
    [categories]
  );

  return (
    <div className="admin-page">
      <div className="admin-page__heading">
        <div>
          <span className="admin-eyebrow">CATALOG STRUCTURE</span>
          <h1>Categories</h1>
          <p>Product totals are counted from the live category tables.</p>
        </div>
        <span className="admin-category-summary"><Tags size={16} /> {categories.length} categories</span>
      </div>

      {error && <div className="admin-alert admin-alert--error" role="alert">{error}</div>}
      <div className="admin-category-grid">
        {isLoading ? (
          <div className="admin-panel admin-table__empty">Loading category counts…</div>
        ) : categories.map((category) => (
          <article className="admin-category-card" key={category.key}>
            <span className="admin-category-card__icon"><Boxes size={18} /></span>
            <span className="admin-category-card__name">{category.name}</span>
            <strong>{category.productCount}</strong>
            <small>{category.productCount === 1 ? 'product' : 'products'}</small>
          </article>
        ))}
      </div>
      {!error && !isLoading && (
        <div className="admin-panel admin-category-note">
          <strong>{totalProducts} live catalog products</strong>
          <p>
            Category tables are currently fixed in the backend schema. Adding, renaming, or deleting a
            category safely requires a shared category/product migration, so these controls are not
            simulated in the browser.
          </p>
        </div>
      )}
    </div>
  );
}

export default AdminCategories;
