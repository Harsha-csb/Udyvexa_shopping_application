import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  Heart,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingCart,
  Star,
  Truck,
} from 'lucide-react';
import StoreImage from '../components/StoreImage';
import { getDiscountPercent, getProductById, getProductSizes } from '../data/products';
import { useStore } from '../context/store';
import useToast from '../context/useToast';
import { getProduct as getBackendProduct, toStoreProduct } from '../services/productService';
import { formatPrice } from '../services/currencyService';
import '../styles/shop.css';

const RATING_STARS = [1, 2, 3, 4, 5];
const FEEDBACK_MS = 2200;

/* The route keeps this component mounted when only the id changes, so the view
   is keyed by product id to reset size / quantity selection on navigation. */
function ProductDetails() {
  const { id } = useParams();
  return <ProductDetailsView key={id} productId={id} />;
}

function ProductDetailsView({ productId }) {
  const {
    addToCart,
    isWishlisted,
    toggleWishlist,
    getProductById: getStoreProductById,
    registerProducts,
  } = useStore();
  const { notify } = useToast();
  const [fetchedProduct, setFetchedProduct] = useState(null);
  const product = getProductById(productId) || getStoreProductById(productId) || fetchedProduct;
  const sizes = product ? getProductSizes(product) : [];
  const [size, setSize] = useState(sizes.length ? sizes[0] : null);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [feedback, setFeedback] = useState('');
  const feedbackTimer = useRef(null);

  useEffect(() => {
    if (!productId.startsWith('db:')) return undefined;
    const [, category, id] = productId.split(':');
    let active = true;
    getBackendProduct(category, id)
      .then((row) => {
        if (!active) return;
        const mapped = toStoreProduct(category, row);
        setFetchedProduct(mapped);
        registerProducts([mapped]);
      })
      .catch(() => {});
    return () => { active = false; };
  }, [productId, registerProducts]);

  useEffect(() => () => clearTimeout(feedbackTimer.current), []);

  if (!product) {
    return (
      <section className="page">
        <div className="glass empty-state">
          <h2>Product not found</h2>
          <p>We could not find that item. It may have been removed from the catalogue.</p>
          <Link to="/products" className="btn btn--primary">
            Browse all products
          </Link>
        </div>
      </section>
    );
  }

  const discount = getDiscountPercent(product);
  const wishlisted = isWishlisted(product.id);

  const handleAddToCart = () => {
    addToCart(product.id, quantity, size);
    notify(`${product.name} added to your cart.`);
    setAdded(true);
    setFeedback(`Added ${quantity} × ${product.name}${size ? ` (${size})` : ''} to your cart.`);
    clearTimeout(feedbackTimer.current);
    feedbackTimer.current = setTimeout(() => {
      setAdded(false);
      setFeedback('');
    }, FEEDBACK_MS);
  };

  return (
    <section className="page product-details">
      <Link to="/products" className="product-details__back">
        <ArrowLeft size={16} />
        Back to products
      </Link>

      <div className="product-details__layout">
        <div className="product-details__media glass">
          <StoreImage src={product.image} alt={product.name} />
          {(product.isNew || discount > 0) && (
            <div className="product-details__badges" aria-label="Product highlights">
              {product.isNew && (
                <span className="product-details__badge">New arrival</span>
              )}
              {discount > 0 && (
                <span className="product-details__badge product-details__badge--offer">
                  Offer · {discount}% off
                </span>
              )}
            </div>
          )}
        </div>

        <div className="product-details__info">
          <span className="product-details__brand">{product.brand}</span>
          <h1 className="product-details__title">{product.name}</h1>

          <div className="product-details__rating">
            <span className="product-details__stars" aria-hidden="true">
              {RATING_STARS.map((star) => (
                <Star
                  key={star}
                  size={15}
                  className={star <= Math.round(product.rating) ? 'is-filled' : 'is-empty'}
                />
              ))}
            </span>
            <span className="product-details__rating-value">
              {product.rating.toFixed(1)} · {product.sold}+ sold
            </span>
          </div>

          <div className="product-details__prices">
            <span className="product-details__price">{formatPrice(product.price)}</span>
            {product.originalPrice && (
              <span className="product-details__price-original">
                {formatPrice(product.originalPrice)}
              </span>
            )}
            {discount > 0 && <span className="product-details__discount">Save {discount}%</span>}
          </div>

          <p className="product-details__description">{product.description}</p>

          {sizes.length > 0 && (
            <div className="product-details__option">
              <span className="product-details__option-label">Available sizes</span>
              <div className="product-details__sizes">
                {sizes.map((option) => (
                  <button
                    key={option}
                    type="button"
                    className={`product-details__size${option === size ? ' is-selected' : ''}`}
                    onClick={() => setSize(option)}
                    aria-pressed={option === size}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="product-details__option">
            <span className="product-details__option-label">Quantity</span>
            <div className="product-details__quantity">
              <button
                type="button"
                onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                aria-label="Decrease quantity"
                disabled={quantity <= 1}
              >
                <Minus size={16} />
              </button>
              <span className="product-details__quantity-value">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((value) => value + 1)}
                aria-label="Increase quantity"
              >
                <Plus size={16} />
              </button>
            </div>
          </div>

          <div className="product-details__actions">
            <button type="button" className="btn btn--primary" onClick={handleAddToCart}>
              {added ? <Check size={18} /> : <ShoppingCart size={18} />}
              {added ? 'Added to Cart' : 'Add to Cart'}
            </button>

            <button
              type="button"
              className={`btn btn--ghost${wishlisted ? ' is-active' : ''}`}
              onClick={() => toggleWishlist(product.id)}
              aria-pressed={wishlisted}
            >
              <Heart size={18} fill={wishlisted ? 'currentColor' : 'none'} />
              {wishlisted ? 'In Wishlist' : 'Add to Wishlist'}
            </button>
          </div>

          <p className="product-details__feedback" role="status">
            {feedback}
          </p>

          <ul className="product-details__meta">
            <li>
              <Truck size={16} />
              Free delivery on orders over ₹999
            </li>
            <li>
              <ShieldCheck size={16} />
              7-day easy returns
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}

export default ProductDetails;
