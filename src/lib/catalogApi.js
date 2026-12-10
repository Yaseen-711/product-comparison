import { supabase, isSupabaseConfigured } from './supabaseClient';
import {
  FALLBACK_CATEGORIES,
  FALLBACK_SPEC_DEFS,
  FALLBACK_PRODUCTS,
} from '../data/fallbackCatalog';

const PRODUCT_SELECT = `
  id, category_id, brand, name, slug, tagline, image_url, release_year,
  best_for, pros, cons, computed_scores,
  category:categories(id, slug, name),
  spec_values:product_spec_values(
    raw_value, numeric_value, bool_value,
    spec_def:spec_definitions(key, label, group_name, data_type, unit, better_direction, is_filterable, display_order)
  ),
  variants:product_variants(
    id, sku_label, is_default, variant_attributes,
    listings:retailer_listings(
      id, product_url, current_price_cents, original_price_cents, currency, in_stock, shipping_text, last_checked_at,
      retailer:retailers(name, slug, trust_score),
      history:price_history(price_cents, recorded_at)
    )
  )
`;

function normalizeSupabaseProduct(row) {
  const specs = {};
  for (const sv of row.spec_values || []) {
    if (!sv.spec_def) continue;
    specs[sv.spec_def.key] = {
      ...sv.spec_def,
      raw_value: sv.raw_value,
      numeric_value: sv.numeric_value != null ? Number(sv.numeric_value) : null,
      bool_value: sv.bool_value,
    };
  }

  const variants = (row.variants || []).map((v) => ({
    ...v,
    listings: (v.listings || []).map((l) => ({
      id: l.id,
      retailer_name: l.retailer?.name || 'Store',
      retailer_slug: l.retailer?.slug || 'store',
      trust_score: l.retailer?.trust_score || 4.7,
      product_url: l.product_url,
      current_price_cents: l.current_price_cents,
      original_price_cents: l.original_price_cents,
      currency: l.currency || 'USD',
      in_stock: l.in_stock,
      shipping_text: l.shipping_text,
      last_checked_at: l.last_checked_at,
      history: [...(l.history || [])].sort(
        (a, b) => new Date(a.recorded_at) - new Date(b.recorded_at)
      ),
    })),
  }));

  return {
    id: row.id,
    category_id: row.category_id,
    category_slug: row.category?.slug || '',
    category_name: row.category?.name || '',
    brand: row.brand,
    name: row.name,
    slug: row.slug,
    tagline: row.tagline,
    image_url: row.image_url,
    release_year: row.release_year,
    best_for: row.best_for || [],
    pros: row.pros || [],
    cons: row.cons || [],
    computed_scores: row.computed_scores || {},
    specs,
    variants,
  };
}

export async function fetchCategories() {
  if (!isSupabaseConfigured) return FALLBACK_CATEGORIES;
  try {
    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .order('display_order', { ascending: true });
    if (error) throw error;
    return data?.length ? data : FALLBACK_CATEGORIES;
  } catch (err) {
    console.warn('Supabase categories fallback:', err.message);
    return FALLBACK_CATEGORIES;
  }
}

export async function fetchSpecDefinitions(categorySlug) {
  if (!isSupabaseConfigured) return FALLBACK_SPEC_DEFS[categorySlug] || [];
  try {
    const { data: cat } = await supabase
      .from('categories')
      .select('id')
      .eq('slug', categorySlug)
      .single();
    if (!cat) return [];
    const { data, error } = await supabase
      .from('spec_definitions')
      .select('*')
      .eq('category_id', cat.id)
      .order('display_order', { ascending: true });
    if (error) throw error;
    return data || [];
  } catch (err) {
    console.warn('Supabase spec_definitions fallback:', err.message);
    return FALLBACK_SPEC_DEFS[categorySlug] || [];
  }
}

export async function fetchAllProducts() {
  if (!isSupabaseConfigured) return FALLBACK_PRODUCTS;
  try {
    const { data, error } = await supabase
      .from('products')
      .select(PRODUCT_SELECT)
      .order('brand', { ascending: true });
    if (error) throw error;
    return data?.length ? data.map(normalizeSupabaseProduct) : FALLBACK_PRODUCTS;
  } catch (err) {
    console.warn('Supabase products fallback:', err.message);
    return FALLBACK_PRODUCTS;
  }
}

export async function fetchProductsByCategory(categorySlug) {
  const all = await fetchAllProducts();
  return all.filter((p) => p.category_slug === categorySlug);
}

export async function fetchProductBySlug(slug) {
  if (!isSupabaseConfigured) {
    return FALLBACK_PRODUCTS.find((p) => p.slug === slug) || null;
  }
  try {
    const { data, error } = await supabase
      .from('products')
      .select(PRODUCT_SELECT)
      .eq('slug', slug)
      .single();
    if (error) throw error;
    return data ? normalizeSupabaseProduct(data) : null;
  } catch (err) {
    console.warn('Supabase product fallback:', err.message);
    return FALLBACK_PRODUCTS.find((p) => p.slug === slug) || null;
  }
}

export async function fetchProductsBySlugs(slugs) {
  if (!slugs?.length) return [];
  const all = await fetchAllProducts();
  const bySlug = new Map(all.map((p) => [p.slug, p]));
  return slugs.map((s) => bySlug.get(s)).filter(Boolean);
}

export async function searchProducts(query) {
  const q = (query || '').trim();
  if (!q) return [];
  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase
        .from('products')
        .select(PRODUCT_SELECT)
        .or(`name.ilike.%${q}%,brand.ilike.%${q}%`)
        .limit(8);
      if (!error && data) return data.map(normalizeSupabaseProduct);
    } catch {
      // fall through to local filter
    }
  }
  const lower = q.toLowerCase();
  return FALLBACK_PRODUCTS.filter(
    (p) =>
      p.name.toLowerCase().includes(lower) ||
      p.brand.toLowerCase().includes(lower) ||
      p.tagline.toLowerCase().includes(lower)
  ).slice(0, 8);
}

// Saved Comparisons & Price Alerts (Supabase Auth)
export async function fetchSavedComparisons(userId) {
  if (!isSupabaseConfigured || !userId) return [];
  const { data, error } = await supabase
    .from('saved_comparisons')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function saveComparison(userId, title, productSlugs) {
  if (!isSupabaseConfigured || !userId) {
    throw new Error('Sign in with Supabase configured to save comparisons.');
  }
  const { data, error } = await supabase
    .from('saved_comparisons')
    .insert({ user_id: userId, title, product_slugs: productSlugs })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteSavedComparison(id) {
  if (!isSupabaseConfigured) return;
  const { error } = await supabase.from('saved_comparisons').delete().eq('id', id);
  if (error) throw error;
}

export async function fetchPriceAlerts(userId) {
  if (!isSupabaseConfigured || !userId) return [];
  const { data, error } = await supabase
    .from('price_alerts')
    .select('*, product:products(id, name, brand, slug, image_url)')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function createPriceAlert(userId, productId, targetPriceCents) {
  if (!isSupabaseConfigured || !userId) {
    throw new Error('Sign in with Supabase configured to create price alerts.');
  }
  const { data, error } = await supabase
    .from('price_alerts')
    .insert({ user_id: userId, product_id: productId, target_price_cents: targetPriceCents })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deletePriceAlert(id) {
  if (!isSupabaseConfigured) return;
  const { error } = await supabase.from('price_alerts').delete().eq('id', id);
  if (error) throw error;
}
