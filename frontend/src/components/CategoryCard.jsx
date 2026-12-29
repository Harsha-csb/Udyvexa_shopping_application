import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import StoreImage from './StoreImage';

function CategoryCard({ category, tabIndex }) {
  return (
    <Link to={category.path} className="category-card glass" tabIndex={tabIndex}>
      <StoreImage className="category-card__media" src={category.image} alt={category.label} loading="lazy" />
      <span className="category-card__overlay" />
      <div className="category-card__body">
        <span className="category-card__name">{category.label}</span>
        <span className="category-card__cta">
          Shop now
          <ArrowRight size={14} />
        </span>
      </div>
    </Link>
  );
}

export default CategoryCard;
