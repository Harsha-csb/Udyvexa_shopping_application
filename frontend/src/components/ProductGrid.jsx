import ProductCard from './ProductCard';

function ProductGrid({ products, emptyMessage = 'No products available here yet.', isLoading = false }) {
  if (isLoading) {
    return (
      <div className="product-grid" role="status" aria-label="Loading products">
        {Array.from({ length: 5 }, (_, index) => (
          <div className="product-skeleton glass" key={index} aria-hidden="true">
            <span className="product-skeleton__media" />
            <span className="product-skeleton__line product-skeleton__line--short" />
            <span className="product-skeleton__line" />
            <span className="product-skeleton__line product-skeleton__line--price" />
            <span className="product-skeleton__button" />
          </div>
        ))}
      </div>
    );
  }

  if (!products.length) {
    return <p className="empty-state">{emptyMessage}</p>;
  }

  return (
    <div className="product-grid">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}

export default ProductGrid;
