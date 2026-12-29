import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import ProductGrid from '../components/ProductGrid';
import { categories } from '../data/categories';
import { products as demoProducts } from '../data/products';
import { useStore } from '../context/store';
import { getProducts, toStoreProduct } from '../services/productService';
import '../styles/shop.css';

const PRICE_RANGES = [
  { value: 'all', label: 'All prices', min: 0, max: Infinity },
  { value: 'under-50', label: 'Under ₹50', min: 0, max: 50 },
  { value: '50-100', label: '₹50 – ₹100', min: 50, max: 100 },
  { value: '100-200', label: '₹100 – ₹200', min: 100, max: 200 },
  { value: 'over-200', label: 'Over ₹200', min: 200, max: Infinity },
];

const SORT_OPTIONS = [
  { value: 'featured', label: 'Featured' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Highest Rated' },
];

const PRODUCT_CATEGORIES = [
  'shoes', 'clothes', 'glasses', 'skincare', 'watches',
  'accessories', 'beauty', 'electronics', 'bags', 'sports',
];

function Products() {
  const { registerProducts } = useStore();
  const [catalogue, setCatalogue] = useState(demoProducts);
  const [searchParams, setSearchParams] = useSearchParams();
  // The search term lives in the URL so the navbar field and this page stay
  // in sync without any effect-based state copying.
  const query = searchParams.get('q') ?? '';

  const [category, setCategory] = useState('all');
  const [priceRange, setPriceRange] = useState('all');
  const [sort, setSort] = useState('featured');

  useEffect(() => {
    let active = true;
    Promise.all(PRODUCT_CATEGORIES.map(async (category) => {
      try {
        const rows = await getProducts(category);
        return rows.map((row) => toStoreProduct(category, row));
      } catch {
        return [];
      }
    })).then((groups) => {
      if (!active) return;
      const backendProducts = groups.flat();
      if (backendProducts.length) {
        registerProducts(backendProducts);
        setCatalogue(backendProducts);
      }
    });
    return () => { active = false; };
  }, [registerProducts]);

  const updateQuery = (value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set('q', value);
    else next.delete('q');
    setSearchParams(next, { replace: true });
  };

  const visibleProducts = useMemo(() => {
    const term = query.trim().toLowerCase();
    const range = PRICE_RANGES.find((option) => option.value === priceRange) ?? PRICE_RANGES[0];

    const filtered = catalogue.filter((product) => {
      const matchesTerm =
        !term ||
        product.name.toLowerCase().includes(term) ||
        product.brand.toLowerCase().includes(term);
      const matchesCategory = category === 'all' || product.category === category;
      const matchesPrice = product.price >= range.min && product.price < range.max;
      return matchesTerm && matchesCategory && matchesPrice;
    });

    switch (sort) {
      case 'price-asc':
        return [...filtered].sort((a, b) => a.price - b.price);
      case 'price-desc':
        return [...filtered].sort((a, b) => b.price - a.price);
      case 'rating':
        return [...filtered].sort((a, b) => b.rating - a.rating);
      default:
        return filtered;
    }
  }, [catalogue, query, category, priceRange, sort]);

  const hasActiveFilters = query.trim() !== '' || category !== 'all' || priceRange !== 'all';

  const clearSearch = () => updateQuery('');

  const clearAll = () => {
    setCategory('all');
    setPriceRange('all');
    setSort('featured');
    updateQuery('');
  };

  return (
    <section className="page">
      <header className="page__header">
        <h1>All Products</h1>
        <p>Browse the complete UDYVEXA catalogue in one place.</p>
      </header>

      <div className="shop-toolbar glass">
        <div className="shop-toolbar__search">
          <Search size={18} />
          <input
            type="search"
            value={query}
            onChange={(event) => updateQuery(event.target.value)}
            placeholder="Search by product name or brand"
            aria-label="Search products"
          />
          {query && (
            <button type="button" onClick={clearSearch} aria-label="Clear search">
              <X size={18} />
            </button>
          )}
        </div>

        <div className="shop-toolbar__filters">
          <div className="shop-filter">
            <label htmlFor="filter-category">Category</label>
            <select
              id="filter-category"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
            >
              <option value="all">All categories</option>
              {categories.map((item) => (
                <option key={item.key} value={item.key}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>

          <div className="shop-filter">
            <label htmlFor="filter-price">Price range</label>
            <select
              id="filter-price"
              value={priceRange}
              onChange={(event) => setPriceRange(event.target.value)}
            >
              {PRICE_RANGES.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div className="shop-filter">
            <label htmlFor="filter-sort">Sort by</label>
            <select id="filter-sort" value={sort} onChange={(event) => setSort(event.target.value)}>
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="shop-toolbar__footer">
          <span className="shop-toolbar__count">
            {visibleProducts.length} {visibleProducts.length === 1 ? 'product' : 'products'} found
          </span>
          {hasActiveFilters && (
            <button type="button" className="btn" onClick={clearAll}>
              Clear filters
            </button>
          )}
        </div>
      </div>

      <ProductGrid
        products={visibleProducts}
        emptyMessage={
          query.trim()
            ? `No products match “${query.trim()}”. Try a different name or brand.`
            : 'No products match the selected filters.'
        }
      />
    </section>
  );
}

export default Products;
