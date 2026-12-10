import { createContext, useContext, useEffect, useState } from 'react';


const CompareContext = createContext(null);
const TRAY_KEY = 'specpulse_compare_tray_v1';
const THEME_KEY = 'specpulse_theme_v1';
const SAVED_COMPS_KEY = 'specpulse_saved_comparisons_v1';
const PRICE_ALERTS_KEY = 'specpulse_price_alerts_v1';
function readJson(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
}
export function CompareProvider({ children }) {
  const [trayItems, setTrayItems] = useState(() => readJson(TRAY_KEY, []));
  const [savedComparisons, setSavedComparisons] = useState(() => readJson(SAVED_COMPS_KEY, []));
  const [priceAlerts, setPriceAlerts] = useState(() => readJson(PRICE_ALERTS_KEY, []));
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem(THEME_KEY) || 'light';
    } catch {
      return 'light';
    }
  });

  
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  
  useEffect(() => {
    try {
      localStorage.setItem(TRAY_KEY, JSON.stringify(trayItems));
    } catch {
      // ignore storage errors
    }
  }, [trayItems]);

  useEffect(() => {
    try {
      localStorage.setItem(SAVED_COMPS_KEY, JSON.stringify(savedComparisons));
    } catch {
      // ignore storage errors
    }
  }, [savedComparisons]);

  useEffect(() => {
    try {
      localStorage.setItem(PRICE_ALERTS_KEY, JSON.stringify(priceAlerts));
    } catch {
      // ignore storage errors
    }
  }, [priceAlerts]);

  function toggleTheme() {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }

  function isInCompare(slug) {
    return trayItems.some((item) => item.slug === slug);
  }

  function addToCompare(product) {
    setTrayItems((prev) => {
      if (prev.some((p) => p.slug === product.slug)) return prev;
      if (prev.length >= 4) {
        return [...prev.slice(1), toTraySummary(product)];
      }
      return [...prev, toTraySummary(product)];
    });
  }

  function removeFromCompare(slug) {
    setTrayItems((prev) => prev.filter((item) => item.slug !== slug));
  }

  function toggleCompare(product) {
    if (isInCompare(product.slug)) {
      removeFromCompare(product.slug);
    } else {
      addToCompare(product);
    }
  }

  function clearCompare() {
    setTrayItems([]);
  }

  function saveComparisonLocal(title, productSlugs) {
    const key = [...productSlugs].sort().join(',');
    setSavedComparisons((prev) => {
      if (prev.some((c) => [...(c.product_slugs || [])].sort().join(',') === key)) {
        return prev;
      }
      return [
        {
          id: `cmp-${Date.now()}`,
          title,
          product_slugs: productSlugs,
          created_at: new Date().toISOString(),
        },
        ...prev,
      ];
    });
  }

  function removeSavedComparisonLocal(id) {
    setSavedComparisons((prev) => prev.filter((c) => c.id !== id));
  }

  function addPriceAlertLocal(product, targetPriceCents) {
    setPriceAlerts((prev) => [
      {
        id: `alt-${Date.now()}`,
        product: {
          id: product.id,
          slug: product.slug,
          brand: product.brand,
          name: product.name,
          image_url: product.image_url,
        },
        target_price_cents: targetPriceCents,
        created_at: new Date().toISOString(),
      },
      ...prev.filter((a) => a.product?.slug !== product.slug),
    ]);
  }

  function removePriceAlertLocal(id) {
    setPriceAlerts((prev) => prev.filter((a) => a.id !== id));
  }

  return (
    <CompareContext.Provider
      value={{
        trayItems,
        isInCompare,
        addToCompare,
        removeFromCompare,
        toggleCompare,
        clearCompare,
        savedComparisons,
        saveComparisonLocal,
        removeSavedComparisonLocal,
        priceAlerts,
        addPriceAlertLocal,
        removePriceAlertLocal,
        theme,
        toggleTheme,
      }}
    >
      {children}
    </CompareContext.Provider>
  );
}

function toTraySummary(product) {
  return {
    slug: product.slug,
    name: product.name,
    brand: product.brand,
    image_url: product.image_url,
    category_slug: product.category_slug,
  };
}

export function useCompare() {
  const ctx = useContext(CompareContext);
  if (!ctx) throw new Error('useCompare must be used inside CompareProvider');
  return ctx;
}
