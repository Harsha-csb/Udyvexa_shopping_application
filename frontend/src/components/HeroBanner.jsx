import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles } from 'lucide-react';
import StoreImage from './StoreImage';
import { createImageUrl } from '../services/imageService';

const heroImage = createImageUrl(
  'fashion shopping scene with clothing racks, sneakers and bags in a modern store, cinematic lighting',
  'landscape_16_9'
);

function HeroBanner() {
  return (
    <section className="hero">
      <StoreImage className="hero__bg" src={heroImage} alt="" aria-hidden="true" />
      <span className="hero__veil" />

      <div className="hero__content">
        <span className="hero__eyebrow">
          <Sparkles size={15} />
          Welcome to UDYVEXA
        </span>

        <h1 className="hero__title">Discover Your Style. Shop Your Favorites.</h1>

        <p className="hero__text">
          Explore the latest trends in footwear, fashion, eyewear, skincare and lifestyle products.
          Find everything you love in one place.
        </p>

        <div className="hero__actions">
          <Link to="/products" className="hero__button hero__button--primary">
            Shop Now
            <ArrowRight size={18} />
          </Link>
          <a href="#collections" className="hero__button hero__button--ghost">
            Explore Collections
          </a>
        </div>
      </div>
    </section>
  );
}

export default HeroBanner;
