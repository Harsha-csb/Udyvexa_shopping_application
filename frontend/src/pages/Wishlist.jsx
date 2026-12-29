import { Link } from 'react-router-dom';
import ProductGrid from '../components/ProductGrid';
import { useStore } from '../context/store';
import '../styles/shop.css';

function Wishlist() {
  const { wishlistItems, catalogError } = useStore();

  return (
    <section className="page">
      <header className="page__header">
        <h1>Your Wishlist</h1>
        <p>Products you have saved to revisit later.</p>
      </header>

      {catalogError && <p className="auth-message auth-message--error" role="alert">{catalogError}</p>}

      {wishlistItems.length === 0 ? (
        <div className="glass empty-state">
          <h2>Your wishlist is empty</h2>
          <p>Tap the heart on any product and it will be saved here.</p>
          <Link to="/products" className="btn btn--primary">
            Browse products
          </Link>
        </div>
      ) : (
        <>
          <p className="shop-toolbar__count">
            {wishlistItems.length} saved {wishlistItems.length === 1 ? 'item' : 'items'}
          </p>
          <ProductGrid products={wishlistItems} />
        </>
      )}
    </section>
  );
}

export default Wishlist;
