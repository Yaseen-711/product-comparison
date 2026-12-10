import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  analyzeSpecRow,
  formatPrice,
  getDefaultVariant,
  getLowestPriceInfo,
  getOverallScore,
} from '../lib/compareHelpers';

export default function SpecMatrix({
  products,
  specDefs,
  allCatalog,
  onRemoveProduct,
  onAddProductSlug,
}) {
  const [highlightDiffs, setHighlightDiffs] = useState(true);
  const [hideIdentical, setHideIdentical] = useState(false);
  const [selectedAddSlug, setSelectedAddSlug] = useState('');

  const uniqueCategories = useMemo(
    () => [...new Set(products.map((p) => p.category_slug))],
    [products]
  );

  // Merge spec defs if products span multiple categories or use active category defs
  const mergedSpecDefs = useMemo(() => {
    if (specDefs?.length) return specDefs;
    const seen = new Map();
    for (const p of products) {
      for (const [key, spec] of Object.entries(p.specs || {})) {
        if (!seen.has(key)) seen.set(key, spec);
      }
    }
    return [...seen.values()].sort((a, b) => (a.display_order || 0) - (b.display_order || 0));
  }, [specDefs, products]);

  const groupedSpecs = useMemo(() => {
    const groups = new Map();
    for (const def of mergedSpecDefs) {
      if (!groups.has(def.group_name)) groups.set(def.group_name, []);
      groups.get(def.group_name).push(def);
    }
    return [...groups.entries()];
  }, [mergedSpecDefs]);

  const lowestPrices = products.map((p) => getLowestPriceInfo(p).priceCents);
  const validPrices = lowestPrices.filter((n) => n != null);
  const minPrice = validPrices.length > 1 ? Math.min(...validPrices) : null;

  const overallScores = products.map((p) => getOverallScore(p));
  const maxScore = overallScores.length > 1 ? Math.max(...overallScores) : null;

  const availableToAdd = useMemo(() => {
    const chosenSlugs = new Set(products.map((p) => p.slug));
    const preferredCat = uniqueCategories.length === 1 ? uniqueCategories[0] : null;
    return (allCatalog || [])
      .filter((p) => !chosenSlugs.has(p.slug))
      .sort((a, b) => {
        if (preferredCat) {
          const aMatch = a.category_slug === preferredCat ? 0 : 1;
          const bMatch = b.category_slug === preferredCat ? 0 : 1;
          if (aMatch !== bMatch) return aMatch - bMatch;
        }
        return `${a.brand} ${a.name}`.localeCompare(`${b.brand} ${b.name}`);
      });
  }, [allCatalog, products, uniqueCategories]);

  const showAddSlot = products.length < 4 && availableToAdd.length > 0;

  return (
    <div>
      {uniqueCategories.length > 1 && (
        <div className="warning-banner">
          <strong>Mixed Categories:</strong> You are comparing products from different categories (
          {uniqueCategories.join(', ')}). Some category-specific specs may show <code>—</code>.
        </div>
      )}

      <div className="compare-controls">
        <div className="toggle-group">
          <button
            type="button"
            className={`toggle-pill ${highlightDiffs ? 'active' : ''}`}
            onClick={() => setHighlightDiffs((v) => !v)}
          >
            <span>{highlightDiffs ? '✓' : '○'}</span>
            Highlight Differences
          </button>

          <button
            type="button"
            className={`toggle-pill ${hideIdentical ? 'active' : ''}`}
            onClick={() => setHideIdentical((v) => !v)}
          >
            <span>{hideIdentical ? '✓' : '○'}</span>
            Hide Identical Specs
          </button>
        </div>

        <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
          Comparing {products.length} of 4 max products
        </span>
      </div>

      <div className="matrix-scroll">
        <table className="spec-matrix">
          <thead>
            <tr>
              <th className="col-label">Product Overview</th>
              {products.map((product) => {
                const { priceCents, retailerName } = getLowestPriceInfo(product);
                const variant = getDefaultVariant(product);
                return (
                  <th key={product.slug}>
                    <div className="compare-head-card">
                      <div className="compare-head-top">
                        <span className="product-brand">{product.brand}</span>
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          style={{ padding: '2px 7px' }}
                          onClick={() => onRemoveProduct(product.slug)}
                          title="Remove from comparison"
                        >
                          ✕
                        </button>
                      </div>
                      <Link to={`/product/${product.slug}`}>
                        <img
                          src={product.image_url}
                          alt={product.name}
                          className="compare-head-img"
                        />
                      </Link>
                      <Link to={`/product/${product.slug}`} className="compare-head-title">
                        {product.name}
                      </Link>
                      <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                        {variant?.sku_label || 'Base model'}
                      </div>
                      <div className="compare-head-price">
                        {formatPrice(priceCents)}{' '}
                        <span style={{ fontSize: '0.74rem', fontWeight: 500, color: 'var(--text-muted)' }}>
                          ({retailerName})
                        </span>
                      </div>
                    </div>
                  </th>
                );
              })}

              {showAddSlot && (
                <th>
                  <div className="add-slot-box">
                    <span style={{ fontSize: '0.84rem', fontWeight: 700 }}>
                      + Add Product
                    </span>
                    <select
                      className="input-control"
                      value={selectedAddSlug}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (val) {
                          onAddProductSlug(val);
                          setSelectedAddSlug('');
                        }
                      }}
                    >
                      <option value="">Choose model to compare...</option>
                      {availableToAdd.map((item) => (
                        <option key={item.slug} value={item.slug}>
                          {item.brand} {item.name} ({item.category_name})
                        </option>
                      ))}
                    </select>
                  </div>
                </th>
              )}
            </tr>
          </thead>

          <tbody>
            {/* Price & Overall Score Summary */}
            <tr className="matrix-group-row">
              <td colSpan={products.length + (showAddSlot ? 2 : 1)}>
                Price & Overall Rating
              </td>
            </tr>

            <tr>
              <td className="col-label">Lowest Price</td>
              {products.map((p, idx) => {
                const price = lowestPrices[idx];
                const isBest =
                  minPrice != null &&
                  price === minPrice &&
                  validPrices.some((v) => v !== minPrice);
                return (
                  <td key={p.slug} className={isBest ? 'spec-cell-winner' : ''}>
                    <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700 }}>
                      {formatPrice(price)}
                    </span>
                    {isBest && <span className="winner-tag">Lowest</span>}
                  </td>
                );
              })}
              {showAddSlot && <td />}
            </tr>

            <tr>
              <td className="col-label">CompareKart Score</td>
              {products.map((p, idx) => {
                const sc = overallScores[idx];
                const isBest =
                  maxScore != null &&
                  sc === maxScore &&
                  overallScores.some((v) => v !== maxScore);
                return (
                  <td key={p.slug} className={isBest ? 'spec-cell-winner' : ''}>
                    <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700 }}>
                      {sc} / 100
                    </span>
                    {isBest && <span className="winner-tag">Top Rated</span>}
                  </td>
                );
              })}
              {showAddSlot && <td />}
            </tr>

            <tr>
              <td className="col-label">Best For</td>
              {products.map((p) => (
                <td key={p.slug}>
                  <div className="tag-row">
                    {(p.best_for || []).map((tag) => (
                      <span key={tag} className="pill">
                        {tag}
                      </span>
                    ))}
                  </div>
                </td>
              ))}
              {showAddSlot && <td />}
            </tr>

            {/* Category Spec Groups */}
            {groupedSpecs.map(([groupName, defs]) => {
              const visibleDefs = defs.filter((def) => {
                const { hasDifference } = analyzeSpecRow(def, products);
                return !hideIdentical || hasDifference;
              });

              if (!visibleDefs.length) return null;

              return (
                <GroupRows
                  key={groupName}
                  groupName={groupName}
                  defs={visibleDefs}
                  products={products}
                  highlightDiffs={highlightDiffs}
                  showAddSlot={showAddSlot}
                />
              );
            })}

            {/* Pros & Cons Row */}
            <tr className="matrix-group-row">
              <td colSpan={products.length + (showAddSlot ? 2 : 1)}>
                Key Trade-Offs (Pros & Cons)
              </td>
            </tr>
            <tr>
              <td className="col-label">Pros</td>
              {products.map((p) => (
                <td key={p.slug}>
                  <ul style={{ margin: 0, paddingLeft: 16, fontSize: '0.84rem', color: 'var(--winner-text)' }}>
                    {(p.pros || []).map((pro, i) => (
                      <li key={i} style={{ marginBottom: 4 }}>
                        {pro}
                      </li>
                    ))}
                  </ul>
                </td>
              ))}
              {showAddSlot && <td />}
            </tr>
            <tr>
              <td className="col-label">Cons</td>
              {products.map((p) => (
                <td key={p.slug}>
                  <ul style={{ margin: 0, paddingLeft: 16, fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                    {(p.cons || []).map((con, i) => (
                      <li key={i} style={{ marginBottom: 4 }}>
                        {con}
                      </li>
                    ))}
                  </ul>
                </td>
              ))}
              {showAddSlot && <td />}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}

function GroupRows({ groupName, defs, products, highlightDiffs, showAddSlot }) {
  return (
    <>
      <tr className="matrix-group-row">
        <td colSpan={products.length + (showAddSlot ? 2 : 1)}>{groupName}</td>
      </tr>
      {defs.map((def) => {
        const { hasDifference, winnerIds } = analyzeSpecRow(def, products);
        const rowClass = highlightDiffs && hasDifference ? 'matrix-row-diff' : '';
        return (
          <tr key={def.key} className={rowClass}>
            <td className="col-label">{def.label}</td>
            {products.map((product) => {
              const val = product.specs?.[def.key]?.raw_value ?? '—';
              const isWinner = winnerIds.includes(product.id);
              return (
                <td key={product.slug} className={isWinner ? 'spec-cell-winner' : ''}>
                  <span>{val}</span>
                  {isWinner && <span className="winner-tag">Best</span>}
                </td>
              );
            })}
            {showAddSlot && <td />}
          </tr>
        );
      })}
    </>
  );
}
