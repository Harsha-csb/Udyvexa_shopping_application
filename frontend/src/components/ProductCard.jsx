import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Heart, ShoppingCart, Star } from 'lucide-react';
import StoreImage from './StoreImage';
import { getDiscountPercent, getProductSizes } from '../data/products';
import { useStore } from '../context/store';
import useToast from '../context/useToast';
import { formatPrice } from '../services/currencyService';
import './ProductCard.css';

const RATING_STARS = [1, 2, 3, 4, 5];
const ADDED_FEEDBACK_MS = 1600;

function ProductCard({ product }) {
  const { addToCart, isWishlisted, toggleWishlist } = useStore();
  const { notify } = useToast();
  const [justAdded, setJustAdded] = useState(false);
  const feedbackTimer = useRef(null);

  const discount = getDiscountPercent(product);
  const filledStars = Math.round(product.rating);
  const wishlisted = isWishlisted(product.id);
  const detailsPath = `/product/${product.id}`;

  // Clear the "Added" feedback when the card unmounts.
  useEffect(() => () => clearTimeout(feedbackTimer.current), []);

  const handleAddToCart = () => {
    // Apparel is added in its first available size; details page allows choosing.
    const [defaultSize = null] = getProductSizes(product);
    addToCart(product.id, 1, defaultSize);
    notify(`${product.name} added to your cart.`);
    setJustAdded(true);
    clearTimeout(feedbackTimer.current);
    feedbackTimer.current = setTimeout(() => setJustAdded(false), ADDED_FEEDBACK_MS);
  };

  return (
    <article className="product-card glass">
      <div className="product-card__media">
        <Link to={detailsPath} className="product-card__media-link" tabIndex={-1} aria-hidden="true">
          <StoreImage src={product.image} alt={product.name} loading="lazy" />
        </Link>

        {(product.isNew || discount > 0) && (
          <div className="product-card__badges" aria-label="Product highlights">
            {product.isNew && (
              <span className="product-card__badge product-card__badge--new">New arrival</span>
            )}
            {discount > 0 && (
              <span className="product-card__badge product-card__badge--offer">
                Offer · {discount}% off
              </span>
            )}
          </div>
        )}

        <button
          type="button"
          className={`product-card__wishlist${wishlisted ? ' is-active' : ''}`}
          onClick={() => toggleWishlist(product.id)}
          aria-label={wishlisted ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
          aria-pressed={wishlisted}
        >
          <Heart size={16} fill={wishlisted ? 'currentColor' : 'none'} />
        </button>
      </div>

      <div className="product-card__body">
        <span className="product-card__brand">{product.brand}</span>
        <h3 className="product-card__name">
          <Link to={detailsPath}>{product.name}</Link>
        </h3>

        <div className="product-card__rating">
          <span className="product-card__stars" aria-hidden="true">
            {RATING_STARS.map((star) => (
              <Star key={star} size={14} className={star <= filledStars ? 'is-filled' : 'is-empty'} />
            ))}
          </span>
          <span className="product-card__rating-value">{product.rating.toFixed(1)}</span>
        </div>

        <div className="product-card__prices">
          <span className="product-card__price">{formatPrice(product.price)}</span>
          {product.originalPrice && (
            <span className="product-card__price-original">{formatPrice(product.originalPrice)}</span>
          )}
        </div>

        <button
          type="button"
          className={`product-card__add${justAdded ? ' is-added' : ''}`}
          onClick={handleAddToCart}
        >
          {justAdded ? <Check size={16} /> : <ShoppingCart size={16} />}
          {justAdded ? 'Added to Cart' : 'Add to Cart'}
        </button>
      </div>
    </article>
  );
}

export default ProductCard;
