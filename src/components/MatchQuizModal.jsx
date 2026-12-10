import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { formatPrice, getLowestPriceInfo, sortSlugsCanonical } from '../lib/compareHelpers';

const PRIORITIES = {
  smartphones: [
    { key: 'camera', label: 'Camera & Photography' },
    { key: 'battery', label: 'Long Battery Life' },
    { key: 'performance', label: 'Gaming & Raw Speed' },
    { key: 'value', label: 'Best Value for Money' },
  ],
  laptops: [
    { key: 'portability', label: 'Lightweight & Travel' },
    { key: 'battery', label: 'All-Day Battery Life' },
    { key: 'performance', label: 'Heavy Work / Gaming' },
    { key: 'value', label: 'Best Value for Money' },
  ],
  headphones: [
    { key: 'anc', label: 'Strongest Noise Canceling' },
    { key: 'sound', label: 'Audiophile Sound Quality' },
    { key: 'battery', label: 'Longest Battery Life' },
    { key: 'value', label: 'Best Value for Money' },
  ],
};

export default function MatchQuizModal({ open, onClose, products }) {
  const [category, setCategory] = useState('smartphones');
  const [maxBudgetCents, setMaxBudgetCents] = useState(12500000);
  const [priority, setPriority] = useState('value');
  const navigate = useNavigate();

  const matches = useMemo(() => {
    return (products || [])
      .filter((p) => p.category_slug === category)
      .filter((p) => {
        const price = getLowestPriceInfo(p).priceCents;
        return price != null && price <= maxBudgetCents;
      })
      .sort((a, b) => {
        const sa = a.computed_scores?.[priority] || 0;
        const sb = b.computed_scores?.[priority] || 0;
        return sb - sa;
      })
      .slice(0, 3);
  }, [products, category, maxBudgetCents, priority]);

  if (!open) return null;

  function handleCategoryChange(cat) {
    setCategory(cat);
    setPriority(PRIORITIES[cat][0].key);
    setMaxBudgetCents(cat === 'laptops' ? 20000000 : cat === 'headphones' ? 6000000 : 13000000);
  }

  function handleCompareMatches() {
    if (matches.length < 2) return;
    const slugs = sortSlugsCanonical(matches.map((m) => m.slug));
    onClose();
    navigate(`/compare?products=${slugs.join(',')}`);
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Find Your Best Match</h2>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose}>
            ✕
          </button>
        </div>

        <div className="form-field">
          <label>1. What are you shopping for?</label>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {[
              { slug: 'smartphones', label: '📱 Smartphones' },
              { slug: 'laptops', label: '💻 Laptops' },
              { slug: 'headphones', label: '🎧 Headphones' },
            ].map((c) => (
              <button
                key={c.slug}
                type="button"
                className={`toggle-pill ${category === c.slug ? 'active' : ''}`}
                onClick={() => handleCategoryChange(c.slug)}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>

        <div className="form-field">
          <label>
            2. Maximum Budget:{' '}
            <strong style={{ color: 'var(--accent)', fontFamily: 'var(--font-mono)' }}>
              {formatPrice(maxBudgetCents)}
            </strong>
          </label>
          <input
            type="range"
            className="range-input"
            min={1500000}
            max={category === 'laptops' ? 22000000 : category === 'headphones' ? 6500000 : 15000000}
            step={500000}
            value={maxBudgetCents}
            onChange={(e) => setMaxBudgetCents(Number(e.target.value))}
          />
        </div>

        <div className="form-field">
          <label>3. Top Priority</label>
          <select
            className="input-control"
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
          >
            {(PRIORITIES[category] || []).map((pr) => (
              <option key={pr.key} value={pr.key}>
                {pr.label}
              </option>
            ))}
          </select>
        </div>

        <div style={{ marginTop: 18 }}>
          <div style={{ fontSize: '0.85rem', fontWeight: 700, marginBottom: 8 }}>
            Top {matches.length} Matches:
          </div>
          {matches.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
              No models found under {formatPrice(maxBudgetCents)}. Increase your budget slider!
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {matches.map((m, idx) => (
                <div
                  key={m.slug}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: 10,
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border)',
                    background: 'var(--bg-page)',
                  }}
                >
                  <span style={{ fontWeight: 800, color: 'var(--accent)' }}>#{idx + 1}</span>
                  <img
                    src={m.image_url}
                    alt={m.name}
                    style={{ width: 40, height: 40, borderRadius: 6, objectFit: 'cover' }}
                  />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>
                      {m.brand} {m.name}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                      {priority} score: {m.computed_scores?.[priority] || 0}/100
                    </div>
                  </div>
                  <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700 }}>
                    {formatPrice(getLowestPriceInfo(m).priceCents)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div style={{ marginTop: 18, display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Close
          </button>
          <button
            type="button"
            className="btn btn-primary"
            disabled={matches.length < 2}
            onClick={handleCompareMatches}
          >
            Compare Top {matches.length} Side-by-Side
          </button>
        </div>
      </div>
    </div>
  );
}
