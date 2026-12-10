-- 001_schema.sql: Product Comparison Platform Schema for Supabase PostgreSQL

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Categories
CREATE TABLE IF NOT EXISTS public.categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT,
  icon TEXT DEFAULT '📱',
  display_order INT DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. Category Specification Definitions
CREATE TABLE IF NOT EXISTS public.spec_definitions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID NOT NULL REFERENCES public.categories(id) ON DELETE CASCADE,
  key TEXT NOT NULL,
  label TEXT NOT NULL,
  group_name TEXT NOT NULL DEFAULT 'General',
  data_type TEXT NOT NULL CHECK (data_type IN ('text', 'number', 'boolean')) DEFAULT 'text',
  unit TEXT,
  better_direction TEXT NOT NULL CHECK (better_direction IN ('higher', 'lower', 'neutral')) DEFAULT 'neutral',
  is_filterable BOOLEAN NOT NULL DEFAULT false,
  display_order INT NOT NULL DEFAULT 0,
  UNIQUE (category_id, key)
);

-- 3. Canonical Products
CREATE TABLE IF NOT EXISTS public.products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID NOT NULL REFERENCES public.categories(id) ON DELETE CASCADE,
  brand TEXT NOT NULL,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  tagline TEXT,
  image_url TEXT,
  release_year INT DEFAULT 2025,
  best_for JSONB NOT NULL DEFAULT '[]'::jsonb,
  pros JSONB NOT NULL DEFAULT '[]'::jsonb,
  cons JSONB NOT NULL DEFAULT '[]'::jsonb,
  computed_scores JSONB NOT NULL DEFAULT '{}'::jsonb,
  search_vector tsvector GENERATED ALWAYS AS (
    to_tsvector('english', coalesce(brand, '') || ' ' || coalesce(name, '') || ' ' || coalesce(tagline, ''))
  ) STORED,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_products_category ON public.products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_search ON public.products USING GIN (search_vector);

-- 4. Product Specification Values
CREATE TABLE IF NOT EXISTS public.product_spec_values (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  spec_def_id UUID NOT NULL REFERENCES public.spec_definitions(id) ON DELETE CASCADE,
  raw_value TEXT NOT NULL,
  numeric_value NUMERIC,
  bool_value BOOLEAN,
  UNIQUE (product_id, spec_def_id)
);

CREATE INDEX IF NOT EXISTS idx_spec_values_product ON public.product_spec_values(product_id);

-- 5. Product Variants / SKUs (for apples-to-apples pricing)
CREATE TABLE IF NOT EXISTS public.product_variants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  sku_label TEXT NOT NULL,
  is_default BOOLEAN NOT NULL DEFAULT false,
  variant_attributes JSONB NOT NULL DEFAULT '{}'::jsonb,
  UNIQUE (product_id, sku_label)
);

-- 6. Retailers
CREATE TABLE IF NOT EXISTS public.retailers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  website_url TEXT NOT NULL,
  trust_score NUMERIC(2,1) DEFAULT 4.8
);

-- 7. Retailer Listings
CREATE TABLE IF NOT EXISTS public.retailer_listings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  variant_id UUID NOT NULL REFERENCES public.product_variants(id) ON DELETE CASCADE,
  retailer_id UUID NOT NULL REFERENCES public.retailers(id) ON DELETE CASCADE,
  product_url TEXT NOT NULL,
  current_price_cents INT NOT NULL,
  original_price_cents INT,
  currency TEXT NOT NULL DEFAULT 'USD',
  in_stock BOOLEAN NOT NULL DEFAULT true,
  shipping_text TEXT DEFAULT 'Free 2-day shipping',
  last_checked_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (variant_id, retailer_id)
);

-- 8. Price History (for 30/90/365-day charts)
CREATE TABLE IF NOT EXISTS public.price_history (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  listing_id UUID NOT NULL REFERENCES public.retailer_listings(id) ON DELETE CASCADE,
  price_cents INT NOT NULL,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_price_history_listing ON public.price_history(listing_id, recorded_at);

-- 9. User Price Drop Alerts
CREATE TABLE IF NOT EXISTS public.price_alerts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  target_price_cents INT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 10. User Saved Comparisons
CREATE TABLE IF NOT EXISTS public.saved_comparisons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  product_slugs JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
