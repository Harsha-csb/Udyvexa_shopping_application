import CategoryCard from '../components/CategoryCard';
import CollectionBanner from '../components/CollectionBanner';
import HeroBanner from '../components/HeroBanner';
import SectionHeading from '../components/SectionHeading';
import { categories } from '../data/categories';
import { collections } from '../data/collections';
import '../styles/dashboard.css';

// The carousel list is rendered twice so the CSS marquee can loop seamlessly:
// translating the track by -50% lands exactly on the start of the second copy.
const carouselItems = [...categories, ...categories];

function Dashboard() {
  return (
    <div className="dashboard">
      <HeroBanner />

      <section className="dashboard__section" id="collections">
        <SectionHeading
          eyebrow="Shop by category"
          title="Explore Our Collections"
          description="Ten curated departments, from footwear and fashion to skincare and everyday tech."
        />
        <div className="carousel">
          <div className="carousel__track">
            {carouselItems.map((category, index) => {
              // The second half only exists to make the loop seamless, so it is
              // hidden from assistive tech and removed from the tab order.
              const isDuplicate = index >= categories.length;

              return (
                <div
                  className="carousel__item"
                  key={`${category.key}-${index}`}
                  aria-hidden={isDuplicate || undefined}
                >
                  <CategoryCard category={category} tabIndex={isDuplicate ? -1 : undefined} />
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="dashboard__section">
        <SectionHeading
          eyebrow="Curated edits"
          title="Shop by Collection"
          description="Hand-picked edits to help you build the look you want."
        />
        <div className="collection-grid">
          {collections.map((collection) => (
            <CollectionBanner key={collection.id} collection={collection} />
          ))}
        </div>
      </section>

    </div>
  );
}

export default Dashboard;
