import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useCompare } from '../context/CompareContext';
import {
  fetchAllProducts,
  fetchSpecDefinitions,
  saveComparison,
} from '../lib/catalogApi';
import { sortSlugsCanonical } from '../lib/compareHelpers';
import SpecMatrix from '../components/SpecMatrix';

export default function ComparePage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { trayItems, user, setAuthModalOpen } = useCompare();

  const [allCatalog, setAllCatalog] = useState([]);
  const [specDefs, setSpecDefs] = useState([]);
  const [saveMessage, setSaveMessage] = useState('');
  const [loading, setLoading] = useState(true);

  const rawParam = searchParams.get('products');
  const activeSlugs = useMemo(() => {
    if (rawParam) {
      return rawParam
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 4);
    }
    return trayItems.map((i) => i.slug).slice(0, 4);
  }, [rawParam, trayItems]);

  useEffect(() => {
    fetchAllProducts().then((prods) => {
      setAllCatalog(prods);
      setLoading(false);
    });
  }, []);

  const comparedProducts = useMemo(() => {
    const bySlug = new Map(allCatalog.map((p) => [p.slug, p]));
    return activeSlugs.map((s) => bySlug.get(s)).filter(Boolean);
  }, [allCatalog, activeSlugs]);

  useEffect(() => {
    const cats = [...new Set(comparedProducts.map((p) => p.category_slug))];
    if (cats.length === 1) {
      fetchSpecDefinitions(cats[0]).then(setSpecDefs);
    } else {
      setSpecDefs([]);
    }
  }, [comparedProducts]);

  function updateSlugs(nextSlugs) {
    const sorted = sortSlugsCanonical(nextSlugs).slice(0, 4);
    if (sorted.length === 0) {
      navigate('/compare', { replace: true });
    } else {
      navigate(`/compare?products=${sorted.join(',')}`, { replace: true });
    }
  }

  function handleRemoveSlug(slug) {
    updateSlugs(activeSlugs.filter((s) => s !== slug));
  }

  function handleAddSlug(slug) {
    if (!slug || activeSlugs.includes(slug)) return;
    updateSlugs([...activeSlugs, slug]);
  }

  async function handleSaveComparison() {
    if (!user) {
      setAuthModalOpen(true);
      return;
    }
    if (comparedProducts.length < 2) return;
    const title = comparedProducts.map((p) => p.name).join(' vs ');
    try {
      await saveComparison(
        user.id,
        title,
        comparedProducts.map((p) => p.slug)
      );
      setSaveMessage('Saved to your account!');
    } catch (err) {
      setSaveMessage(err.message);
    }
  }

  function handleCopyLink() {
    navigator.clipboard?.writeText(window.location.href);
    setSaveMessage('Comparison link copied!');
    setTimeout(() => setSaveMessage(''), 2500);
  }

  return (
    <div className="container" style={{ paddingTop: 28 }}>
      <div className="section-header">
        <div>
          <h1 className="section-title" style={{ fontSize: '1.8rem' }}>
            Side-by-Side Comparison
          </h1>
          <p className="section-subtitle">
            {comparedProducts.length >= 2
              ? comparedProducts.map((p) => `${p.brand} ${p.name}`).join(' vs ')
              : 'Pick any 2 to 4 products below to compare specs, prices, and trade-offs.'}
          </p>
        </div>

        {comparedProducts.length >= 2 && (
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            <button type="button" className="btn btn-secondary btn-sm" onClick={handleCopyLink}>
              🔗 Share Link
            </button>
            <button type="button" className="btn btn-primary btn-sm" onClick={handleSaveComparison}>
              ★ Save Comparison
            </button>
          </div>
        )}
      </div>

      {saveMessage && (
        <div className="pros-box" style={{ marginBottom: 14, fontSize: '0.86rem' }}>
          {saveMessage}
        </div>
      )}

      {loading ? (
        <p style={{ color: 'var(--text-muted)' }}>Loading products...</p>
      ) : comparedProducts.length === 0 ? (
        <div className="surface-card" style={{ maxWidth: 640, margin: '20px auto' }}>
          <h3 style={{ marginTop: 0 }}>Start a Custom Comparison</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Select your first product below—or browse any category and click <strong>+ Compare</strong>.
          </p>
          <select
            className="input-control"
            value=""
            onChange={(e) => handleAddSlug(e.target.value)}
          >
            <option value="">Choose first product...</option>
            {allCatalog.map((p) => (
              <option key={p.slug} value={p.slug}>
                {p.brand} {p.name} ({p.category_name})
              </option>
            ))}
          </select>
        </div>
      ) : (
        <SpecMatrix
          products={comparedProducts}
          specDefs={specDefs}
          allCatalog={allCatalog}
          onRemoveProduct={handleRemoveSlug}
          onAddProductSlug={handleAddSlug}
        />
      )}
    </div>
  );
}
