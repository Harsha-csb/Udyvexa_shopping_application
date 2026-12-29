import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

/**
 * Shared section header for the homepage sections.
 * `linkTo` is optional and renders a "View all" action.
 */
function SectionHeading({ eyebrow, title, description, linkTo, linkLabel = 'View all' }) {
  return (
    <div className="section-heading">
      <div className="section-heading__text">
        {eyebrow && <span className="section-heading__eyebrow">{eyebrow}</span>}
        <h2 className="section-heading__title">{title}</h2>
        {description && <p className="section-heading__description">{description}</p>}
      </div>

      {linkTo && (
        <Link to={linkTo} className="section-heading__link">
          {linkLabel}
          <ArrowRight size={16} />
        </Link>
      )}
    </div>
  );
}

export default SectionHeading;
