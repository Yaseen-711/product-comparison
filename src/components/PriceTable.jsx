import { formatPrice } from '../lib/compareHelpers';

export default function PriceTable({ listings }) {
  if (!listings?.length) {
    return (
      <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
        No retailer listings available yet.
      </p>
    );
  }

  const sorted = [...listings].sort(
    (a, b) => a.current_price_cents - b.current_price_cents
  );

  return (
    <div style={{ overflowX: 'auto' }}>
      <table className="price-table">
        <thead>
          <tr>
            <th>Retailer</th>
            <th>Status & Shipping</th>
            <th>Price</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {sorted.map((item, idx) => {
            const discount =
              item.original_price_cents > item.current_price_cents
                ? Math.round(
                    ((item.original_price_cents - item.current_price_cents) /
                      item.original_price_cents) *
                      100
                  )
                : 0;
            return (
              <tr key={item.id || item.retailer_slug}>
                <td>
                  <div style={{ fontWeight: 700 }}>{item.retailer_name}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    ★ {item.trust_score} store rating
                  </div>
                </td>
                <td>
                  <div className={item.in_stock ? 'stock-in' : 'stock-out'}>
                    {item.in_stock ? 'In Stock' : 'Out of Stock'}
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    {item.shipping_text || 'Standard shipping'}
                  </div>
                </td>
                <td>
                  <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 700 }}>
                    {formatPrice(item.current_price_cents)}
                    {idx === 0 && (
                      <span className="winner-tag" style={{ marginLeft: 8 }}>
                        Lowest
                      </span>
                    )}
                  </div>
                  {discount > 0 && (
                    <div style={{ fontSize: '0.75rem', color: 'var(--winner-text)' }}>
                      Save {discount}% vs {formatPrice(item.original_price_cents)}
                    </div>
                  )}
                </td>
                <td>
                  <a
                    href={item.product_url}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-secondary btn-sm"
                  >
                    Visit Store ↗
                  </a>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
