import { Link } from 'react-router-dom';
import { useCompare } from '../context/CompareContext';
import { formatPrice, getLowestPriceInfo, getOverallScore } from '../lib/compareHelpers';

export default function ProductCard({ product }) {
  const { isInCompare, toggleCompare } = useCompare();
  const inCompare = isInCompare(product.slug);
  const { priceCents, originalPriceCents, discountPct, retailerName } = getLowestPriceInfo(product);
  const score = getOverallScore(product);

  return (
    <article className="product-card">
      <Link to={`/product/${product.slug}`} className="product-card-img-wrap">
        <img src={product.image_url} alt={`${product.brand} ${product.name}`} loading="lazy" />
        {discountPct >= 5 && (
          <span className="discount-badge-float">-{discountPct}%</span>
        )}
        {score > 0 && <span className="score-badge-float">{score}/100</span>}
      </Link>

      <div className="product-card-body">
        <span className="product-brand">{product.brand}</span>
        <Link to={`/product/${product.slug}`}>
          <h3 className="product-title">{product.name}</h3>
        </Link>
        <p className="product-tagline">{product.tagline}</p>

        <div className="tag-row">
          {(product.best_for || []).slice(0, 2).map((tag) => (
            <span key={tag} className="pill">
              {tag}
            </span>
          ))}
        </div>

        <div className="product-card-footer">
          <div className="price-block">
            <span className="price-current">{formatPrice(priceCents)}</span>
            {originalPriceCents > priceCents ? (
              <span className="price-old">{formatPrice(originalPriceCents)}</span>
            ) : (
              <span style={{ fontSize: '0.73rem', color: 'var(--text-muted)' }}>
                at {retailerName}
              </span>
            )}
          </div>

          <button
            type="button"
            className={`btn btn-sm ${inCompare ? 'btn-compare-active' : 'btn-secondary'}`}
            onClick={() => toggleCompare(product)}
          >
            {inCompare ? '✓ Added' : '+ Compare'}
          </button>
        </div>
      </div>
    </article>
  );
}
