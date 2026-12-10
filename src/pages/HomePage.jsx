import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchAllProducts, fetchCategories } from '../lib/catalogApi';
import { getLowestPriceInfo } from '../lib/compareHelpers';
import ProductCard from '../components/ProductCard';
import MatchQuizModal from '../components/MatchQuizModal';

const POPULAR_MATCHUPS = [
  {
    title: 'Flagship Phone Showdown',
    slugs: ['apple-iphone-16-pro', 'samsung-galaxy-s25-ultra'],
  },
  {
    title: 'Value vs AI Camera',
    slugs: ['google-pixel-9-pro', 'oneplus-13'],
  },
  {
    title: 'Ultrabook Battle',
    slugs: ['apple-macbook-air-13-m4', 'dell-xps-13-lunar-lake'],
  },
  {
    title: 'Best ANC Headphones',
    slugs: ['bose-quietcomfort-ultra', 'sony-wh-1000xm5'],
  },
];

export default function HomePage() {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [quizOpen, setQuizOpen] = useState(false);

  useEffect(() => {
    fetchCategories().then(setCategories);
    fetchAllProducts().then(setProducts);
  }, []);

  const bySlug = new Map(products.map((p) => [p.slug, p]));

  const topDeals = [...products]
    .filter((p) => getLowestPriceInfo(p).discountPct > 0)
    .sort((a, b) => getLowestPriceInfo(b).discountPct - getLowestPriceInfo(a).discountPct)
    .slice(0, 4);

  return (
    <div className="container">
      <section className="hero">
        <span className="hero-badge">⚡ 22 Verified Tech Products • Live Spec & Price Matrix</span>
        <h1>Compare Specs, Real Prices & Value Before You Buy</h1>
        <p>
          Pick any 2 to 4 smartphones, laptops, or headphones to compare specifications side-by-side,
          spot key differences instantly, and track 90-day price history across stores.
        </p>
        <div className="hero-actions">
          <button type="button" className="btn btn-primary" onClick={() => setQuizOpen(true)}>
            ✨ Find Your Match Quiz
          </button>
          <Link to="/compare?products=apple-iphone-16-pro,samsung-galaxy-s25-ultra" className="btn btn-secondary">
            Sample Comparison: iPhone 16 Pro vs S25 Ultra
          </Link>
        </div>
      </section>

      <section className="section">
        <div className="section-header">
          <div>
            <h2 className="section-title">Browse by Category</h2>
            <p className="section-subtitle">Select any category to filter specs and queue items to compare.</p>
          </div>
        </div>
        <div className="category-grid">
          {categories.map((cat) => {
            const count = products.filter((p) => p.category_slug === cat.slug).length;
            return (
              <Link key={cat.slug} to={`/category/${cat.slug}`} className="category-card">
                <span className="category-icon">{cat.icon}</span>
                <h3>{cat.name}</h3>
                <p>{cat.description}</p>
                <span className="category-count">{count} models ready →</span>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="section">
        <div className="section-header">
          <div>
            <h2 className="section-title">Popular Side-by-Side Comparisons</h2>
            <p className="section-subtitle">Jump straight into a comparison—or customize with any product.</p>
          </div>
          <Link to="/compare" className="btn btn-ghost btn-sm">
            Build Custom Comparison →
          </Link>
        </div>

        <div className="matchup-grid">
          {POPULAR_MATCHUPS.map((m) => {
            const left = bySlug.get(m.slugs[0]);
            const right = bySlug.get(m.slugs[1]);
            if (!left || !right) return null;
            const url = `/compare?products=${[...m.slugs].sort().join(',')}`;
            return (
              <Link key={m.title} to={url} className="matchup-card">
                <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--accent)' }}>
                  {m.title}
                </span>
                <div className="matchup-vs">
                  <div className="matchup-side">
                    <img src={left.image_url} alt={left.name} />
                    <span className="matchup-side-name">{left.name}</span>
                  </div>
                  <span className="vs-pill">VS</span>
                  <div className="matchup-side">
                    <img src={right.image_url} alt={right.name} />
                    <span className="matchup-side-name">{right.name}</span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="section">
        <div className="section-header">
          <div>
            <h2 className="section-title">Top Price Drops Right Now</h2>
            <p className="section-subtitle">Click "+ Compare" on any two products to evaluate trade-offs.</p>
          </div>
        </div>
        <div className="product-grid">
          {topDeals.map((product) => (
            <ProductCard key={product.slug} product={product} />
          ))}
        </div>
      </section>

      <MatchQuizModal open={quizOpen} onClose={() => setQuizOpen(false)} products={products} />
    </div>
  );
}
