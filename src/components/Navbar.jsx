import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useCompare } from '../context/CompareContext';
import { searchProducts } from '../lib/catalogApi';
import { formatPrice, getLowestPriceInfo } from '../lib/compareHelpers';

export default function Navbar() {
  const { theme, toggleTheme, user, setAuthModalOpen, signOut, trayItems } = useCompare();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    if (!query.trim()) {
      setResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      const found = await searchProducts(query);
      if (active) {
        setResults(found);
        setOpen(true);
      }
    }, 150);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query]);

  useEffect(() => {
    function handleOutside(e) {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const compareHref =
    trayItems.length >= 2
      ? `/compare?products=${trayItems.map((t) => t.slug).sort().join(',')}`
      : '/compare';

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand-logo">
          <span className="brand-mark">SP</span>
          <span>SpecPulse</span>
        </Link>

        <div className="nav-search-wrap" ref={wrapRef}>
          <span className="nav-search-icon">🔍</span>
          <input
            type="search"
            className="nav-search-input"
            placeholder="Search phones, laptops, headphones..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => results.length && setOpen(true)}
          />
          {open && results.length > 0 && (
            <div className="search-dropdown">
              {results.map((item) => {
                const { priceCents } = getLowestPriceInfo(item);
                return (
                  <div
                    key={item.slug}
                    className="search-result-item"
                    onClick={() => {
                      setOpen(false);
                      setQuery('');
                      navigate(`/product/${item.slug}`);
                    }}
                  >
                    <img
                      src={item.image_url}
                      alt={item.name}
                      className="search-result-thumb"
                    />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>
                        {item.brand} {item.name}
                      </div>
                      <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                        {item.category_name}
                      </div>
                    </div>
                    <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: '0.84rem' }}>
                      {formatPrice(priceCents)}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <nav className="nav-links">
          <NavLink to="/category/smartphones" className="nav-link hide-mobile">
            Phones
          </NavLink>
          <NavLink to="/category/laptops" className="nav-link hide-mobile">
            Laptops
          </NavLink>
          <NavLink to="/category/headphones" className="nav-link hide-mobile">
            Audio
          </NavLink>
          <NavLink to={compareHref} className="nav-link">
            Compare {trayItems.length > 0 ? `(${trayItems.length})` : ''}
          </NavLink>
          <NavLink to="/saved" className="nav-link hide-mobile">
            Saved
          </NavLink>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={toggleTheme}
            title="Toggle Light / Dark Theme"
          >
            {theme === 'light' ? '🌙' : '☀️'}
          </button>
          {user ? (
            <button type="button" className="btn btn-secondary btn-sm" onClick={signOut}>
              Sign Out
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => setAuthModalOpen(true)}
            >
              Sign In
            </button>
          )}
        </nav>
      </div>
    </header>
  );
}
