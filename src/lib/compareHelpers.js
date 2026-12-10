// Comparison, pricing, and formatting helpers

export function formatPrice(cents, currency = 'INR') {
  if (cents == null || Number.isNaN(cents)) return '—';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(cents / 100);
}

export function getDefaultVariant(product) {
  if (!product?.variants?.length) return null;
  return product.variants.find((v) => v.is_default) || product.variants[0];
}

export function getLowestPriceInfo(product, variantOverride = null) {
  const variant = variantOverride || getDefaultVariant(product);
  const listings = variant?.listings || [];
  if (!listings.length) {
    return {
      priceCents: null,
      originalPriceCents: null,
      discountPct: 0,
      retailerName: 'Check store',
      inStock: false,
      listings: [],
    };
  }

  const inStockListings = listings.filter((l) => l.in_stock);
  const pool = inStockListings.length ? inStockListings : listings;
  const best = [...pool].sort((a, b) => a.current_price_cents - b.current_price_cents)[0];

  const orig = best.original_price_cents || best.current_price_cents;
  const discountPct =
    orig > best.current_price_cents
      ? Math.round(((orig - best.current_price_cents) / orig) * 100)
      : 0;

  return {
    priceCents: best.current_price_cents,
    originalPriceCents: orig,
    discountPct,
    retailerName: best.retailer_name,
    inStock: best.in_stock,
    listings: [...listings].sort((a, b) => a.current_price_cents - b.current_price_cents),
  };
}

export function getOverallScore(product) {
  const scores = Object.values(product?.computed_scores || {});
  if (!scores.length) return 0;
  return Math.round(scores.reduce((sum, n) => sum + Number(n), 0) / scores.length);
}

export function sortSlugsCanonical(slugs) {
  return [...new Set(slugs)].sort((a, b) => a.localeCompare(b));
}

/**
 * Analyzes a spec row across 2-4 products to determine:
 * - whether values differ (hasDifference)
 * - which product IDs win (winnerIds) based on better_direction
 */
export function analyzeSpecRow(specDef, products) {
  const rawValues = products.map((p) => p.specs?.[specDef.key]?.raw_value ?? '—');
  const uniqueRaw = new Set(rawValues.map((v) => String(v).trim().toLowerCase()));
  const hasDifference = products.length > 1 && uniqueRaw.size > 1;

  let winnerIds = [];
  if (products.length > 1 && hasDifference && specDef.better_direction !== 'neutral') {
    if (specDef.data_type === 'number') {
      const numericEntries = products
        .map((p) => ({
          id: p.id,
          val: p.specs?.[specDef.key]?.numeric_value,
        }))
        .filter((e) => e.val !== null && e.val !== undefined && !Number.isNaN(Number(e.val)));

      if (numericEntries.length > 1) {
        const nums = numericEntries.map((e) => Number(e.val));
        const target =
          specDef.better_direction === 'higher' ? Math.max(...nums) : Math.min(...nums);
        const allEqual = nums.every((n) => n === target);
        if (!allEqual) {
          winnerIds = numericEntries
            .filter((e) => Number(e.val) === target)
            .map((e) => e.id);
        }
      }
    } else if (specDef.data_type === 'boolean') {
      const trueIds = products
        .filter((p) => p.specs?.[specDef.key]?.bool_value === true)
        .map((p) => p.id);
      if (trueIds.length > 0 && trueIds.length < products.length) {
        winnerIds = trueIds;
      }
    }
  }

  return { hasDifference, winnerIds };
}

export function computePriceStats(history = [], currentPriceCents) {
  const prices = history.map((h) => h.price_cents).filter((n) => Number.isFinite(n));
  if (!prices.length && currentPriceCents != null) prices.push(currentPriceCents);
  if (!prices.length) return null;

  const min = Math.min(...prices);
  const max = Math.max(...prices);
  const avg = Math.round(prices.reduce((a, b) => a + b, 0) / prices.length);
  const current = currentPriceCents ?? prices[prices.length - 1];

  let verdict = 'Fair Price';
  if (current <= min * 1.02) verdict = 'At Historical Low — Great Time to Buy';
  else if (current < avg) verdict = 'Below 90-Day Average';
  else if (current >= max * 0.98) verdict = 'Near Peak Price — Consider Waiting';

  return { min, max, avg, current, verdict };
}
