import { formatPrice } from '../lib/compareHelpers';

export default function FilterSidebar({
  brands,
  selectedBrands,
  onToggleBrand,
  maxPriceCents,
  priceLimitCents,
  onPriceChange,
  minScore,
  onMinScoreChange,
  specDefs,
  booleanFilters,
  onToggleBoolSpec,
  onReset,
}) {
  const boolDefs = (specDefs || []).filter(
    (s) => s.is_filterable && s.data_type === 'boolean'
  );

  return (
    <aside className="filter-sidebar">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
        <h3 style={{ margin: 0, fontSize: '1rem' }}>Filters</h3>
        <button type="button" className="btn btn-ghost btn-sm" onClick={onReset}>
          Reset
        </button>
      </div>

      <div className="filter-group">
        <div className="filter-label">
          <span>Max Price</span>
          <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent)' }}>
            {formatPrice(maxPriceCents)}
          </span>
        </div>
        <input
          type="range"
          className="range-input"
          min={1500000}
          max={priceLimitCents || 25000000}
          step={500000}
          value={maxPriceCents}
          onChange={(e) => onPriceChange(Number(e.target.value))}
        />
      </div>

      <div className="filter-group">
        <div className="filter-label">
          <span>Minimum Score</span>
          <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent)' }}>
            {minScore}+
          </span>
        </div>
        <input
          type="range"
          className="range-input"
          min={0}
          max={95}
          step={5}
          value={minScore}
          onChange={(e) => onMinScoreChange(Number(e.target.value))}
        />
      </div>

      <div className="filter-group">
        <div className="filter-label">
          <span>Brand</span>
        </div>
        <div className="filter-options">
          {brands.map((brand) => (
            <label key={brand} className="checkbox-row">
              <input
                type="checkbox"
                checked={selectedBrands.includes(brand)}
                onChange={() => onToggleBrand(brand)}
              />
              <span>{brand}</span>
            </label>
          ))}
        </div>
      </div>

      {boolDefs.length > 0 && (
        <div className="filter-group">
          <div className="filter-label">
            <span>Must-Have Features</span>
          </div>
          <div className="filter-options">
            {boolDefs.map((def) => (
              <label key={def.key} className="checkbox-row">
                <input
                  type="checkbox"
                  checked={Boolean(booleanFilters[def.key])}
                  onChange={() => onToggleBoolSpec(def.key)}
                />
                <span>{def.label}</span>
              </label>
            ))}
          </div>
        </div>
      )}
    </aside>
  );
}
