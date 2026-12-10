-- 002_rls_policies.sql: Row Level Security Policies

ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.spec_definitions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_spec_values ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.retailers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.retailer_listings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.price_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.price_alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_comparisons ENABLE ROW LEVEL SECURITY;

-- Public read-only access for catalog and pricing data
DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'categories',
    'spec_definitions',
    'products',
    'product_spec_values',
    'product_variants',
    'retailers',
    'retailer_listings',
    'price_history'
  ]
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS "Public read access" ON public.%I;', tbl);
    EXECUTE format('CREATE POLICY "Public read access" ON public.%I FOR SELECT USING (true);', tbl);
  END LOOP;
END $$;

-- Authenticated user policies for price_alerts
DROP POLICY IF EXISTS "Users manage own alerts" ON public.price_alerts;
CREATE POLICY "Users manage own alerts"
  ON public.price_alerts
  FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Authenticated user policies for saved_comparisons
DROP POLICY IF EXISTS "Users manage own saved comparisons" ON public.saved_comparisons;
CREATE POLICY "Users manage own saved comparisons"
  ON public.saved_comparisons
  FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
