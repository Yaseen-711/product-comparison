import { useNavigate } from 'react-router-dom';
import { useCompare } from '../context/CompareContext';
import { sortSlugsCanonical } from '../lib/compareHelpers';

export default function CompareTray() {
  const { trayItems, removeFromCompare, clearCompare } = useCompare();
  const navigate = useNavigate();

  if (trayItems.length === 0) return null;

  const sorted = sortSlugsCanonical(trayItems.map((i) => i.slug));

  return (
    <aside className="compare-tray" aria-label="Comparison tray">
      <div className="tray-items">
        {trayItems.map((item) => (
          <div key={item.slug} className="tray-chip">
            <img src={item.image_url} alt={item.name} />
            <span>
              {item.brand} {item.name}
            </span>
            <button
              type="button"
              className="tray-remove"
              onClick={() => removeFromCompare(item.slug)}
              aria-label={`Remove ${item.name}`}
            >
              ×
            </button>
          </div>
        ))}
      </div>

      <div className="tray-actions">
        <button type="button" className="btn btn-ghost btn-sm" onClick={clearCompare}>
          Clear
        </button>
        <button
          type="button"
          className="btn btn-primary btn-sm"
          disabled={trayItems.length < 2}
          onClick={() => navigate(`/compare?products=${sorted.join(',')}`)}
        >
          {trayItems.length < 2
            ? 'Pick 1 more to compare'
            : `Compare Now (${trayItems.length})`}
        </button>
      </div>
    </aside>
  );
}
