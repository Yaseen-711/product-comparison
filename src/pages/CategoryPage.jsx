import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  fetchCategories,
  fetchProductsByCategory,
  fetchSpecDefinitions,
} from '../lib/catalogApi';
import { getLowestPriceInfo, getOverallScore } from '../lib/compareHelpers';
import FilterSidebar from '../components/FilterSidebar';
import ProductCard from '../components/ProductCard';
export default function CategoryPage() {
  const { slug } = useParams();
  const [category, setCategory] = useState(null);
  const [products, setProducts] = useState([]);
  const [specDefs, setSpecDefs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedBrands, setSelectedBrands] = useState([]);
  const [maxPriceCents, setMaxPriceCents] = useState(25000000);
  const [minScore, setMinScore] = useState(0);
  const [booleanFilters, setBooleanFilters] = useState({});
  const [sortBy, setSortBy] = useState('score-desc');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setSelectedBrands([]);
    setBooleanFilters({});
    setMinScore(0);
    Promise.all([
      fetchCategories(),
      fetchProductsByCategory(slug),
      fetchSpecDefinitions(slug),
    ]).then(([cats, prods, defs]) => {
      if (!active) return;
      setCategory(cats.find((c) => c.slug === slug) || { name: slug, description: '' });
      setProducts(prods);
      setSpecDefs(defs);
      const maxFound = Math.max(
        5000000,
        ...prods.map((p) => getLowestPriceInfo(p).priceCents || 0)
      );
      setMaxPriceCents(Math.ceil(maxFound / 500000) * 500000);
      setLoading(false);
    });

    return () => {
      active = false;
    };
  }, [slug]);

  const brands = useMemo(
    () => [...new Set(products.map((p) => p.brand))].sort(),
    [products]
  );

  
  const priceLimitCents = useMemo(() => {
    const maxFound = Math.max(
      5000000,
      ...products.map((p) => getLowestPriceInfo(p).priceCents || 0)
    );
    return Math.ceil(maxFound / 500000) * 500000;
  }, [products]);

  const filteredProducts = useMemo(() => {
    const list = products.filter((p) => {
      if (selectedBrands.length && !selectedBrands.includes(p.brand)) return false;
      const price = getLowestPriceInfo(p).priceCents ?? 0;
      if (price > maxPriceCents) return false;
      if (getOverallScore(p) < minScore) return false;

      for (const [key, required] of Object.entries(booleanFilters)) {
        if (required && p.specs?.[key]?.bool_value !== true) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'price-asc') {
        return (getLowestPriceInfo(a).priceCents ?? 999999) - (getLowestPriceInfo(b).priceCents ?? 999999);
      }
      if (sortBy === 'price-desc') {
        return (getLowestPriceInfo(b).priceCents ?? 0) - (getLowestPriceInfo(a).priceCents ?? 0);
      }
      if (sortBy === 'value-desc') {
        return (b.computed_scores?.value || 0) - (a.computed_scores?.value || 0);
      }
      return getOverallScore(b) - getOverallScore(a);
    });
  }, [products, selectedBrands, maxPriceCents, minScore, booleanFilters, sortBy]);

  function toggleBrand(brand) {
    setSelectedBrands((prev) =>
      prev.includes(brand) ? prev.filter((b) => b !== brand) : [...prev, brand]
    );
  }

  function toggleBoolSpec(key) {
    setBooleanFilters((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  function resetFilters() {
    setSelectedBrands([]);
    setMaxPriceCents(priceLimitCents);
    setMinScore(0);
    setBooleanFilters({});
  }

  return (
    <div className="container" style={{ paddingTop: 28 }}>
      <div className="section-header">
        <div>
          <h1 className="section-title" style={{ fontSize: '1.8rem' }}>
            {category?.icon} {category?.name}
          </h1>
          <p className="section-subtitle">{category?.description}</p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>
            {filteredProducts.length} results
          </span>
          <select
            className="input-control"
            style={{ width: 'auto' }}
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="score-desc">Sort: Highest CompareKart Score</option>
            <option value="value-desc">Sort: Best Value Score</option>
            <option value="price-asc">Sort: Price Low to High</option>
            <option value="price-desc">Sort: Price High to Low</option>
          </select>
        </div>
      </div>

      {loading ? (
        <p style={{ color: 'var(--text-muted)' }}>Loading catalog...</p>
      ) : (
        <div className="catalog-layout">
          <FilterSidebar
            brands={brands}
            selectedBrands={selectedBrands}
            onToggleBrand={toggleBrand}
            maxPriceCents={maxPriceCents}
            priceLimitCents={priceLimitCents}
            onPriceChange={setMaxPriceCents}
            minScore={minScore}
            onMinScoreChange={setMinScore}
            specDefs={specDefs}
            booleanFilters={booleanFilters}
            onToggleBoolSpec={toggleBoolSpec}
            onReset={resetFilters}
          />

          <div>
            {filteredProducts.length === 0 ? (
              <div className="surface-card" style={{ textAlign: 'center', padding: 40 }}>
                <p style={{ margin: '0 0 12px' }}>No products match your active filters.</p>
                <button type="button" className="btn btn-secondary" onClick={resetFilters}>
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="product-grid">
                {filteredProducts.map((product) => (
                  <ProductCard key={product.slug} product={product} />
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
