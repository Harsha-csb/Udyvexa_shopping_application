import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import StoreImage from './StoreImage';

function CollectionBanner({ collection }) {
  return (
    <Link to={collection.path} className="collection-banner">
      <StoreImage
        className="collection-banner__media"
        src={collection.image}
        alt={collection.title}
        loading="lazy"
      />
      <span className="collection-banner__overlay" />
      <div className="collection-banner__body">
        <span className="collection-banner__tag">{collection.tag}</span>
        <h3 className="collection-banner__title">{collection.title}</h3>
        <p className="collection-banner__text">{collection.description}</p>
        <span className="collection-banner__cta">
          Shop Now
          <ArrowRight size={16} />
        </span>
      </div>
    </Link>
  );
}

export default CollectionBanner;
