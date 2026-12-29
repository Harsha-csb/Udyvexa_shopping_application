import { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  Briefcase,
  Dumbbell,
  Footprints,
  Gem,
  Glasses,
  Heart,
  Laptop,
  LayoutDashboard,
  Menu,
  Pin,
  PinOff,
  Shirt,
  ShoppingBag,
  Sparkles,
  Watch,
  X,
} from 'lucide-react';
import { categories } from '../data/categories';
import logo from '../../image/udyvexa-mark-CN-7IlFo.png';
import './Sidebar.css';

const categoryIcons = {
  Footprints,
  Shirt,
  Glasses,
  Sparkles,
  Watch,
  Gem,
  Heart,
  Laptop,
  Briefcase,
  Dumbbell,
};

const navItems = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/products', label: 'All Products', icon: ShoppingBag },
  ...categories.map(({ path, label, icon }) => ({
    to: path,
    label,
    icon: categoryIcons[icon] ?? ShoppingBag,
  })),
];

const linkClassName = ({ isActive }) => `sidebar__link${isActive ? ' is-active' : ''}`;

/**
 * Desktop : narrow rail that auto-expands on hover and collapses on leave.
 *           The pin button locks it open until it is clicked again.
 * Mobile  : off-canvas drawer opened from the hamburger (no hover behaviour).
 *
 * Props: isExpanded, isPinned, onTogglePin, onMouseEnter, onMouseLeave
 */
function Sidebar({ isExpanded, isPinned, onTogglePin, onMouseEnter, onMouseLeave }) {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const closeDrawer = () => setIsDrawerOpen(false);

  // Close the mobile drawer with the Escape key.
  useEffect(() => {
    if (!isDrawerOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setIsDrawerOpen(false);
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isDrawerOpen]);

  const sidebarClassName = [
    'sidebar',
    isExpanded ? 'is-expanded' : 'is-collapsed',
    isPinned ? 'is-pinned' : '',
    isDrawerOpen ? 'is-drawer-open' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <>
      <button
        type="button"
        className="sidebar__drawer-toggle"
        onClick={() => setIsDrawerOpen(true)}
        aria-label="Open navigation menu"
        aria-expanded={isDrawerOpen}
      >
        <Menu size={20} />
      </button>

      <div
        className={`sidebar__backdrop${isDrawerOpen ? ' is-visible' : ''}`}
        onClick={closeDrawer}
        aria-hidden="true"
      />

      <aside
        className={sidebarClassName}
        aria-label="UDYVEXA navigation"
        onMouseEnter={onMouseEnter}
        onMouseLeave={onMouseLeave}
      >
        <div className="sidebar__header">
          <NavLink to="/" end className="sidebar__brand" onClick={closeDrawer}>
            <img className="sidebar__logo" src={logo} alt="UDYVEXA logo" />
            <span className="sidebar__brand-text">
              <span className="sidebar__brand-name">UDYVEXA</span>
              <span className="sidebar__tagline">Shop smarter, live better</span>
            </span>
          </NavLink>

          <button
            type="button"
            className={`sidebar__pin${isPinned ? ' is-active' : ''}`}
            onClick={onTogglePin}
            data-label={isPinned ? 'Turn off pin' : 'Pin sidebar open'}
            aria-label={isPinned ? 'Unpin sidebar and restore hover behaviour' : 'Pin sidebar open'}
            aria-pressed={isPinned}
          >
            {isPinned ? <PinOff size={16} /> : <Pin size={16} />}
          </button>

          <button
            type="button"
            className="sidebar__close"
            onClick={closeDrawer}
            aria-label="Close navigation menu"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar__nav">
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={linkClassName}
              data-label={label}
              onClick={closeDrawer}
            >
              <Icon size={19} className="sidebar__link-icon" />
              <span className="sidebar__link-label">{label}</span>
            </NavLink>
          ))}
        </nav>
      </aside>
    </>
  );
}

export default Sidebar;
