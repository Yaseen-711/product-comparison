import { Link } from 'react-router-dom';
import { useCompare } from '../context/CompareContext';
import { formatPrice } from '../lib/compareHelpers';

export default function SavedPage() {
  const {
    savedComparisons,
    removeSavedComparisonLocal,
    priceAlerts,
    removePriceAlertLocal,
  } = useCompare();

  return (
    <div className="container" style={{ paddingTop: 28 }}>
      <div className="section-header">
        <div>
          <h1 className="section-title" style={{ fontSize: '1.8rem' }}>
            Saved Comparisons & Price Alerts
          </h1>
          <p className="section-subtitle">
            Stored locally in your browser—persists across reloads with no sign-in required.
          </p>
        </div>
      </div>

      <div className="detail-grid">
        <div className="surface-card">
          <h2 style={{ marginTop: 0, fontSize: '1.15rem' }}>Saved Comparisons</h2>
          {savedComparisons.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              No saved comparisons yet. Open any comparison and click{' '}
              <strong>Save Comparison</strong>.
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {savedComparisons.map((c) => (
                <div
                  key={c.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: 12,
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border)',
                  }}
                >
                  <Link
                    to={`/compare?products=${(c.product_slugs || []).join(',')}`}
                    style={{ fontWeight: 600, color: 'var(--accent)' }}
                  >
                    {c.title}
                  </Link>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => removeSavedComparisonLocal(c.id)}
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="surface-card">
          <h2 style={{ marginTop: 0, fontSize: '1.15rem' }}>Price Drop Alerts</h2>
          {priceAlerts.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              No active price alerts. Visit any product page to set a target ₹ price.
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {priceAlerts.map((a) => (
                <div
                  key={a.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: 12,
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border)',
                  }}
                >
                  <div>
                    <Link to={`/product/${a.product?.slug}`} style={{ fontWeight: 600 }}>
                      {a.product?.brand} {a.product?.name}
                    </Link>
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                      Alert below {formatPrice(a.target_price_cents)}
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => removePriceAlertLocal(a.id)}
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
