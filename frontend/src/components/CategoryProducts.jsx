import { useEffect, useState } from 'react';
import ProductGrid from './ProductGrid';
import { getProductsByCategory } from '../data/products';
import { useStore } from '../context/store';
import { getProducts, toStoreProduct } from '../services/productService';

function CategoryProducts({ category, title, description }) {
  const { registerProducts } = useStore();
  const [items, setItems] = useState(() => getProductsByCategory(category));
  const [loading, setLoading] = useState(true);
  const [apiMessage, setApiMessage] = useState('');

  useEffect(() => {
    let active = true;

    getProducts(category)
      .then((rows) => {
        if (!active) return;
        const mapped = rows.map((row) => toStoreProduct(category, row));
        if (mapped.length) {
          registerProducts(mapped);
          setItems(mapped);
          setApiMessage('');
        } else {
          setItems(getProductsByCategory(category));
          setApiMessage('Showing sample products. Add products to this category in the database to display your own catalogue.');
        }
      })
      .catch(() => {
        if (!active) return;
        setItems(getProductsByCategory(category));
        setApiMessage('Backend is not available right now; showing sample products.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [category, registerProducts]);

  return (
    <section className="page">
      <header className="page__header">
        <h1>{title}</h1>
        <p>{description}</p>
      </header>
      {!loading && apiMessage && <p className="empty-state">{apiMessage}</p>}
      <ProductGrid products={items} isLoading={loading} />
    </section>
  );
}

export default CategoryProducts;
