import { useState } from 'react';
import type { ReactNode } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useFleetStats } from '../hooks/useFleetStats';

/**
 * Props for the Layout shell component.
 */
interface LayoutProps {
  /** Page content rendered inside the main container. */
  children: ReactNode;
}

/**
 * Heritage motorsport logbook application shell with brand header, gauge, and navigation bar.
 *
 * @param o_props Component props.
 * @returns Rendered layout element.
 */
export function Layout(o_props: LayoutProps) {
  const o_stats = useFleetStats();
  const navigate = useNavigate();
  const [text_quick_search, setQuickSearch] = useState<string>('');

  const handleQuickSearchSubmit = (o_event: React.FormEvent): void => {
    o_event.preventDefault();
    const text_trimmed = text_quick_search.trim();
    if (text_trimmed) {
      navigate(`/cars?search=${encodeURIComponent(text_trimmed)}`);
    } else {
      navigate('/cars');
    }
  };

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-header-top">
          <div className="brand-block">
            <svg
              className="brand-gear"
              width="42"
              height="42"
              viewBox="0 0 48 48"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <circle cx="24" cy="24" r="18" stroke="#22292b" strokeWidth="3.5" />
              <circle cx="24" cy="24" r="10" stroke="#22292b" strokeWidth="2.5" />
              <circle cx="24" cy="24" r="3.5" fill="#22292b" />
              <path
                d="M24 2v8M24 38v8M2 24h8M38 24h8M8.4 8.4l5.7 5.7M33.9 33.9l5.7 5.7M39.6 8.4l-5.7 5.7M14.1 33.9l-5.7 5.7"
                stroke="#22292b"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </svg>
            <div>
              <div className="brand-title">AutoNexus</div>
              <div className="brand-subtitle">HERITAGE FLEET &amp; DEALER LOG</div>
            </div>
          </div>

          <div className="stats-gauge riveted" aria-label="Fleet summary">
            <div className="stats-gauge-text">
              {o_stats.i_dealers_count} Dealers • {o_stats.i_cars_count} Cars in stock
            </div>
            <div className="stats-gauge-bar">
              <div
                className="stats-gauge-fill"
                style={{ width: `${o_stats.i_fill_percent}%` }}
              />
            </div>
          </div>
        </div>

        <div className="app-nav-bar">
          <div className="nav-stripe-cap" aria-hidden="true" />
          <div className="app-nav-inner">
            <nav className="app-nav" aria-label="Main navigation">
              <NavLink
                to="/cars"
                className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
              >
                ALL CARS
              </NavLink>
              <NavLink
                to="/dealers"
                className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
              >
                DEALER NETWORK
              </NavLink>
              <NavLink
                to="/manufacturers"
                className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
              >
                MANUFACTURERS
              </NavLink>
            </nav>

            <form className="header-search-form" onSubmit={handleQuickSearchSubmit}>
              <input
                type="text"
                className="header-search-input"
                placeholder="SEARCH CHASSIS LOG..."
                value={text_quick_search}
                onChange={(o_e) => setQuickSearch(o_e.target.value)}
                aria-label="Search chassis log"
              />
            </form>
          </div>
          <div className="nav-stripe-cap" aria-hidden="true" />
        </div>
      </header>

      <main className="app-main">{o_props.children}</main>
    </div>
  );
}
