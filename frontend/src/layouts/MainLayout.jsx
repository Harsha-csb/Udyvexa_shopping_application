import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Footer from '../components/Footer';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';

const DESKTOP_QUERY = '(min-width: 769px)';

const isDesktopViewport = () =>
  typeof window !== 'undefined' && window.matchMedia(DESKTOP_QUERY).matches;

function MainLayout() {
  // The sidebar starts narrow. Entering it expands the rail; leaving it collapses.
  // Pinning locks it open until the pin is clicked again.
  const [isPinned, setIsPinned] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const isExpanded = isPinned || isHovered;

  // Hover-to-expand is a desktop-only behaviour; mobile uses the drawer instead.
  const handleMouseEnter = () => {
    if (isDesktopViewport()) setIsHovered(true);
  };

  const handleMouseLeave = () => setIsHovered(false);

  return (
    <div className="app-shell" data-sidebar={isExpanded ? 'expanded' : 'collapsed'}>
      <Sidebar
        isExpanded={isExpanded}
        isPinned={isPinned}
        onTogglePin={() => setIsPinned((value) => !value)}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      />

      <div className="app-main">
        <Navbar />
        <main className="app-content">
          <Outlet />
        </main>
        <Footer />
      </div>
    </div>
  );
}

export default MainLayout;
