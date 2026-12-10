import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useCompare } from '../context/CompareContext';
import {
  createPriceAlert,
  fetchProductBySlug,
  fetchProductsByCategory,
} from '../lib/catalogApi';
import {
  formatPrice,
  getDefaultVariant,
  getLowestPriceInfo,
  getOverallScore,
  sortSlugsCanonical,
} from '../lib/compareHelpers';
import PriceTable from '../components/PriceTable';
import PriceHistoryChart from '../components/PriceHistoryChart';

export default function ProductDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user, setAuthModalOpen, isInCompare, toggleCompare } = useCompare();

  const [product, setProduct] = useState(null);
  const [alternatives, setAlternatives] = useState([]);
  const [selectedVariantId, setSelectedVariantId] = useState(null);
  const [targetDollars, setTargetDollars] = useState('');
  const [alertMsg, setAlertMsg] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setAlertMsg('');
    fetchProductBySlug(slug).then(async (found) => {
      if (!active) return;
      setProduct(found);
      if (found) {
        const defVar = getDefaultVariant(found);
        setSelectedVariantId(defVar?.id || null);
        const low = getLowestPriceInfo(found, defVar).priceCents;
        if (low) setTargetDollars(String(Math.round((low * 0.9) / 100)));

        const peers = await fetchProductsByCategory(found.category_slug);
        if (active) {
          setAlternatives(peers.filter((p) => p.slug !== found.slug).slice(0, 3));
        }
      }
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [slug]);

  const activeVariant = useMemo(() => {
    if (!product?.variants?.length) return null;
    return product.variants.find((v) => v.id === selectedVariantId) || product.variants[0];
  }, [product, selectedVariantId]);

  if (loading) {
    return (
      <div className="container" style={{ paddingTop: 32 }}>
        <p style={{ color: 'var(--text-muted)' }}>Loading product specifications...</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container" style={{ paddingTop: 32 }}>
        <h2>Product not found</h2>
        <Link to="/" className="btn btn-secondary">
          Back Home
        </Link>
      </div>
    );
  }

  const { priceCents, listings } = getLowestPriceInfo(product, activeVariant);
  const primaryHistory = listings.find((l) => l.history?.length)?.history || [];
  const overall = getOverallScore(product);
  const specList = Object.values(product.specs || {}).sort(
    (a, b) => (a.display_order || 0) - (b.display_order || 0)
  );

  async function handleAlertSubmit(e) {
    e.preventDefault();
    if (!user) {
      setAuthModalOpen(true);
      return;
    }
    try {
      const cents = Math.round(Number(targetDollars) * 100);
      await createPriceAlert(user.id, product.id, cents);
      setAlertMsg(`Alert active! We'll notify you if price drops below ${formatPrice(cents)}.`);
    } catch (err) {
      setAlertMsg(err.message);
    }
  }

  return (
    <div className="container" style={{ paddingTop: 24 }}>
      <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginBottom: 14 }}>
        <Link to="/">Home</Link> /{' '}
        <Link to={`/category/${product.category_slug}`}>{product.category_name}</Link> /{' '}
        <span>{product.name}</span>
      </div>

      <div className="detail-grid">
        <div>
          <div className="detail-image-box">
            <img src={product.image_url} alt={`${product.brand} ${product.name}`} />
          </div>

          <div className="surface-card" style={{ marginTop: 18 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h3 style={{ margin: 0, fontSize: '1.05rem' }}>SpecPulse Category Scores</h3>
              <span className="pill" style={{ fontFamily: 'var(--font-mono)', fontWeight: 800 }}>
                Overall {overall}/100
              </span>
            </div>
            <div className="score-list">
              {Object.entries(product.computed_scores || {}).map(([k, val]) => (
                <div key={k} className="score-item">
                  <div className="score-item-head">
                    <span>{k}</span>
                    <span style={{ fontFamily: 'var(--font-mono)' }}>{val}/100</span>
                  </div>
                  <div className="score-track">
                    <div className="score-fill" style={{ width: `${val}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div className="surface-card">
            <span className="product-brand">{product.brand}</span>
            <h1 style={{ margin: '4px 0 8px', fontSize: '1.85rem', lineHeight: 1.15 }}>
              {product.name}
            </h1>
            <p style={{ margin: '0 0 14px', color: 'var(--text-secondary)' }}>{product.tagline}</p>

            <div className="tag-row" style={{ marginBottom: 16 }}>
              {(product.best_for || []).map((tag) => (
                <span key={tag} className="pill">
                  {tag}
                </span>
              ))}
            </div>

            {product.variants?.length > 0 && (
              <div style={{ marginBottom: 16 }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)' }}>
                  Configuration:{' '}
                </span>
                <span style={{ fontSize: '0.88rem', fontWeight: 600 }}>
                  {activeVariant?.sku_label}
                </span>
              </div>
            )}

            <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '1.7rem', fontWeight: 800 }}>
                {formatPrice(priceCents)}
              </span>
              <button
                type="button"
                className={`btn ${isInCompare(product.slug) ? 'btn-compare-active' : 'btn-primary'}`}
                onClick={() => toggleCompare(product)}
              >
                {isInCompare(product.slug) ? '✓ In Compare Tray' : '+ Add to Compare'}
              </button>
              {alternatives[0] && (
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() =>
                    navigate(
                      `/compare?products=${sortSlugsCanonical([
                        product.slug,
                        alternatives[0].slug,
                      ]).join(',')}`
                    )
                  }
                >
                  Compare vs {alternatives[0].name}
                </button>
              )}
            </div>

            <div className="pros-cons-grid">
              <div className="pros-box">
                <h4>Pros</h4>
                <ul>
                  {(product.pros || []).map((pro, i) => (
                    <li key={i}>{pro}</li>
                  ))}
                </ul>
              </div>
              <div className="cons-box">
                <h4>Cons</h4>
                <ul>
                  {(product.cons || []).map((con, i) => (
                    <li key={i}>{con}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div className="surface-card">
            <h3 style={{ margin: '0 0 10px', fontSize: '1.05rem' }}>Live Retailer Prices</h3>
            <PriceTable listings={listings} />
          </div>

          <div className="surface-card">
            <PriceHistoryChart history={primaryHistory} currentPriceCents={priceCents} />
            <form
              onSubmit={handleAlertSubmit}
              style={{ display: 'flex', gap: 8, marginTop: 14, flexWrap: 'wrap', alignItems: 'center' }}
            >
              <input
                type="number"
                className="input-control"
                style={{ width: 150 }}
                value={targetDollars}
                onChange={(e) => setTargetDollars(e.target.value)}
                min={10}
                placeholder="Target $"
              />
              <button type="submit" className="btn btn-secondary btn-sm">
                🔔 Set Price Alert
              </button>
              {alertMsg && (
                <span style={{ fontSize: '0.82rem', color: 'var(--winner-text)' }}>{alertMsg}</span>
              )}
            </form>
          </div>
        </div>
      </div>

      <section className="section">
        <div className="surface-card">
          <h2 style={{ margin: '0 0 14px', fontSize: '1.2rem' }}>Full Specifications</h2>
          <table className="price-table">
            <tbody>
              {specList.map((s) => (
                <tr key={s.key}>
                  <td style={{ width: '38%', fontWeight: 600, color: 'var(--text-secondary)' }}>
                    {s.label}
                  </td>
                  <td>{s.raw_value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {alternatives.length > 0 && (
        <section className="section">
          <div className="section-header">
            <h2 className="section-title">Quick Compare With Alternatives</h2>
          </div>
          <div className="matchup-grid">
            {alternatives.map((alt) => {
              const slugs = sortSlugsCanonical([product.slug, alt.slug]);
              return (
                <Link
                  key={alt.slug}
                  to={`/compare?products=${slugs.join(',')}`}
                  className="matchup-card"
                >
                  <div className="matchup-vs">
                    <div className="matchup-side">
                      <img src={product.image_url} alt={product.name} />
                      <span className="matchup-side-name">{product.name}</span>
                    </div>
                    <span className="vs-pill">VS</span>
                    <div className="matchup-side">
                      <img src={alt.image_url} alt={alt.name} />
                      <span className="matchup-side-name">{alt.name}</span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
