import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useCompare } from '../context/CompareContext';
import {
  deletePriceAlert,
  deleteSavedComparison,
  fetchPriceAlerts,
  fetchSavedComparisons,
} from '../lib/catalogApi';
import { formatPrice } from '../lib/compareHelpers';

export default function SavedPage() {
  const { user, setAuthModalOpen } = useCompare();
  const [comparisons, setComparisons] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) return;
    setLoading(true);
    Promise.all([fetchSavedComparisons(user.id), fetchPriceAlerts(user.id)])
      .then(([comps, alts]) => {
        setComparisons(comps);
        setAlerts(alts);
      })
      .finally(() => setLoading(false));
  }, [user]);

  if (!user) {
    return (
      <div className="container" style={{ paddingTop: 48 }}>
        <div className="surface-card" style={{ maxWidth: 520, margin: '0 auto', textAlign: 'center' }}>
          <h2 style={{ marginTop: 0 }}>Saved Comparisons & Price Alerts</h2>
          <p style={{ color: 'var(--text-secondary)' }}>
            Sign in with your SpecPulse account to sync saved matchups and price-drop alerts in Supabase.
          </p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setAuthModalOpen(true)}
          >
            Sign In / Create Account
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ paddingTop: 28 }}>
      <h1 className="section-title" style={{ fontSize: '1.8rem', marginBottom: 20 }}>
        Your Saved Items
      </h1>

      {loading ? (
        <p style={{ color: 'var(--text-muted)' }}>Loading your saved items...</p>
      ) : (
        <div className="detail-grid">
          <div className="surface-card">
            <h2 style={{ marginTop: 0, fontSize: '1.15rem' }}>Saved Comparisons</h2>
            {comparisons.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                No saved comparisons yet. Open any comparison and click "Save Comparison".
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {comparisons.map((c) => (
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
                      onClick={async () => {
                        await deleteSavedComparison(c.id);
                        setComparisons((prev) => prev.filter((item) => item.id !== c.id));
                      }}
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
            {alerts.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                No active price alerts. Visit any product page to set a target price.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {alerts.map((a) => (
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
                      <Link
                        to={`/product/${a.product?.slug}`}
                        style={{ fontWeight: 600 }}
                      >
                        {a.product?.brand} {a.product?.name}
                      </Link>
                      <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                        Alert below {formatPrice(a.target_price_cents)}
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={async () => {
                        await deletePriceAlert(a.id);
                        setAlerts((prev) => prev.filter((item) => item.id !== a.id));
                      }}
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
